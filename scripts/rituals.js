// Mystic Tarot Academy - Grimorio de rituales
(function() {
  'use strict';

  let ritualsData = null;

  async function loadRituals() {
    try {
      const res = await fetch('data/rituals.json');
      ritualsData = await res.json();
      renderRituals();
    } catch (e) {
      console.error('Error cargando rituales:', e);
    }
  }

  function renderRituals() {
    const grid = document.getElementById('rituals-grid');
    if (!grid || !ritualsData) return;

    grid.innerHTML = ritualsData.rituals.map(r => `
      <div class="ritual-card" onclick="openRitual('${r.id}')">
        <div class="ritual-emoji">${r.emoji}</div>
        <h4>${r.name}</h4>
        <div class="ritual-category">${r.category}</div>
        <p>${r.summary}</p>
      </div>
    `).join('');
  }

  window.openRitual = function(ritualId) {
    const r = ritualsData.rituals.find(x => x.id === ritualId);
    if (!r) return;

    const html = `
      <h3>${r.emoji} ${r.name}</h3>
      <div class="modal-subtitle">${r.category}</div>

      <div class="modal-section">
        <div class="modal-section-label">Resumen</div>
        <p>${r.summary}</p>
      </div>

      <div class="modal-section">
        <div class="modal-section-label">📅 Mejor momento</div>
        <p>${r.best_time}</p>
      </div>

      <div class="modal-section">
        <div class="modal-section-label">🛠️ Materiales</div>
        <ul style="margin-left:20px; color:var(--text);">
          ${r.materials.map(m => `<li>${m}</li>`).join('')}
        </ul>
      </div>

      <div class="modal-section">
        <div class="modal-section-label">📜 Pasos</div>
        <ol style="margin-left:20px; color:var(--text);">
          ${r.steps.map(s => `<li>${s}</li>`).join('')}
        </ol>
      </div>

      <div class="warning-box">
        <strong>⚠️ Advertencias éticas</strong>
        <ul style="margin-left:20px; margin-top:8px;">
          ${r.warnings.map(w => `<li>${w}</li>`).join('')}
        </ul>
      </div>
    `;
    showModal(html);
  };

  // Re-render cuando la sección se hace visible
  const grimoireSection = document.getElementById('grimoire');
  if (grimoireSection) {
    const observer = new MutationObserver(() => {
      if (grimoireSection.classList.contains('active') && ritualsData) {
        renderRituals();
      }
    });
    observer.observe(grimoireSection, { attributes: true, attributeFilter: ['class'] });
  }

  document.addEventListener('DOMContentLoaded', loadRituals);

})();
