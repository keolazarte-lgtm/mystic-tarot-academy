# 🔮 Mystic Tarot Academy

> Academia completa de tarot con cursos, videos, asistente IA Merlín, grimorio de rituales y biblioteca. PWA instalable, funciona offline, con sistema de progreso.

## ✨ Características

- 📚 **6 módulos con 40 lecciones** completas sobre tarot
- 🃏 **Las 78 cartas** (22 Mayores + 56 Menores) con significados, invertidas, elementos, planetas y keywords
- 🎴 **Tirada interactiva** de 1, 3 o 5 cartas con animación flip e interpretación
- ▶️ **Biblioteca de videos** — agregá tus propios links de YouTube (validación automática)
- 🔮 **Asistente IA Merlín** — chat con conocimiento de tarot (sistema híbrido: IA real con backend + fallback offline)
- 📜 **Grimorio de 9 rituales** tradicionales con materiales, pasos y advertencias éticas
- 📖 **Biblioteca de libros** recomendados
- 🏆 **Sistema de progreso** con 6 logros desbloqueables
- 💾 **Todo se guarda en tu dispositivo** (localStorage) — sin servidores
- 📱 **PWA instalable** en celu y escritorio
- 🔌 **Funciona offline** (Service Worker cachea todo)

## 🚀 Cómo usar localmente

### Opción 1: Python (más simple)
```bash
cd mystic-tarot-academy
python3 -m http.server 8000
# Abrir http://localhost:8000 en el navegador
```

### Opción 2: Node.js
```bash
cd mystic-tarot-academy
npx serve .
```

### Opción 3: VS Code
Usá la extensión "Live Server" y abrí `index.html`.

## 🌐 Despliegue

### Opción A: GitHub Pages (RECOMENDADO — gratis, sin backend)

1. Subí esta carpeta a un repo de GitHub:
   ```bash
   cd mystic-tarot-academy
   git init
   git add .
   git commit -m "Mystic Tarot Academy"
   git branch -M main
   git remote add origin https://github.com/TU_USUARIO/mystic-tarot-academy.git
   git push -u origin main
   ```

2. En GitHub: **Settings → Pages → Source: main branch → / (root)**

3. En 2-3 min tu app estará en: `https://TU_USUARIO.github.io/mystic-tarot-academy/`

⚠️ **En GitHub Pages no hay backend**, así que Merlín funciona en modo offline (respuestas locales con conocimiento básico). Para IA real, usá Vercel o Netlify.

### Opción B: Vercel (con backend para IA real)

1. Subí a GitHub (igual que opción A)
2. Entrá a https://vercel.com → "New Project" → importá el repo
3. Vercel detecta Next.js... pero esta NO es Next.js. Configurá manualmente:
   - Framework: **Other**
   - Build Command: (vacío)
   - Output Directory: `.`
4. Para activar IA real con Z.ai:
   - Settings → Environment Variables → agregar:
     - `ZAI_API_KEY` = tu API key de Z.ai (creala en https://z.ai)
5. Deployar

✅ En Vercel, Merlín usa IA real (Z.ai SDK, gratis en Z.ai).

### Opción C: Netlify

1. Subí a GitHub
2. https://app.netlify.com → "Add new site" → "Import existing project"
3. Build Command: (vacío)
4. Publish directory: `.`
5. Para IA real: agregá un Netlify Function en `netlify/functions/chat.js` (similar al `api/chat/index.js` ya creado)

## 🔮 Activar IA real para Merlín

El chat funciona en dos modos:

### Modo 1: Offline (default)
- Funciona en cualquier hosting (GitHub Pages incluido)
- Merlín responde con conocimiento local: significados de cartas, rituales básicos, saludos
- No requiere configuración

### Modo 2: IA real (recomendado)
- Requiere backend (Vercel o Netlify Functions)
- Merlín usa Z.ai SDK (gratis en https://z.ai) o se puede cambiar a OpenAI
- Respuestas mucho más ricas y conversacionales

#### Cómo activar IA real en Vercel:
1. Crear cuenta en https://z.ai → API Keys → crear key
2. En Vercel: Settings → Environment Variables → agregar `ZAI_API_KEY`
3. Redeployar
4. ¡Listo! Merlín ahora usa IA real

## 📁 Estructura del proyecto

```
mystic-tarot-academy/
├── index.html              # App principal
├── manifest.json           # Config PWA
├── sw.js                   # Service Worker (offline)
├── vercel.json             # Config para Vercel
├── package.json            # Dependencias (z-ai-web-dev-sdk)
├── README.md               # Este archivo
│
├── icons/                  # Iconos PWA
│   ├── icon.svg
│   ├── icon-192.png
│   ├── icon-512.png
│   ├── icon-192-maskable.png
│   ├── icon-512-maskable.png
│   ├── apple-touch-icon.png
│   └── favicon-32.png
│
├── styles/
│   └── main.css            # Estilos místicos (púrpura/dorado)
│
├── scripts/
│   ├── app.js              # Router + starfield + partículas
│   ├── courses.js          # Sistema de cursos y módulos
│   ├── tarot.js            # Cartas + buscador + tirada interactiva
│   ├── videos.js           # Biblioteca de videos YouTube
│   ├── chat.js             # Chat con Merlín
│   └── progress.js         # Sistema de progreso y logros
│
├── data/
│   ├── cards.json          # 78 cartas del tarot
│   ├── courses.json        # 40 lecciones (6 módulos)
│   ├── rituals.json        # 9 rituales tradicionales
│   └── books.json          # Biblioteca de libros
│
└── api/
    └── chat/
        └── index.js        # Endpoint Vercel para IA real
```

## 📚 Contenido

### Curso de tarot (40 lecciones)
- **Módulo 1**: Fundamentos del Tarot (8 lecciones)
- **Módulo 2**: Los 22 Arcanos Mayores (8 lecciones)
- **Módulo 3**: Arcanos Menores (6 lecciones)
- **Módulo 4**: Tiradas Clásicas (6 lecciones)
- **Módulo 5**: Desarrollo Intuitivo (6 lecciones)
- **Módulo 6**: Lectura Profesional (6 lecciones)

### Cartas (78)
- 22 Arcanos Mayores con significado, invertida, elemento, planeta, keywords
- 56 Arcanos Menores (Copas, Espadas, Bastos, Pentáculos) con significados tradicionales

### Rituales (9)
1. Endulzamiento 🍯
2. Limpieza Energética 🌬️
3. Vela Dorada de Prosperidad 💰
4. Protección con Cristales 💎
5. Vela de Petición 🕯️
6. Carga Lunar 🌕
7. Baño de Hierbas 🌿
8. Fortalecimiento de Voluntad ⚡
9. Amarre de Amor Propio 💖

### Libros verificados
- "La vía del Tarot" — Alejandro Jodorowsky ✅
- "El mundo mágico del Tarot" — Giordano Berti ✅
- "Las llaves del Tarot" — Óscar Ubaldo ⚠️ (verificar autoría)
- + Placeholders para que agregues tus propios libros

## 🎨 Personalización

### Cambiar colores
Editá las variables CSS al inicio de `styles/main.css`:
```css
:root {
  --bg-deep: #1a0a2e;     /* Fondo principal */
  --gold: #d4af37;         /* Acentos dorados */
  --mystic: #c084fc;       /* Detalles místicos */
}
```

### Agregar más cartas
Editá `data/cards.json` siguiendo la estructura existente.

### Agregar más rituales
Editá `data/rituals.json`.

### Agregar tus libros favoritos
Editá `data/books.json` y reemplazá los placeholders.

### Cambiar el logo
Reemplazá `icons/icon.svg` y regenerá los PNGs con:
```bash
node scripts/gen-tarot-icons.js
```
(Necesitás `sharp` instalado: `npm install sharp`)

## 📱 Instalar como app

### En Android (Chrome):
1. Abrí la URL en Chrome
2. Menú (⋮) → "Agregar a pantalla de inicio"
3. Te queda un ícono como app nativa

### En iPhone (Safari):
1. Abrí la URL en Safari
2. Botón Share (cuadradito con flecha arriba)
3. "Agregar a pantalla de inicio"

### En escritorio (Chrome/Edge):
1. Abrí la URL
2. Icono de instalar en la barra de URL (o menú → Instalar)

## 🏆 Logros desbloqueables

- 🌱 **Primer Paso** — Completá tu primera lección
- 📚 **Estudiante Dedicado** — Completá 5 lecciones
- 🎓 **Maestro del Tarot** — Completá todas las lecciones
- 🔮 **Primera Tirada** — Hacé tu primera tirada
- ✨ **Lector/a Frecuente** — Hacé 10 tiradas
- 🗺️ **Explorador/a** — Mirá 20 cartas diferentes

## ⚠️ Notas éticas

- El tarot es una herramienta de autoconocimiento, no de adivinación infalible
- NUNCA uses los rituales para dañar o manipular a otros
- Respetá siempre el libre albedrío
- Si tenés problemas de salud mental, buscá ayuda profesional — el tarot no reemplaza terapia

## 📝 Créditos

- Contenido de cursos basado en el workbook proporcionado (40 lecciones)
- Significados de cartas: tradición Rider-Waite-Smith (datos públicos de hace 100+ años)
- Rituales: prácticas culturales tradicionales con advertencias éticas
- Iconos generados con SVG + sharp
- Tipografías: Cinzel y Cormorant Garamond (Google Fonts, gratis)

## 📞 Soporte

Si algo no funciona:
1. Verificá que todos los archivos estén subidos (especialmente `data/*.json`)
2. Abrí la consola del navegador (F12) para ver errores
3. Si usás GitHub Pages, esperá 5 min después del push para que se actualice

---

🔮 **¡Que el tarot te guí en tu camino!** ✨
