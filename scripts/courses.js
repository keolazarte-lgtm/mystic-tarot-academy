// Mystic Tarot Academy - Sistema de cursos
(function() {
  'use strict';

  let coursesData = null;

  async function loadCourses() {
    try {
      const res = await fetch('data/courses.json');
      coursesData = await res.json();
      renderModules();
    } catch (e) {
      console.error('Error cargando cursos:', e);
      document.getElementById('modules-container').innerHTML = `
        <div class="empty-state">
          <div class="empty-emoji">❌</div>
          <p>No pude cargar los cursos. Verificá que data/courses.json exista.</p>
        </div>
      `;
    }
  }

  function renderModules() {
    const container = document.getElementById('modules-container');
    if (!container || !coursesData) return;

    container.innerHTML = coursesData.map(mod => {
      const completed = mod.lecciones.filter(l =>
        Progress.get().completedLessons.includes(`${mod.modulo}-${l.numero}`)
      ).length;
      const total = mod.lecciones.length;
      const pct = Math.round((completed / total) * 100);

      return `
        <div class="module" data-module-id="${mod.modulo}">
          <div class="module-header" onclick="this.parentElement.classList.toggle('expanded')">
            <h3>Módulo ${mod.modulo}: ${mod.modulo_nombre}</h3>
            <div class="module-progress">
              <span>${completed}/${total}</span>
              <div class="progress-bar"><div class="progress-bar-fill" style="width:${pct}%"></div></div>
              <span class="module-chevron">⌄</span>
            </div>
          </div>
          <div class="lessons">
            ${mod.lecciones.map(l => {
              const isDone = Progress.get().completedLessons.includes(`${mod.modulo}-${l.numero}`);
              return `
                <div class="lesson ${isDone ? 'completed' : ''}" data-module="${mod.modulo}" data-lesson="${l.numero}">
                  <div class="lesson-check ${isDone ? 'checked' : ''}" onclick="event.stopPropagation(); toggleLesson(${mod.modulo}, ${l.numero})"></div>
                  <div class="lesson-content" onclick="openLesson(${mod.modulo}, ${l.numero})">
                    <div class="lesson-title">${l.numero}. ${l.titulo}</div>
                    <div class="lesson-detail">${l.contenido.split('\n')[0].substring(0, 80)}...</div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }).join('');

    // Expandir el primer módulo por defecto
    const firstModule = container.querySelector('.module');
    if (firstModule) firstModule.classList.add('expanded');
  }

  // ====== Acciones globales ======
  window.toggleLesson = function(moduleId, lessonNumber) {
    Progress.toggleLesson(moduleId, lessonNumber);
    renderModules(); // re-render para actualizar UI
  };

  window.openLesson = function(moduleId, lessonNumber) {
    const mod = coursesData.find(m => m.modulo === moduleId);
    if (!mod) return;
    const lesson = mod.lecciones.find(l => l.numero === lessonNumber);
    if (!lesson) return;

    const isDone = Progress.get().completedLessons.includes(`${moduleId}-${lessonNumber}`);

    // Convertir el contenido (con \n) a HTML con párrafos
    const htmlContent = lesson.contenido
      .split('\n')
      .map(line => {
        if (line.trim() === '') return '';
        // Detectar emojis al inicio (heading-style)
        if (/^[🔮🌙🌹👑📿💕🏛️🦁🕯️☸️⚖️🙃🦋🏺🔥⚡⭐🌕☀️📯🌍🏆⚔️🔥⭕🎯🎴✝️🧲🌟🧘📖💤💞🏠🎭📜🏪🗺️🃏✨🦋📚]/.test(line.trim())) {
          return `<p style="color:var(--gold-light); font-weight:600; margin-top:14px;">${escapeHtml(line)}</p>`;
        }
        return `<p>${escapeHtml(line)}</p>`;
      })
      .join('');

    const html = `
      <h3>${lesson.titulo}</h3>
      <div class="modal-subtitle">Módulo ${moduleId}: ${mod.modulo_nombre} · Lección ${lessonNumber}</div>
      <div style="margin-top:20px;">${htmlContent}</div>
      <div style="margin-top:30px; text-align:center;">
        <button class="btn-primary" onclick="toggleLesson(${moduleId}, ${lessonNumber}); closeModal();">
          ${isDone ? '↩️ Marcar como no completada' : '✓ Marcar como completada'}
        </button>
      </div>
    `;
    showModal(html);
  };

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // Re-render cuando la sección se hace visible
  const coursesSection = document.getElementById('courses');
  if (coursesSection) {
    const observer = new MutationObserver(() => {
      if (coursesSection.classList.contains('active') && coursesData) {
        renderModules();
      }
    });
    observer.observe(coursesSection, { attributes: true, attributeFilter: ['class'] });
  }

  // Cargar al inicio
  document.addEventListener('DOMContentLoaded', loadCourses);

})();
