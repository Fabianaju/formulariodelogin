/* ── Partículas no canvas ────────────────────────── */
(function initCanvas() {
  const canvas = document.getElementById('canvas');
  const ctx    = canvas.getContext('2d');
  let W, H, particles;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function createParticles(n = 90) {
    return Array.from({ length: n }, () => ({
      x:  Math.random() * W,
      y:  Math.random() * H,
      vx: (Math.random() - .5) * .3,
      vy: (Math.random() - .5) * .3,
      r:  Math.random() * 1.4 + .3,
      a:  Math.random(),
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = W;
      if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H;
      if (p.y > H) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,245,196,${p.a * .5})`;
      ctx.fill();
    });

    // Linhas de conexão
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 110) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(0,245,196,${(1 - dist/110) * .12})`;
          ctx.lineWidth = .5;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener('resize', () => { resize(); particles = createParticles(); });
  particles = createParticles();
  draw();
})();

/* ── Orb segue o mouse ───────────────────────────── */
(function initOrb() {
  const orb = document.getElementById('orb');
  let tx = window.innerWidth / 2, ty = window.innerHeight / 2;
  let cx = tx, cy = ty;

  document.addEventListener('mousemove', e => {
    tx = e.clientX;
    ty = e.clientY;
  });

  function lerp(a, b, t) { return a + (b - a) * t; }

  function loop() {
    cx = lerp(cx, tx, .06);
    cy = lerp(cy, ty, .06);
    orb.style.left = cx + 'px';
    orb.style.top  = cy + 'px';
    requestAnimationFrame(loop);
  }
  loop();
})();

/* ── Toggle senha ────────────────────────────────── */
(function initPassToggle() {
  const btn   = document.getElementById('togglePass');
  const input = document.getElementById('password');
  const icon  = document.getElementById('eyeIcon');

  const openEye  = `<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>`;
  const closedEye= `<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-6.5 0-10-8-10-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c6.5 0 10 8 10 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>`;

  let visible = false;
  btn.addEventListener('click', () => {
    visible = !visible;
    input.type   = visible ? 'text' : 'password';
    icon.innerHTML = visible ? closedEye : openEye;
  });
})();

/* ── Validação & submit ───────────────────────────── */
(function initForm() {
  const emailInput = document.getElementById('email');
  const passInput  = document.getElementById('password');
  const btnLogin   = document.getElementById('btnLogin');
  const errEmail   = document.getElementById('err-email');
  const errPass    = document.getElementById('err-pass');
  const toast      = document.getElementById('toast');
  const fieldEmail = document.getElementById('field-email');
  const fieldPass  = document.getElementById('field-pass');

  function showError(input, field, errEl, msg) {
    input.classList.add('error');
    errEl.textContent = msg;
    errEl.classList.add('visible');
    field.classList.add('shake');
    field.addEventListener('animationend', () => field.classList.remove('shake'), { once: true });
  }

  function clearError(input, errEl) {
    input.classList.remove('error');
    errEl.textContent = '';
    errEl.classList.remove('visible');
  }

  emailInput.addEventListener('input', () => clearError(emailInput, errEmail));
  passInput.addEventListener('input',  () => clearError(passInput,  errPass));

  function validateEmail(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
  }

  function showToast(msg) {
    const msgEl = toast.querySelector('.toast-msg');
    msgEl.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
  }

  btnLogin.addEventListener('click', () => {
    const email = emailInput.value.trim();
    const pass  = passInput.value;
    let valid   = true;

    clearError(emailInput, errEmail);
    clearError(passInput,  errPass);

    if (!email) {
      showError(emailInput, fieldEmail, errEmail, 'Informe seu e-mail.');
      valid = false;
    } else if (!validateEmail(email)) {
      showError(emailInput, fieldEmail, errEmail, 'E-mail inválido.');
      valid = false;
    }

    if (!pass) {
      showError(passInput, fieldPass, errPass, 'Informe sua senha.');
      valid = false;
    } else if (pass.length < 6) {
      showError(passInput, fieldPass, errPass, 'Mínimo de 6 caracteres.');
      valid = false;
    }

    if (!valid) return;

    // Simula requisição
    btnLogin.classList.add('loading');

    setTimeout(() => {
      btnLogin.classList.remove('loading');
      btnLogin.classList.add('success');
      showToast('Login realizado com sucesso!');

      setTimeout(() => {
        btnLogin.classList.remove('success');
      }, 2500);
    }, 1800);
  });

  // Enter key
  [emailInput, passInput].forEach(el => {
    el.addEventListener('keydown', e => {
      if (e.key === 'Enter') btnLogin.click();
    });
  });
})();
