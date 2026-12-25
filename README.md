<div align="center">

# 🎵 ShirLyrics

### Editor de letras sincronizadas · Hebreo ⇄ Español · Exportación de video MP4

[![PWA](https://img.shields.io/badge/PWA-instalable-ffb800?style=flat-square)](https://shirlyrics.pages.dev)
[![Cloudflare Pages](https://img.shields.io/badge/Cloudflare-Pages-F38020?style=flat-square&logo=cloudflare&logoColor=white)](https://pages.cloudflare.com)
[![Vanilla JS](https://img.shields.io/badge/Vanilla-JS-F7DF1E?style=flat-square&logo=javascript&logoColor=black)](https://developer.mozilla.org/es/docs/Web/JavaScript)
[![License: MIT](https://img.shields.io/badge/License-MIT-3DA639?style=flat-square)](./LICENSE)
[![Idiomas](https://img.shields.io/badge/Idiomas-Hebreo%20%7C%20Español-0057B8?style=flat-square)]()

[Demo](https://shirlyrics.pages.dev) · [Reportar bug](../../issues) · [Sugerir función](../../issues)

</div>

---

## 📲 Instalar en Android

Descarga el `.apk` de la última versión en [Releases](../../releases/latest), ábrelo en el teléfono y permite instalar desde esa fuente. Es gratuita y de uso libre (MIT).

Para publicar una versión nueva, sube `version` en `package.json` y haz push a `main`.

## 🎙 Transcribir una canción

[![Abrir en Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/miguelkometa03-hue/ShirLyrics/blob/main/transcribir.ipynb)

Usa el modelo grande de [ivrit.ai](https://huggingface.co/ivrit-ai/whisper-large-v3-ct2) en la GPU gratuita de Colab y entrega un `.lrc` para abrir en la app.

## 📚 Añadir palabras al diccionario

Edita [`palabras.txt`](palabras.txt) en GitHub (icono del lápiz), añade líneas `hebreo|pronunciación` y guarda. La app las descarga al abrirse, sin instalar otro APK.

## 📖 ¿Qué es ShirLyrics?

**ShirLyrics** (del hebreo *shir* · שיר, «canción») es una **aplicación web progresiva** para crear, sincronizar y exportar letras de canciones bilingües —especialmente **hebreo ⇄ español**— con pronunciación latinizada, fondos personalizados y exportación a **video MP4** en múltiples formatos.

Funciona **100% en el navegador**: sin servidor, sin cuentas, sin base de datos. Tus proyectos se guardan en `localStorage` y los videos se generan localmente con WebCodecs y `MediaRecorder`.

Está diseñada para creadores de contenido musical hispanohablantes que trabajan con repertorio en hebreo (litúrgico, moderno, israelí) y quieren publicar videoclips en **YouTube Shorts, TikTok, Reels, Instagram Feed y YouTube horizontal**.

---

## ✨ Funciones principales

### 📝 Editor de letras
- **Tres capas simultáneas**: hebreo original · pronunciación latinizada · traducción al español.
- **Sincronización por línea** con timestamps editables a 1 ms.
- **Anticipación de subtítulos** ajustable (compensa lag de renderizado en móviles).
- **Auto-escala tipográfica** según longitud del verso.
- **Dirección RTL** correcta para el hebreo (`unicode-bidi: plaintext`).

### 📥 Importación / Exportación
- Importa archivos **`.lrc`** con timestamps (detecta líneas pareadas por timestamp idéntico).
- Exporta **`.lrc`** limpio, con solo los dos idiomas.
- Guarda y recupera el proyecto completo como **`.json`** (incluye metadatos, fondos y créditos).

### 🎼 Sincronización asistida
- **Modo marcar**: toca la pantalla al ritmo de la canción para asignar timestamps en tiempo real.
- **Botón ⏱ por línea**: captura el tiempo actual del reproductor.
- **Ajuste fino ±0.1s** por línea.
- **Reproductor sticky** con vista previa del verso actual.

### 📚 Diccionario hebreo-español con pronunciación
- Base de **3.747 formas** y expansión dinámica mediante **8 prefijos × 15 sufijos**.
- Análisis de **cobertura en tiempo real** sobre tu letra actual.
- **Aprendizaje automático**: cada pronunciación que corriges a mano se memoriza palabra por palabra.
- Tres métodos de auto-relleno:
  - 🔁 **Rellenar repetidas** (misma palabra hebrea → misma pronunciación).
  - 📚 **Auto diccionario** (usa el diccionario maestro).
  - 📋 **Copiar para IA** (genera un prompt optimizado para ChatGPT/Claude/Gemini).

### 🎨 Fondos
- **Buscador integrado** en Wikimedia Commons (CC) y Pexels (opcional con clave gratuita).
- **Generación con IA** vía **Pollinations.ai** (sin clave, sin registro, 9:16 nativo).
- **Imágenes por URL** con validación y proxy automático (`images.weserv.nl`).
- **Video de fondo local o por URL**.
- Drag & drop para reordenar.
- **Reparto automático** de duración entre imágenes según la canción.

### 🎥 Exportación de video
- **Formatos**: 9:16 (Reels/TikTok) · 16:9 (YouTube) · 1:1 (Instagram) · 4:5 (Feed IG).
- **Resoluciones**: 540p · 720p · 1080p (según formato).
- **FPS**: 15 · 24 · 30.
- **Motor dual**:
  - **MediaBunny + WebCodecs** → frame-stepping, MP4 nativo, streaming (solo imágenes).
  - **MediaRecorder** → tiempo real, muxea audio + video (cuando hay video de fondo).
- **Audio muxeado** (AAC 128 kbps).
- **Progreso visible** y **cancelación limpia**.

### 📱 PWA
- **Instalable** en Android, iOS y escritorio.
- **Offline-first** para el editor (las APIs requieren red).
- **Service Worker** con estrategia mixta (network-first para HTML, cache-first para assets).
- **Wake Lock API** para evitar que la pantalla se bloquee durante la grabación o reproducción.

---

## 🛠️ Stack técnico

| Capa | Tecnología |
|---|---|
| Interfaz | HTML5 + CSS3 + Vanilla JS (sin frameworks) |
| Renderizado de fondo | CSS animations + Canvas 2D |
| Audio | Web Audio API · `HTMLAudioElement` |
| Video | **WebCodecs** · **MediaBunny** · **MediaRecorder API** |
| Persistencia | `localStorage` (proyectos y diccionario) |
| PWA | `manifest.json` + Service Worker + Install Prompt |
| APIs externas | MyMemory (traducción) · Pexels · Wikimedia Commons · Pollinations.ai |
| Deploy | Cloudflare Pages (estático) |

**No hay backend, no hay base de datos, no hay telemetría.** Todo se ejecuta en el cliente.

---

## 🚀 Instalación y despliegue

### Requisitos
- Un navegador moderno (Chrome/Edge 94+, Safari 16.4+, Firefox 130+).
- Un servidor estático cualquiera para desarrollo local (`python -m http.server`, `npx serve`, etc.).
- HTTPS obligatorio para Wake Lock y Service Worker (Cloudflare Pages lo da por defecto).

### Desarrollo local

```bash
# Clona el repo
git clone https://github.com/miguelkometa03-hue/shirlyrics.git
cd shirlyrics

# Sirve los archivos (no abras el HTML directamente: necesitas HTTP)
npx serve .
# o
python3 -m http.server 8000
