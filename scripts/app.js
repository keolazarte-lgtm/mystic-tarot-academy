// Mystic Tarot Academy - App principal
// Router de vistas + animaciones de fondo

(function() {
  'use strict';

  // ====== Router de vistas ======
  const views = document.querySelectorAll('section.view');
  const navButtons = document.querySelectorAll('nav.main-nav button');

  function showView(viewId) {
    views.forEach(v => v.classList.toggle('active', v.id === viewId));
    navButtons.forEach(b => b.classList.toggle('active', b.dataset.view === viewId));
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // Hash para deep-linking (útil para shortcuts PWA)
    history.replaceState(null, '', '#' + viewId);
  }

  navButtons.forEach(btn => {
    btn.addEventListener('click', () => showView(btn.dataset.view));
  });

  // Cualquier elemento con data-view navega
  document.querySelectorAll('[data-view]').forEach(el => {
    if (el.tagName === 'BUTTON' && !el.classList.contains('main-nav')) {
      el.addEventListener('click', () => showView(el.dataset.view));
    }
  });

  // Vista inicial por hash
  const initialView = (location.hash || '#home').slice(1);
  if (document.getElementById(initialView)) {
    showView(initialView);
  }

  // ====== Modal genérico ======
  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalContent = document.getElementById('modal-content');
  const modalClose = document.getElementById('modal-close');

  window.showModal = function(html) {
    modalContent.innerHTML = html;
    modalBackdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  window.closeModal = function() {
    modalBackdrop.classList.remove('open');
    document.body.style.overflow = '';
  };

  modalClose.addEventListener('click', closeModal);
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  // ====== Toast ======
  window.showToast = function(msg, duration = 2500) {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), duration);
  };

  // ====== Starfield (estrellas titilando) ======
  const starCanvas = document.getElementById('starfield');
  const starCtx = starCanvas.getContext('2d');
  let stars = [];

  function resizeStarCanvas() {
    starCanvas.width = window.innerWidth;
    starCanvas.height = window.innerHeight;
    initStars();
  }

  function initStars() {
    const count = Math.floor((starCanvas.width * starCanvas.height) / 5000);
    stars = [];
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * starCanvas.width,
        y: Math.random() * starCanvas.height,
        size: Math.random() * 1.5 + 0.3,
        opacity: Math.random(),
        twinkleSpeed: Math.random() * 0.02 + 0.005,
        twinkleDir: 1
      });
    }
  }

  function drawStars() {
    starCtx.clearRect(0, 0, starCanvas.width, starCanvas.height);
    stars.forEach(s => {
      s.opacity += s.twinkleSpeed * s.twinkleDir;
      if (s.opacity >= 1) { s.opacity = 1; s.twinkleDir = -1; }
      if (s.opacity <= 0.1) { s.opacity = 0.1; s.twinkleDir = 1; }
      starCtx.beginPath();
      starCtx.arc(s.x, s.y, Math.max(0.1, s.size), 0, Math.PI * 2);
      starCtx.fillStyle = `rgba(255, 230, 180, ${s.opacity})`;
      starCtx.fill();
    });
    requestAnimationFrame(drawStars);
  }

  resizeStarCanvas();
  drawStars();
  window.addEventListener('resize', resizeStarCanvas);

  // ====== Partículas doradas flotando ======
  const partCanvas = document.getElementById('particles');
  const partCtx = partCanvas.getContext('2d');
  let particles = [];

  function resizePartCanvas() {
    partCanvas.width = window.innerWidth;
    partCanvas.height = window.innerHeight;
    initParticles();
  }

  function initParticles() {
    const count = 25;
    particles = [];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * partCanvas.width,
        y: Math.random() * partCanvas.height,
        size: Math.random() * 2 + 0.5,
        speedY: -(Math.random() * 0.3 + 0.1),
        speedX: (Math.random() - 0.5) * 0.2,
        opacity: Math.random() * 0.5 + 0.2,
        color: Math.random() > 0.5 ? '212, 175, 55' : '192, 132, 252'
      });
    }
  }

  function drawParticles() {
    partCtx.clearRect(0, 0, partCanvas.width, partCanvas.height);
    particles.forEach(p => {
      p.x += p.speedX;
      p.y += p.speedY;
      if (p.y < -10) {
        p.y = partCanvas.height + 10;
        p.x = Math.random() * partCanvas.width;
      }
      if (p.x < -10) p.x = partCanvas.width + 10;
      if (p.x > partCanvas.width + 10) p.x = -10;

      partCtx.beginPath();
      partCtx.arc(p.x, p.y, Math.max(0.1, p.size), 0, Math.PI * 2);
      partCtx.fillStyle = `rgba(${p.color}, ${p.opacity})`;
      partCtx.shadowBlur = 8;
      partCtx.shadowColor = `rgba(${p.color}, 0.5)`;
      partCtx.fill();
    });
    requestAnimationFrame(drawParticles);
  }

  resizePartCanvas();
  drawParticles();
  window.addEventListener('resize', resizePartCanvas);

  // ====== Service Worker registration ======
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(err => {
        console.log('SW registration failed:', err);
      });
    });
  }

  // ====== Consejo del día ======
  const COUNSELS = [
    'Las cartas no predicen el futuro, revelan energías del presente.',
    'El tarot es un espejo del alma.',
    'Tu intuición es tu mejor maestra.',
    'El tarot muestra tendencias, no destinos fijos. El libre albedrío siempre manda.',
    'Cada carta es un arquetipo que vive dentro de vos.',
    'El estudio te da las palabras. La intuición te da el significado.',
    'La verdad sobre la intuición: al principio vas a sentir que inventás. Es normal.',
    'El mazo es una herramienta. Vos sos quien hace la magia.',
    'El tarot no inventa nada. Solo te muestra lo que ya sabías pero no te animabas a ver.',
    'Cada lectura es un diálogo entre tu consciente y tu inconsciente.',
    'La empatía es sentir lo que el otro siente. Fundamental para leer.',
    'El universo habla constantemente. El tarot afina tu capacidad de verlo.',
    'Después de cada tormenta, viene La Estrella: la esperanza renovada.',
    'No leas para controlar o manipular. Leé para entender y sanar.',
    'El verdadero dominio empieza por uno mismo.'
  ];

  function loadCounsel() {
    const today = new Date().toISOString().slice(0, 10);
    const stored = JSON.parse(localStorage.getItem('babelx-tarot-counsel') || '{}');
    let counsel;
    if (stored.date === today && stored.text) {
      counsel = stored.text;
    } else {
      // Seed diario para que sea el mismo durante el día
      const seed = today.split('-').reduce((a, b) => parseInt(a) + parseInt(b), 0);
      counsel = COUNSELS[seed % COUNSELS.length];
      localStorage.setItem('babelx-tarot-counsel', JSON.stringify({ date: today, text: counsel }));
    }
    const el = document.getElementById('counsel-text');
    if (el) el.textContent = counsel;
  }

  loadCounsel();

  console.log('🔮 Mystic Tarot Academy iniciada');
})();
