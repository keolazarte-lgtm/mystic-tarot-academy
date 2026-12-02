// Mystic Tarot Academy - Biblioteca de libros
(function() {
  'use strict';

  let booksData = null;

  async function loadBooks() {
    try {
      const res = await fetch('data/books.json');
      booksData = await res.json();
      renderBooks();
    } catch (e) {
      console.error('Error cargando biblioteca:', e);
    }
  }

  function renderBooks() {
    const container = document.getElementById('books-list');
    if (!container || !booksData) return;

    container.innerHTML = booksData.books.map(b => {
      const verifiedBadge = b.verified === true
        ? '<span class="keyword-tag" style="background:rgba(34,197,94,.15); border-color:rgba(34,197,94,.3); color:#22c55e;">✓ Verificado</span>'
        : b.verified === 'partial'
        ? '<span class="keyword-tag" style="background:rgba(251,191,36,.15); border-color:rgba(251,191,36,.3); color:#fbbf24;">⚠ Verificar</span>'
        : '<span class="keyword-tag" style="background:rgba(184,22,22,.15); border-color:rgba(184,22,22,.3); color:#ff6b6b;">Placeholder</span>';

      return `
        <div class="book-card">
          <div class="book-emoji">${b.emoji}</div>
          <div class="book-info">
            <h4>${b.title}</h4>
            <div class="book-author">${b.author}${b.year ? ` · ${b.year}` : ''}</div>
            <div style="margin-bottom:8px;">${verifiedBadge}</div>
            <div class="book-summary">${b.summary}</div>
            <div class="book-topics">
              <strong style="color:var(--mystic);">Temas:</strong>
              <ul style="margin-left:20px; margin-top:4px;">
                ${b.topics.map(t => `<li>${t}</li>`).join('')}
              </ul>
            </div>
            ${b.notes ? `<div style="margin-top:8px; font-size:11px; color:var(--text-muted); font-style:italic;">📝 ${b.notes}</div>` : ''}
          </div>
        </div>
      `;
    }).join('');

    // Recursos adicionales
    if (booksData.additional_resources && booksData.additional_resources.length) {
      container.innerHTML += `
        <h3 style="margin-top:30px;">🔗 Recursos adicionales</h3>
        ${booksData.additional_resources.map(r => `
          <div class="book-card" style="border-left-color:var(--mystic);">
            <div class="book-emoji">🔗</div>
            <div class="book-info">
              <h4><a href="${r.url}" target="_blank" rel="noopener" style="color:var(--gold); text-decoration:none;">${r.name} ↗</a></h4>
              <div class="book-summary">${r.description}</div>
            </div>
          </div>
        `).join('')}
      `;
    }
  }

  // Re-render cuando la sección se hace visible
  const librarySection = document.getElementById('library');
  if (librarySection) {
    const observer = new MutationObserver(() => {
      if (librarySection.classList.contains('active') && booksData) {
        renderBooks();
      }
    });
    observer.observe(librarySection, { attributes: true, attributeFilter: ['class'] });
  }

  document.addEventListener('DOMContentLoaded', loadBooks);

})();
