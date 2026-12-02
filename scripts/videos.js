// Mystic Tarot Academy - Sistema de videos YouTube
(function() {
  'use strict';

  // Validar y extraer ID de YouTube
  function extractYouTubeId(url) {
    if (!url) return null;
    // Patrones: youtube.com/watch?v=XXX, youtu.be/XXX, youtube.com/embed/XXX
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
      /^[a-zA-Z0-9_-]{11}$/
    ];
    for (const p of patterns) {
      const match = url.match(p);
      if (match) return match[1];
    }
    return null;
  }

  function getThumbnail(videoId) {
    return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
  }

  function getEmbedUrl(videoId) {
    return `https://www.youtube.com/embed/${videoId}?autoplay=1`;
  }

  function getWatchUrl(videoId) {
    return `https://www.youtube.com/watch?v=${videoId}`;
  }

  async function fetchVideoTitle(videoId) {
    // Sin API key no podemos obtener el título oficial.
    // Usamos oEmbed (no requiere key, devuelve JSON con title)
    try {
      const res = await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`);
      if (res.ok) {
        const data = await res.json();
        return data.title;
      }
    } catch (e) {
      // Sin internet o video inválido
    }
    return null;
  }

  function renderVideos() {
    const grid = document.getElementById('videos-grid');
    if (!grid) return;
    const videos = Progress.get().savedVideos;

    if (videos.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;">
          <div class="empty-emoji">📺</div>
          <p>Aún no agregaste videos.<br>Pegá un link arriba para empezar tu biblioteca.</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = videos.map(v => `
      <div class="video-card" data-video-id="${v.id}">
        <div class="video-thumbnail" onclick="playVideo('${v.id}')">
          <img src="${getThumbnail(v.id)}" alt="${escapeHtml(v.title)}" onerror="this.style.display='none'; this.parentElement.style.background='#1a0a2e'; this.parentElement.innerHTML='🎬 Video no disponible';">
        </div>
        <div class="video-info">
          <div class="video-category">${escapeHtml(v.category)}</div>
          <div class="video-title">${escapeHtml(v.title)}</div>
          <div class="video-actions">
            <button onclick="playVideo('${v.id}')">▶️ Reproducir</button>
            <button onclick="shareVideo('${v.id}')">📤 Compartir</button>
            <button onclick="openInYouTube('${v.id}')">🔗 Ver en YouTube</button>
            <button class="delete" onclick="removeVideo('${v.id}')">🗑️</button>
          </div>
        </div>
      </div>
    `).join('');
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // ====== Acciones globales ======
  window.playVideo = function(videoId) {
    const v = Progress.get().savedVideos.find(x => x.id === videoId);
    if (!v) return;
    const html = `
      <h3>${escapeHtml(v.title)}</h3>
      <div class="modal-subtitle">${v.category}</div>
      <div style="position:relative; padding-bottom:56.25%; height:0; margin-top:20px;">
        <iframe
          src="${getEmbedUrl(videoId)}"
          style="position:absolute; top:0; left:0; width:100%; height:100%; border:0; border-radius:8px;"
          allow="autoplay; encrypted-media; picture-in-picture"
          allowfullscreen
          loading="lazy"></iframe>
      </div>
      <div style="margin-top:20px; text-align:center;">
        <button class="btn-secondary" onclick="openInYouTube('${videoId}')">🔗 Abrir en YouTube</button>
      </div>
    `;
    showModal(html);
  };

  window.openInYouTube = function(videoId) {
    window.open(getWatchUrl(videoId), '_blank', 'noopener,noreferrer');
  };

  window.shareVideo = async function(videoId) {
    const url = getWatchUrl(videoId);
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Mirá este video de tarot', url });
      } catch {}
    } else {
      try {
        await navigator.clipboard.writeText(url);
        showToast('Link copiado al portapapeles');
      } catch {
        showToast('No pude copiar. Link: ' + url);
      }
    }
  };

  window.removeVideo = function(videoId) {
    if (confirm('¿Eliminar este video de tu biblioteca?')) {
      Progress.removeVideo(videoId);
      renderVideos();
      showToast('Video eliminado');
    }
  };

  // ====== Form de agregar ======
  document.addEventListener('DOMContentLoaded', () => {
    const urlInput = document.getElementById('video-url');
    const catSelect = document.getElementById('video-category');
    const addBtn = document.getElementById('add-video-btn');
    if (!addBtn) return;

    addBtn.addEventListener('click', async () => {
      const url = urlInput.value.trim();
      if (!url) {
        showToast('Pegá un link de YouTube');
        return;
      }
      const id = extractYouTubeId(url);
      if (!id) {
        showToast('Link inválido. Tiene que ser de YouTube.');
        return;
      }
      // Verificar que no esté ya agregado
      const existing = Progress.get().savedVideos.find(v => v.id === id);
      if (existing) {
        showToast('Ese video ya está en tu biblioteca');
        return;
      }

      addBtn.disabled = true;
      addBtn.textContent = '⏳ Cargando...';

      const title = await fetchVideoTitle(id);

      addBtn.disabled = false;
      addBtn.textContent = '+ Agregar';

      Progress.addVideo({
        id,
        url: getWatchUrl(id),
        title: title || `Video ${id}`,
        category: catSelect.value,
        addedAt: Date.now()
      });

      urlInput.value = '';
      renderVideos();
      showToast('Video agregado a tu biblioteca');
    });

    renderVideos();
  });

  // Re-render cuando la sección se hace visible
  const videosSection = document.getElementById('videos');
  if (videosSection) {
    const observer = new MutationObserver(() => {
      if (videosSection.classList.contains('active')) renderVideos();
    });
    observer.observe(videosSection, { attributes: true, attributeFilter: ['class'] });
  }

})();
