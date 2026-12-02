// Mystic Tarot Academy - Sistema de progreso y logros
(function() {
  'use strict';

  const STORAGE_KEY = 'mystic-tarot-progress';

  const defaultProgress = {
    completedLessons: [],     // array de "moduleId-leccionNumero"
    viewedCards: [],          // array de card IDs
    spreadsCount: 0,          // cantidad de tiradas realizadas
    achievements: [],         // array de achievement IDs
    customCardImages: {},     // { cardId: base64ImageData }
    savedVideos: [],          // [{ id, url, title, category }]
    name: null,               // nombre del usuario (lo pide Merlín)
    createdAt: Date.now()
  };

  // ====== Logros ======
  const ACHIEVEMENTS = [
    { id: 'first-step', emoji: '🌱', name: 'Primer Paso', desc: 'Completaste tu primera lección', condition: p => p.completedLessons.length >= 1 },
    { id: 'dedicated', emoji: '📚', name: 'Estudiante Dedicado', desc: 'Completaste 5 lecciones', condition: p => p.completedLessons.length >= 5 },
    { id: 'master', emoji: '🎓', name: 'Maestro del Tarot', desc: 'Completaste todas las lecciones', condition: p => p.completedLessons.length >= 40 },
    { id: 'first-spread', emoji: '🔮', name: 'Primera Tirada', desc: 'Hiciste tu primera tirada', condition: p => p.spreadsCount >= 1 },
    { id: 'frequent', emoji: '✨', name: 'Lector/a Frecuente', desc: 'Hiciste 10 tiradas', condition: p => p.spreadsCount >= 10 },
    { id: 'explorer', emoji: '🗺️', name: 'Explorador/a', desc: 'Viste 20 cartas diferentes', condition: p => p.viewedCards.length >= 20 }
  ];

  // ====== API pública ======
  window.Progress = {
    get() {
      try {
        return { ...defaultProgress, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') };
      } catch {
        return { ...defaultProgress };
      }
    },

    save(data) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      this.checkAchievements(data);
      this.render();
    },

    toggleLesson(moduleId, lessonNumber) {
      const p = this.get();
      const id = `${moduleId}-${lessonNumber}`;
      const idx = p.completedLessons.indexOf(id);
      if (idx >= 0) {
        p.completedLessons.splice(idx, 1);
      } else {
        p.completedLessons.push(id);
      }
      this.save(p);
      return idx < 0; // true si ahora está completa
    },

    markCardViewed(cardId) {
      const p = this.get();
      if (!p.viewedCards.includes(cardId)) {
        p.viewedCards.push(cardId);
        this.save(p);
      }
    },

    incrementSpread() {
      const p = this.get();
      p.spreadsCount++;
      this.save(p);
    },

    setCustomCardImage(cardId, base64) {
      const p = this.get();
      p.customCardImages[cardId] = base64;
      this.save(p);
    },

    getCustomCardImage(cardId) {
      return this.get().customCardImages[cardId];
    },

    addVideo(video) {
      const p = this.get();
      p.savedVideos.push(video);
      this.save(p);
      return p.savedVideos;
    },

    removeVideo(videoId) {
      const p = this.get();
      p.savedVideos = p.savedVideos.filter(v => v.id !== videoId);
      this.save(p);
    },

    setName(name) {
      const p = this.get();
      p.name = name;
      this.save(p);
    },

    getName() {
      return this.get().name;
    },

    checkAchievements(p) {
      ACHIEVEMENTS.forEach(a => {
        if (!p.achievements.includes(a.id) && a.condition(p)) {
          p.achievements.push(a.id);
          setTimeout(() => {
            showToast(`🎖️ Logro desbloqueado: ${a.name}!`, 4000);
          }, 500);
        }
      });
      // Guardar achievements (sin disparar render recursivo)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
    },

    reset() {
      if (confirm('¿Seguro que querés reiniciar TODO tu progreso? Esta acción no se puede deshacer.')) {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem('babelx-tarot-counsel');
        this.render();
        showToast('Progreso reiniciado');
        // Recargar para actualizar UI
        setTimeout(() => location.reload(), 1000);
      }
    },

    export() {
      const data = this.get();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `mystic-tarot-progress-${new Date().toISOString().slice(0,10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Progreso exportado');
    },

    render() {
      const p = this.get();
      const statsContainer = document.getElementById('progress-stats');
      const achievementsContainer = document.getElementById('achievements-grid');
      if (!statsContainer || !achievementsContainer) return;

      // Stats
      const totalLessons = 40;
      const lessonsPct = Math.round((p.completedLessons.length / totalLessons) * 100);
      statsContainer.innerHTML = `
        <div class="stat-card">
          <div class="stat-value">${p.completedLessons.length}/${totalLessons}</div>
          <div class="stat-label">Lecciones</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${lessonsPct}%</div>
          <div class="stat-label">Progreso</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${p.spreadsCount}</div>
          <div class="stat-label">Tiradas</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${p.viewedCards.length}/78</div>
          <div class="stat-label">Cartas vistas</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${p.achievements.length}/${ACHIEVEMENTS.length}</div>
          <div class="stat-label">Logros</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${p.savedVideos.length}</div>
          <div class="stat-label">Videos</div>
        </div>
      `;

      // Achievements
      achievementsContainer.innerHTML = ACHIEVEMENTS.map(a => {
        const unlocked = p.achievements.includes(a.id);
        return `
          <div class="achievement ${unlocked ? 'unlocked' : ''}">
            <div class="ach-emoji">${a.emoji}</div>
            <div class="ach-name">${a.name}</div>
            <div class="ach-desc">${a.desc}</div>
          </div>
        `;
      }).join('');
    }
  };

  // ====== Botones de progreso ======
  document.addEventListener('DOMContentLoaded', () => {
    const exportBtn = document.getElementById('export-progress');
    const resetBtn = document.getElementById('reset-progress');
    if (exportBtn) exportBtn.addEventListener('click', () => Progress.export());
    if (resetBtn) resetBtn.addEventListener('click', () => Progress.reset());
    Progress.render();
  });

  // Re-render cuando se hace visible
  const progressSection = document.getElementById('progress');
  if (progressSection) {
    const observer = new MutationObserver(() => {
      if (progressSection.classList.contains('active')) Progress.render();
    });
    observer.observe(progressSection, { attributes: true, attributeFilter: ['class'] });
  }

})();
