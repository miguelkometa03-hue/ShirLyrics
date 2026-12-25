// ================================================================
//  ESCENAS · imágenes y videos en una sola línea de tiempo
//  Cada elemento de imageUrls puede ser:
//    https://… | data:…           imagen
//    video:https://…              video remoto
//    local:img:ID | local:vid:ID  archivo guardado en IndexedDB
// ================================================================
const OPTS_KEY = 'yeshbotov_scene_opts_v1';
let sceneOpts = {};
try { sceneOpts = JSON.parse(localStorage.getItem(OPTS_KEY)) || {}; } catch (e) {}
const saveOpts = () => localStorage.setItem(OPTS_KEY, JSON.stringify(sceneOpts));

const blobUrls = {};
let dbPromise;
function idb(mode, fn) {
  dbPromise = dbPromise || new Promise((res, rej) => {
    const r = indexedDB.open('shirlyrics', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('media');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  return dbPromise.then(db => new Promise((res, rej) => {
    const tx = db.transaction('media', mode);
    const req = fn(tx.objectStore('media'));
    tx.oncomplete = () => res(req.result);
    tx.onerror = tx.onabort = () => rej(tx.error);
  }));
}
async function addBlob(blob, type) {
  const item = 'local:' + type + ':' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  await idb('readwrite', s => s.put(blob, item));
  blobUrls[item] = URL.createObjectURL(blob);
  return item;
}

function sceneInfo(item) {
  if (item.startsWith('local:')) return { type: item.startsWith('local:vid:') ? 'vid' : 'img', url: blobUrls[item] || '' };
  if (item.startsWith('video:')) return { type: 'vid', url: item.slice(6) };
  return { type: 'img', url: item };
}
const sceneDur = item => Math.max(1, (sceneOpts[item] && sceneOpts[item].d) || slideDuration || 12);
const sceneFrom = item => (sceneOpts[item] && sceneOpts[item].from) || 0;

// Qué escena toca en el segundo t (la secuencia se repite)
function sceneAt(t) {
  const total = imageUrls.reduce((a, u) => a + sceneDur(u), 0);
  if (!total) return null;
  let r = Math.max(0, t) % total;
  for (let i = 0; i < imageUrls.length; i++) {
    const d = sceneDur(imageUrls[i]);
    if (r < d) return { i, local: r, dur: d };
    r -= d;
  }
  return { i: 0, local: 0, dur: sceneDur(imageUrls[0]) };
}
const videoTime = (v, item, local) => v.duration > 0 && isFinite(v.duration) ? (sceneFrom(item) + local) % v.duration : 0;

function rebuildSlides() {
  slideshowEl.innerHTML = '';
  imageUrls.forEach(item => {
    const s = document.createElement('div');
    s.className = 'slide';
    const { type, url } = sceneInfo(item);
    if (type === 'vid') {
      const v = document.createElement('video');
      v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'; v.src = url;
      s.appendChild(v);
    } else if (url) s.style.backgroundImage = 'url(' + JSON.stringify(url) + ')';
    slideshowEl.appendChild(s);
  });
}
function startSlideshow() {} // el fondo ahora sigue el tiempo de la canción

function sceneTick() {
  const at = sceneAt(media ? media.currentTime : currentTime);
  [...slideshowEl.children].forEach((s, i) => {
    const on = !!at && i === at.i;
    s.classList.toggle('active', on);
    const v = s.firstElementChild;
    if (!v) return;
    if (!on) { if (!v.paused) v.pause(); return; }
    const target = videoTime(v, imageUrls[i], at.local);
    if (Math.abs(v.currentTime - target) > 0.4 && !v.seeking) v.currentTime = target;
    if (isPlaying && v.paused) v.play().catch(() => {});
    if (!isPlaying && !v.paused) v.pause();
  });
  requestAnimationFrame(sceneTick);
}

// ---------------- Guardar archivos (web y APK) ----------------
async function saveBlob(blob, name) {
  const cap = window.Capacitor;
  if (cap && cap.isNativePlatform && cap.isNativePlatform()) {
    const { Filesystem, Share, Guardar } = cap.Plugins;
    const CHUNK = 3 * 512 * 1024; // múltiplo de 3: cada trozo es base64 válido
    let uri = '';
    for (let o = 0; o === 0 || o < blob.size; o += CHUNK) {
      const data = await new Promise((res, rej) => {
        const r = new FileReader();
        r.onload = () => res(String(r.result).split(',')[1] || '');
        r.onerror = () => rej(r.error);
        r.readAsDataURL(blob.slice(o, o + CHUNK));
      });
      if (o === 0) uri = (await Filesystem.writeFile({ path: name, data, directory: 'CACHE' })).uri;
      else await Filesystem.appendFile({ path: name, data, directory: 'CACHE' });
    }
    const compartir = async () => {
      try { await Share.share({ title: name, files: [uri] }); } catch (e) { console.warn('Compartir:', e.message); }
    };
    let mime = (blob.type || '').split(';')[0];
    // con otro tipo, Android añadiría ".txt" a los .lrc
    if (!/^(video|image|audio)\/|^application\/json$/.test(mime)) mime = 'application/octet-stream';
    let carpeta;
    try {
      ({ carpeta } = await Guardar.guardar({ uri, name, mime }));
    } catch (e) {
      alert('No se pudo guardar en el teléfono (' + e.message + '). Elige una app para conservar el archivo.');
      return compartir();
    }
    if (confirm('✔ Guardado en ' + carpeta + '/' + name + '\n\n¿Quieres compartirlo también?')) await compartir();
    return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

async function downloadScene(item) {
  const { type, url } = sceneInfo(item);
  try {
    const r = await fetch(url);
    if (!r.ok) throw new Error(r.status);
    const blob = await r.blob();
    const ext = ((blob.type.split('/')[1] || '') .split(/[;+]/)[0] || (type === 'vid' ? 'mp4' : 'jpg')).replace('jpeg', 'jpg');
    await saveBlob(blob, 'fondo_' + Date.now() + '.' + ext);
  } catch (e) {
    alert('Ese sitio no permite la descarga directa. Se abrirá el archivo para que lo guardes.');
    window.open(url, '_blank');
  }
}

function openViewer(item) {
  const { type, url } = sceneInfo(item);
  const box = document.createElement('div');
  box.id = 'sceneViewer';
  const el = document.createElement(type === 'vid' ? 'video' : 'img');
  el.src = url;
  if (type === 'vid') { el.controls = true; el.playsInline = true; }
  const close = document.createElement('button');
  close.textContent = '✕ Cerrar';
  close.onclick = () => box.remove();
  box.append(el, close);
  document.body.appendChild(box);
}

function commitScenes() { saveImages(); renderImageList(); rebuildSlides(); }

async function removeScene(i) {
  const [item] = imageUrls.splice(i, 1);
  if (!imageUrls.includes(item)) {
    delete sceneOpts[item]; saveOpts();
    if (item.startsWith('local:')) {
      await idb('readwrite', s => s.delete(item)).catch(() => {});
      URL.revokeObjectURL(blobUrls[item]); delete blobUrls[item];
    }
  }
  commitScenes();
}

function renderImageList() {
  imageListEl.innerHTML = '';
  imageUrls.forEach((item, i) => {
    const { type, url } = sceneInfo(item);
    const row = document.createElement('div');
    row.className = 'scene-item';
    const thumb = document.createElement(type === 'vid' ? 'video' : 'img');
    thumb.src = type === 'vid' && url ? url + '#t=0.1' : url;
    thumb.onclick = () => openViewer(item);
    const num = (label, key, value, min) => {
      const l = document.createElement('label');
      const n = document.createElement('input');
      n.type = 'number'; n.min = min; n.step = '1'; n.value = value;
      n.onchange = () => {
        const v = parseFloat(n.value);
        sceneOpts[item] = sceneOpts[item] || {};
        if (v >= min) sceneOpts[item][key] = v; else delete sceneOpts[item][key];
        saveOpts(); renderImageList();
      };
      l.append(label, n);
      return l;
    };
    const btn = (txt, title, fn) => {
      const b = document.createElement('button');
      b.textContent = txt; b.title = title; b.setAttribute('aria-label', title); b.onclick = fn;
      return b;
    };
    const move = d => {
      const j = i + d;
      if (j < 0 || j >= imageUrls.length) return;
      [imageUrls[i], imageUrls[j]] = [imageUrls[j], imageUrls[i]];
      commitScenes();
    };
    row.append(thumb, num(type === 'vid' ? '🎬 dura' : '🖼 dura', 'd', Math.round(sceneDur(item)), 1));
    if (type === 'vid') row.append(num('desde', 'from', sceneFrom(item), 0));
    row.append(
      btn('▲', 'Subir', () => move(-1)), btn('▼', 'Bajar', () => move(1)),
      btn('👁', 'Ver', () => openViewer(item)), btn('⬇', 'Descargar', () => downloadScene(item)),
      btn('🗑', 'Quitar', () => removeScene(i))
    );
    imageListEl.appendChild(row);
  });
}

// Para exportar el proyecto: las imágenes locales viajan dentro del JSON
async function exportableScenes() {
  const images = [], opts = {};
  let skipped = 0;
  for (const item of imageUrls) {
    let out = item;
    if (item.startsWith('local:vid:')) { skipped++; continue; }
    if (item.startsWith('local:img:')) {
      const blob = await idb('readonly', s => s.get(item));
      if (!blob) continue;
      out = await new Promise(res => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(blob); });
    }
    images.push(out);
    if (sceneOpts[item]) opts[out] = sceneOpts[item];
  }
  if (skipped) alert(skipped + ' video(s) del teléfono no caben en el JSON. Vuelve a añadirlos al importar.');
  return { images, sceneOpts: opts };
}

async function loadScenes() {
  // Borra archivos guardados que ya no usa ninguna escena
  try {
    for (const key of await idb('readonly', s => s.getAllKeys()))
      if (!imageUrls.includes(key)) await idb('readwrite', s => s.delete(key));
  } catch (e) {}
  for (let i = 0; i < imageUrls.length; i++) {
    const item = imageUrls[i];
    try {
      if (item.startsWith('local:')) {
        const blob = await idb('readonly', s => s.get(item));
        if (blob) blobUrls[item] = URL.createObjectURL(blob);
      } else if (item.startsWith('data:')) { // versiones anteriores las guardaban en localStorage
        imageUrls[i] = await addBlob(await (await fetch(item)).blob(), 'img');
      }
    } catch (e) { console.warn('Fondo no disponible:', e); }
  }
  commitScenes();
  requestAnimationFrame(sceneTick);
}
loadScenes();
