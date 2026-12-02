// Mystic Tarot Academy - Sistema de cartas y tiradas
(function() {
  'use strict';

  let cardsData = null;
  let allCards = []; // flat list
  let currentFilter = 'all';
  let currentSearch = '';
  let spreadMode = 1;
  let currentSpread = [];

  async function loadCards() {
    try {
      const res = await fetch('data/cards.json');
      cardsData = await res.json();
      // Flatten
      allCards = [
        ...cardsData.major_arcana.map(c => ({ ...c, type: 'major' })),
        ...cardsData.minor_arcana.cups.cards.map(c => ({ ...c, type: 'cups', suit: 'Copas' })),
        ...cardsData.minor_arcana.swords.cards.map(c => ({ ...c, type: 'swords', suit: 'Espadas' })),
        ...cardsData.minor_arcana.wands.cards.map(c => ({ ...c, type: 'wands', suit: 'Bastos' })),
        ...cardsData.minor_arcana.pentacles.cards.map(c => ({ ...c, type: 'pentacles', suit: 'Pentáculos' }))
      ];
      renderCards();
    } catch (e) {
      console.error('Error cargando cartas:', e);
    }
  }

  function renderCards() {
    const grid = document.getElementById('cards-grid');
    if (!grid) return;

    let filtered = allCards;
    if (currentFilter !== 'all') {
      if (currentFilter === 'major') {
        filtered = filtered.filter(c => c.type === 'major');
      } else {
        filtered = filtered.filter(c => c.type === currentFilter);
      }
    }
    if (currentSearch) {
      const q = currentSearch.toLowerCase();
      filtered = filtered.filter(c =>
        c.name.toLowerCase().includes(q) ||
        (c.keywords || []).some(k => k.toLowerCase().includes(q)) ||
        (c.meaning || '').toLowerCase().includes(q)
      );
    }

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;">
          <div class="empty-emoji">🔍</div>
          <p>No encontré cartas con esa búsqueda.</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered.map(c => {
      const emoji = c.emoji || (c.type === 'major' ? '🃏' : '');
      const numberLabel = c.type === 'major'
        ? `Arcano ${c.id}`
        : (c.number || '');
      return `
        <div class="tarot-card" data-card-id="${c.id}" onclick="openCard('${c.id}')">
          <div class="card-emoji">${emoji}</div>
          <div class="card-number">${numberLabel}</div>
          <div class="card-name">${c.name}</div>
          <div class="card-keywords">${(c.keywords || []).slice(0, 2).join(' · ')}</div>
        </div>
      `;
    }).join('');
  }

  // ====== Modal de carta ======
  window.openCard = function(cardId) {
    const card = allCards.find(c => c.id === cardId);
    if (!card) return;

    Progress.markCardViewed(cardId);

    const customImg = Progress.getCustomCardImage(cardId);

    const html = `
      <h3>${card.emoji || ''} ${card.name}</h3>
      <div class="modal-subtitle">
        ${card.type === 'major' ? `Arcano Mayor · ${card.id}` : `Arcano Menor · ${card.suit} · ${card.number}`}
      </div>

      ${customImg ? `<div style="text-align:center; margin-bottom:20px;"><img src="${customImg}" style="max-width:200px; border-radius:8px; border:2px solid var(--gold);" alt="Tu imagen de ${card.name}"></div>` : ''}

      <div class="modal-section">
        <div class="modal-section-label">Significado</div>
        <p>${card.meaning}</p>
      </div>

      ${card.reversed ? `
        <div class="modal-section">
          <div class="modal-section-label">Invertida</div>
          <p>${card.reversed}</p>
        </div>
      ` : ''}

      ${card.element || card.planet ? `
        <div class="modal-section">
          <div class="modal-section-label">Correspondencias</div>
          ${card.element ? `<p><strong>Elemento:</strong> ${card.element}</p>` : ''}
          ${card.planet ? `<p><strong>Planeta/Signo:</strong> ${card.planet}</p>` : ''}
        </div>
      ` : ''}

      ${card.keywords && card.keywords.length ? `
        <div class="modal-section">
          <div class="modal-section-label">Palabras clave</div>
          <div class="modal-keywords">
            ${card.keywords.map(k => `<span class="keyword-tag">${k}</span>`).join('')}
          </div>
        </div>
      ` : ''}

      <div style="margin-top:24px; display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
        <button class="btn-secondary" onclick="uploadCardImage('${cardId}')">📷 Subir tu imagen</button>
        ${customImg ? `<button class="btn-secondary" onclick="removeCardImage('${cardId}')">🗑️ Quitar imagen</button>` : ''}
      </div>
    `;
    showModal(html);
  };

  window.uploadCardImage = function(cardId) {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      if (file.size > 2 * 1024 * 1024) {
        showToast('La imagen es muy grande (máx 2MB)');
        return;
      }
      const reader = new FileReader();
      reader.onload = (ev) => {
        Progress.setCustomCardImage(cardId, ev.target.result);
        showToast('Imagen guardada');
        openCard(cardId); // re-abrir para mostrarla
      };
      reader.readAsDataURL(file);
    };
    input.click();
  };

  window.removeCardImage = function(cardId) {
    const p = Progress.get();
    delete p.customCardImages[cardId];
    Progress.save(p);
    showToast('Imagen quitada');
    openCard(cardId);
  };

  // ====== Tirada interactiva ======
  window.drawSpread = function() {
    const area = document.getElementById('spread-area');
    if (!area) return;

    // Cartas random únicas
    const shuffled = [...allCards].sort(() => Math.random() - 0.5);
    currentSpread = shuffled.slice(0, spreadMode);

    const positions = spreadMode === 1
      ? ['Carta del día']
      : spreadMode === 3
      ? ['Pasado', 'Presente', 'Futuro']
      : ['Situación', 'Obstáculo', 'Consejo', 'Esperanza', 'Resultado'];

    area.innerHTML = currentSpread.map((card, i) => `
      <div class="spread-card" data-index="${i}" onclick="flipCard(${i})">
        <div class="spread-card-inner">
          <div class="spread-card-face spread-card-back">🔮</div>
          <div class="spread-card-face spread-card-front">
            <div class="emoji">${card.emoji || '🃏'}</div>
            <div class="name">${card.name}</div>
            <div class="position-label">${positions[i]}</div>
          </div>
        </div>
      </div>
    `).join('');

    // Reset interpretación
    const interp = document.getElementById('spread-interpretation');
    if (interp) interp.classList.remove('show');

    Progress.incrementSpread();
  };

  window.flipCard = function(index) {
    const cardEl = document.querySelector(`.spread-card[data-index="${index}"]`);
    if (!cardEl) return;
    cardEl.classList.toggle('flipped');

    // Si todas están flippadas, mostrar interpretación
    setTimeout(() => {
      const allFlipped = [...document.querySelectorAll('.spread-card')].every(c => c.classList.contains('flipped'));
      if (allFlipped && currentSpread.length > 0) {
        showInterpretation();
      }
    }, 100);
  };

  function showInterpretation() {
    const interp = document.getElementById('spread-interpretation');
    const content = document.getElementById('interpretation-content');
    if (!interp || !content) return;

    const positions = spreadMode === 1
      ? ['Carta del día']
      : spreadMode === 3
      ? ['Pasado', 'Presente', 'Futuro']
      : ['Situación', 'Obstáculo', 'Consejo', 'Esperanza', 'Resultado'];

    let html = '';
    if (spreadMode === 1) {
      const c = currentSpread[0];
      html = `
        <p><strong>${c.emoji || ''} ${c.name}</strong> — ${c.meaning}</p>
        <p style="margin-top:14px; color:var(--text-muted); font-style:italic;">
          ${c.keywords ? 'Palabras clave: ' + c.keywords.join(', ') : ''}
        </p>
        <p style="margin-top:14px;">Esta es tu carta del día. Meditá con su energía durante las próximas 24 horas.</p>
      `;
    } else {
      html = currentSpread.map((c, i) => `
        <p><strong style="color:var(--mystic);">${positions[i]}:</strong> ${c.emoji || ''} <strong>${c.name}</strong></p>
        <p style="margin-left:20px; margin-bottom:14px;">${c.meaning}</p>
      `).join('');

      // Síntesis
      html += `
        <div style="margin-top:16px; padding-top:14px; border-top:1px solid rgba(212,175,55,.3);">
          <strong style="color:var(--gold);">🔮 Síntesis:</strong>
          <p style="margin-top:8px;">
            ${currentSpread.map(c => c.name).join(' → ')}
          </p>
          <p style="margin-top:8px; color:var(--text-muted); font-style:italic;">
            Buscá la historia que cuentan estas cartas juntas, no solo sus significados aislados.
          </p>
        </div>
      `;
    }

    content.innerHTML = html;
    interp.classList.add('show');
  };

  // ====== Setup eventos ======
  document.addEventListener('DOMContentLoaded', () => {
    // Search y filter
    const search = document.getElementById('card-search');
    const filter = document.getElementById('card-filter');
    if (search) {
      search.addEventListener('input', (e) => {
        currentSearch = e.target.value;
        renderCards();
      });
    }
    if (filter) {
      filter.addEventListener('change', (e) => {
        currentFilter = e.target.value;
        renderCards();
      });
    }

    // Spread modes
    document.querySelectorAll('.spread-mode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.spread-mode-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        spreadMode = parseInt(btn.dataset.mode);
      });
    });

    // Draw button
    const drawBtn = document.getElementById('draw-btn');
    if (drawBtn) drawBtn.addEventListener('click', drawSpread);

    loadCards();
  });

})();
