(async () => {
  const $ = id => document.getElementById(id);
  if (!$('bgEditor')) { console.error('No se encontró #bgEditor'); return; }

  // ================= Aspect ratios =================
  const RESOLUTIONS = {
    '9:16': [
      { v: '540x960',   label: '540×960 · rápido' },
      { v: '720x1280',  label: '720×1280 · recomendado' },
      { v: '1080x1920', label: '1080×1920 · alta' }
    ],
    '16:9': [
      { v: '960x540',   label: '960×540 · rápido' },
      { v: '1280x720',  label: '1280×720 · recomendado' },
      { v: '1920x1080', label: '1920×1080 · alta' }
    ],
    '1:1': [
      { v: '720x720',   label: '720×720' },
      { v: '1080x1080', label: '1080×1080 · alta' }
    ],
    '4:5': [
      { v: '864x1080',  label: '864×1080 · recomendado' },
      { v: '1080x1350', label: '1080×1350 · alta' }
    ]
  };

  // ================= UI =================
  const section = document.createElement('div');
  section.innerHTML = `
    <div class="section-divider">🎥 Exportar video</div>
    <div style="background:rgba(255,255,255,0.05);border-radius:8px;padding:12px;margin-bottom:15px;">
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:8px;">
        <label style="color:#ccc;font-size:.85rem;">Aspecto:</label>
        <select id="recAspect" style="background:rgba(0,0,0,.4);border:1px solid #444;color:#fff;padding:6px;border-radius:4px;font-size:.85rem;">
          <option value="9:16" selected>9:16 · Vertical (Reels/TikTok)</option>
          <option value="16:9">16:9 · Horizontal (YouTube)</option>
          <option value="1:1">1:1 · Cuadrado (Instagram)</option>
          <option value="4:5">4:5 · Retrato (Feed IG)</option>
        </select>
        <label style="color:#ccc;font-size:.85rem;">Resolución:</label>
        <select id="recRes" style="background:rgba(0,0,0,.4);border:1px solid #444;color:#fff;padding:6px;border-radius:4px;font-size:.85rem;"></select>
        <label style="color:#ccc;font-size:.85rem;">FPS:</label>
        <select id="recFps" style="background:rgba(0,0,0,.4);border:1px solid #444;color:#fff;padding:6px;border-radius:4px;font-size:.85rem;">
          <option value="15">15</option>
          <option value="24" selected>24</option>
          <option value="30">30</option>
        </select>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button id="startRecBtn" style="background:#ffb800;color:#1a0a2e;border:0;border-radius:30px;padding:10px 20px;font-weight:700;cursor:pointer;">🎬 Grabar video</button>
        <button id="stopRecBtn" style="background:rgba(255,70,70,.2);color:#ff6b6b;border:0;border-radius:30px;padding:10px 20px;font-weight:700;cursor:pointer;display:none;">⏹ Cancelar</button>
      </div>
      <div style="margin-top:10px;">
        <div style="height:6px;background:#333;border-radius:3px;overflow:hidden;">
          <div id="recProgressBar" style="height:100%;width:0%;background:#ffb800;transition:width .2s;"></div>
        </div>
        <div id="recStatus" style="min-height:1.2em;color:#9a9;font-size:.8rem;margin-top:6px;">Listo para grabar</div>
      </div>
      <div id="recMode" style="color:#777;font-size:.72rem;margin-top:8px;"></div>
    </div>`;
  $('bgEditor').after(section);

  // ================= Estado =================
  let isRecording = false;
  let cancelFlag = false;
  const setStatus   = t => { $('recStatus').textContent = t; };
  const setProgress = p => { $('recProgressBar').style.width = Math.min(p * 100, 100) + '%'; };

  // ================= Actualizar resoluciones al cambiar aspecto =================
  function refreshResolutions() {
    const aspect = $('recAspect').value;
    const list = RESOLUTIONS[aspect] || RESOLUTIONS['9:16'];
    const sel = $('recRes');
    const prev = sel.value;
    sel.innerHTML = '';
    list.forEach((r, i) => {
      const opt = document.createElement('option');
      opt.value = r.v;
      opt.textContent = r.label;
      if (r.v === prev || (i === 1 && !list.some(x => x.v === prev))) opt.selected = true;
      sel.appendChild(opt);
    });
    if (!list.some(r => r.v === sel.value)) sel.selectedIndex = Math.min(1, list.length - 1);
    updateModeHint();
  }

  function updateModeHint() {
    $('recMode').textContent = 'VideoEncoder' in window && 'AudioEncoder' in window
      ? '🖼🎬 MP4 cuadro a cuadro (con videos de fondo tarda más)'
      : '⚠ Sin WebCodecs → grabación en tiempo real';
  }

  $('recAspect').addEventListener('change', refreshResolutions);
  refreshResolutions();

  // ================= Utilidades de dibujo =================
  function drawImageCover(ctx, img, w, h, zoom) {
    const iw = img.naturalWidth || img.width || 1;
    const ih = img.naturalHeight || img.height || 1;
    const fit = Math.max(w / iw, h / ih) * zoom;
    const dw = iw * fit, dh = ih * fit;
    ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
  }

  function drawVideoCover(ctx, video, w, h) {
    const iw = video.videoWidth || 1;
    const ih = video.videoHeight || 1;
    const fit = Math.max(w / iw, h / ih);
    const dw = iw * fit, dh = ih * fit;
    ctx.drawImage(video, (w - dw) / 2, (h - dh) / 2, dw, dh);
  }

  function wrapText(ctx, text, maxWidth) {
    const words = String(text).split(/\s+/);
    const lines = [];
    let line = '';
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line); line = w;
      } else line = test;
    }
    if (line) lines.push(line);
    return lines;
  }

  function getActiveIndex(t) {
    for (let i = 0; i < lyrics.length; i++) {
      const l = lyrics[i];
      if (l.start != null && t >= l.start && t < l.start + l.duration) return i;
    }
    return -1;
  }

  function drawFrame(ctx, W, H, t, scenes) {
    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, W, H);
    const at = sceneAt(t);
    const el = at && scenes[at.i];
    if (el) {
      try {
        if (el.tagName === 'VIDEO') { if (el.readyState >= 2) drawVideoCover(ctx, el, W, H); }
        else if (el.frames) {
          const s = at.local % el.total;
          drawImageCover(ctx, (el.frames.find(f => s < f.end) || el.frames[0]).bmp, W, H, 1);
        }
        else drawImageCover(ctx, el, W, H, 1.08 + 0.04 * (at.local / at.dur));
      } catch (e) {}
    }

    // Overlay
    ctx.fillStyle = 'rgba(10,5,20,0.40)';
    ctx.fillRect(0, 0, W, H);

    // Tamaño base = el menor entre ancho y alto (se ve bien en ambos formatos)
    const base = Math.min(W, H);

    // Marca
    const brandText = (typeof brandEl !== 'undefined' && brandEl.textContent) ? brandEl.textContent : 'Mijael Malaj';
    const fBrand = Math.round(base * 0.045);
    ctx.font = `italic ${fBrand}px Georgia, serif`;
    const tw = ctx.measureText(brandText).width;
    const padX = fBrand, padY = fBrand * 0.45;
    const bw = tw + padX * 2, bh = fBrand + padY * 2;
    const bx = W - bw - W * 0.03, by = H - bh - H * 0.035;
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(bx, by, bw, bh, bh / 2);
    else ctx.rect(bx, by, bw, bh);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,210,80,0.92)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(brandText, bx + bw / 2, by + bh / 2);

    // Subtítulos (colores, letra, tamaño y animación elegidos en "Estilo")
    const idx = getActiveIndex(t);
    if (idx < 0) return;
    const line = lyrics[idx];
    const st = window.subStyle.get();
    const family = window.subStyle.font();
    const k = st.size / 100;
    const p = st.anim === 'ninguna' ? 1 : Math.min(1, Math.max(0, (t + 0.15 - line.start) / 0.3));
    const block = (text, size, weight, color, y, width, gap) => {
      if (!text) return;
      const fs = Math.round(base * size * k);
      ctx.save();
      ctx.globalAlpha = p;
      ctx.translate(W / 2, H * y + (st.anim === 'subir' ? (1 - p) * base * 0.06 : 0));
      if (st.anim === 'zoom') ctx.scale(0.75 + 0.25 * p, 0.75 + 0.25 * p);
      ctx.font = `${weight} ${fs}px ${family}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const ls = wrapText(ctx, text, W * width);
      if (st.box) {
        const w = Math.max(...ls.map(l => ctx.measureText(l).width)) + fs;
        ctx.fillStyle = 'rgba(0,0,0,0.55)';
        ctx.beginPath();
        const h = fs * gap * (ls.length - 1) + fs * 1.6;
        if (ctx.roundRect) ctx.roundRect(-w / 2, -fs * 0.8, w, h, fs * 0.35);
        else ctx.rect(-w / 2, -fs * 0.8, w, h);
        ctx.fill();
      } else {
        ctx.shadowColor = 'rgba(0,0,0,0.9)';
        ctx.shadowBlur = fs * 0.3;
      }
      ctx.fillStyle = color;
      ls.forEach((l, i) => ctx.fillText(l, 0, i * fs * gap));
      ctx.restore();
    };
    block(line.hebrew, 0.062, 500, st.he, 0.36, 0.9, 1.4);
    block(line.pron, 0.042, 600, st.pr, 0.52, 0.85, 1.3);
    block(line.spanish, 0.075, 700, st.es, 0.64, 0.9, 1.3);
  }

  // ================= Precarga de escenas (mismo orden que imageUrls) =================
  function loadElement(item) {
    const { type, url } = sceneInfo(item);
    return new Promise(res => {
      const el = type === 'vid' ? document.createElement('video') : new Image();
      el.crossOrigin = 'anonymous';
      const done = ok => { clearTimeout(timer); res(ok ? el : null); };
      const timer = setTimeout(() => done(false), 20000);
      el.onerror = () => done(false);
      if (type === 'vid') { el.muted = true; el.playsInline = true; el.loop = true; el.preload = 'auto'; el.onloadeddata = () => done(true); }
      else el.onload = () => done(true);
      el.src = url;
    });
  }
  // GIF / WebP animados: el canvas solo dibuja el primer cuadro, así que se decodifican todos
  async function loadAnimation(item) {
    const { type, url } = sceneInfo(item);
    if (type !== 'img' || !('ImageDecoder' in window)) return null;
    try {
      const blob = await (await fetch(url)).blob();
      if (!/^image\/(gif|webp)$/.test(blob.type)) return null;
      const dec = new ImageDecoder({ data: await blob.arrayBuffer(), type: blob.type });
      await dec.tracks.ready;
      await dec.completed;
      const count = Math.min(dec.tracks.selectedTrack.frameCount, 300);
      if (count < 2) return null;
      const frames = [];
      let total = 0;
      for (let i = 0; i < count; i++) {
        const { image } = await dec.decode({ frameIndex: i });
        const k = Math.min(1, 960 / Math.max(image.displayWidth, image.displayHeight)); // ahorra memoria
        const bmp = await createImageBitmap(image, { resizeWidth: Math.round(image.displayWidth * k), resizeHeight: Math.round(image.displayHeight * k) });
        total += (image.duration || 100000) / 1e6;
        frames.push({ bmp, end: total });
        image.close();
      }
      dec.close();
      return { frames, total };
    } catch (e) { console.warn('Animación:', e.message); return null; }
  }
  async function preloadScenes() {
    const scenes = await Promise.all(imageUrls.map(async item => (await loadAnimation(item)) || loadElement(item)));
    const bad = scenes.filter(s => !s).length;
    if (bad && !confirm(bad + ' fondo(s) no se pudieron cargar y saldrán en negro. ¿Continuar?')) cancelFlag = true;
    return scenes;
  }
  function seekVideo(v, time) {
    if (Math.abs(v.currentTime - time) < 0.01) return;
    return new Promise(res => {
      const done = () => { clearTimeout(timer); v.removeEventListener('seeked', done); res(); };
      const timer = setTimeout(done, 3000);
      v.addEventListener('seeked', done);
      v.currentTime = time;
    });
  }

  // ================= Decodificar audio =================
  async function decodeAudio() {
    if (!media || !media.src) throw new Error('Carga primero el audio');
    setStatus('⏳ Descargando audio...');
    const resp = await fetch(media.src);
    if (!resp.ok) throw new Error('No se pudo descargar audio');
    const ab = await resp.arrayBuffer();
    setStatus('⏳ Decodificando audio...');
    const actx = new (window.AudioContext || window.webkitAudioContext)();
    try {
      return await actx.decodeAudioData(ab.slice(0));
    } finally {
      actx.close().catch(() => {});
    }
  }

  // ================= Método A: MediaBunny (solo imágenes) =================
  async function recordMediaBunny(W, H, fps, scenes, audioBuffer) {
    setStatus('⏳ Cargando MediaBunny...');
    const mb = await import(new URL('vendor/mediabunny.min.mjs', document.baseURI).href);

    setStatus('⏳ Preparando grabación...');
    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d', { alpha: false });

    const totalDur = audioBuffer.duration;
    const totalFrames = Math.ceil(totalDur * fps);
    const bitrate = W * H <= 540 * 960 ? 1_500_000 : W * H <= 1280 * 720 ? 3_000_000 : 5_000_000;

    const output = new mb.Output({
      format: new mb.Mp4OutputFormat(),
      target: new mb.BufferTarget()
    });
    const videoSource = new mb.CanvasSource(canvas, { codec: 'avc', bitrate });
    const audioSource = new mb.AudioBufferSource({ codec: (await mb.canEncodeAudio('aac')) ? 'aac' : 'opus', bitrate: 128000 });
    output.addVideoTrack(videoSource, { frameRate: fps });
    output.addAudioTrack(audioSource);

    await output.start();
    setStatus('⏳ Codificando audio...');
    await audioSource.add(audioBuffer);

    setStatus('🔴 Grabando frames...');
    for (let i = 0; i < totalFrames; i++) {
      if (cancelFlag) throw new Error('Cancelado');
      const t = i / fps;
      const at = sceneAt(t);
      const el = at && scenes[at.i];
      if (el && el.tagName === 'VIDEO') await seekVideo(el, videoTime(el, imageUrls[at.i], at.local));
      drawFrame(ctx, W, H, t, scenes);
      await videoSource.add(t, 1 / fps);
      if (i % 10 === 0 || i === totalFrames - 1) {
        setProgress(i / totalFrames);
        setStatus(`🔴 ${i} / ${totalFrames} frames · ${Math.round(i / totalFrames * 100)}%`);
        await new Promise(r => setTimeout(r, 0));
      }
    }

    setStatus('⏳ Empaquetando MP4...');
    await output.finalize();
    const blob = new Blob([output.target.buffer], { type: 'video/mp4' });
    await download(blob, 'video_' + stamp() + '.mp4');
    setStatus(`✔ MP4 listo · ${(blob.size / 1048576).toFixed(1)} MB`);
    setProgress(1);
  }

  // ================= Método B: MediaRecorder (video + audio en real-time) =================
  async function recordMediaRecorder(W, H, fps, scenes) {
    if (!media) throw new Error('Carga primero el audio');

    setStatus('⏳ Preparando grabación (tiempo real)...');
    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d', { alpha: false });

    // ===== Audio =====
    let destNode = null;
    try {
      const audioCtx = window.__audioCtx = window.__audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (!media.__srcNode) {
        media.__srcNode = audioCtx.createMediaElementSource(media);
        media.__srcNode.connect(audioCtx.destination);
      }
      destNode = audioCtx.createMediaStreamDestination();
      media.__srcNode.connect(destNode);
      await audioCtx.resume();
    } catch (e) {
      console.warn('Audio no se pudo enganchar:', e.message);
      destNode = null;
    }

    // ===== Stream =====
    const stream = canvas.captureStream(fps);
    if (destNode) destNode.stream.getAudioTracks().forEach(t => stream.addTrack(t));

    const mimes = [
      'video/mp4;codecs=avc1.42001f,mp4a.40.2',
      'video/mp4;codecs=avc1',
      'video/mp4',
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm'
    ];
    const mime = mimes.find(m => MediaRecorder.isTypeSupported(m));
    if (!mime) throw new Error('MediaRecorder no soportado');

    const rec = new MediaRecorder(stream, {
      mimeType: mime,
      videoBitsPerSecond: W * H <= 540 * 960 ? 1_500_000 : W * H <= 1280 * 720 ? 3_000_000 : 5_000_000
    });
    const chunks = [];
    rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
    const stopped = new Promise(r => { rec.onstop = r; });

    // ===== Arrancar audio y MediaRecorder =====
    media.currentTime = 0;
    rec.start(1000);
    setStatus('🔴 Grabando (tiempo real)...');
    await media.play();

    // ===== Loop de dibujado =====
    const loop = () => {
      if (!isRecording || cancelFlag || media.ended || media.paused) return;
      const t = media.currentTime;
      const at = sceneAt(t);
      scenes.forEach((el, i) => {
        if (!el || el.tagName !== 'VIDEO') return;
        if (!at || i !== at.i) return el.pause();
        const target = videoTime(el, imageUrls[i], at.local);
        if (Math.abs(el.currentTime - target) > 0.4 && !el.seeking) el.currentTime = target;
        if (el.paused) el.play().catch(() => {});
      });
      drawFrame(ctx, W, H, t, scenes);
      setProgress(t / media.duration);
      setStatus(`🔴 ${Math.floor(t)}s / ${Math.floor(media.duration)}s`);
      requestAnimationFrame(loop);
    };
    loop();

    await new Promise(res => {
      if (media.ended) return res();
      media.addEventListener('ended', res, { once: true });
    });

    // ===== Detener =====
    scenes.forEach(el => { if (el && el.tagName === 'VIDEO') el.pause(); });
    rec.stop();
    await stopped;
    if (destNode) media.__srcNode.disconnect(destNode);

    const ext = mime.includes('mp4') ? 'mp4' : 'webm';
    const blob = new Blob(chunks, { type: mime.split(';')[0] });
    await download(blob, 'video_' + stamp() + '.' + ext);
    setStatus(`✔ ${ext.toUpperCase()} listo · ${(blob.size / 1048576).toFixed(1)} MB`);
    setProgress(1);
  }

  // ================= Descarga =================
  const download = (blob, name) => saveBlob(blob, name);
  const stamp = () => new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');

  // ================= Router principal =================
  async function startRecording() {
    if (isRecording) return;
    if (!media) return alert('Carga primero el audio de la canción');

    isRecording = true;
    cancelFlag = false;
    $('startRecBtn').style.display = 'none';
    $('stopRecBtn').style.display = 'inline-block';
    $('startRecBtn').disabled = true;
    setProgress(0);

    const [W, H] = $('recRes').value.split('x').map(Number);
    const fps = parseInt($('recFps').value) || 24;

    try {
      // 1. Preparar imágenes y video
      setStatus('⏳ Precargando recursos...');
      const scenes = await preloadScenes();
      if (cancelFlag) throw new Error('Cancelado');

      if ('VideoEncoder' in window && 'AudioEncoder' in window) {
        try {
          const audioBuffer = await decodeAudio();
          if (cancelFlag) throw new Error('Cancelado');
          await recordMediaBunny(W, H, fps, scenes, audioBuffer);
        } catch (e) {
          if (e.message === 'Cancelado') throw e;
          console.warn('❌ MediaBunny falló → MediaRecorder:', e);
          setStatus('⚠ MediaBunny falló. Reintentando en tiempo real...');
          await recordMediaRecorder(W, H, fps, scenes);
        }
      } else {
        await recordMediaRecorder(W, H, fps, scenes);
      }

    } catch (e) {
      if (e.message === 'Cancelado') {
        setStatus('⏹ Cancelado');
      } else {
        console.error(e);
        setStatus('❌ ' + (e.message || 'Error desconocido'));
      }
    } finally {
      isRecording = false;
      cancelFlag = false;
      $('startRecBtn').style.display = 'inline-block';
      $('stopRecBtn').style.display = 'none';
      $('startRecBtn').disabled = false;
      updateModeHint();
    }
  }

  $('startRecBtn').onclick = startRecording;
  $('stopRecBtn').onclick = () => {
    cancelFlag = true;
    if (media && !media.paused) media.pause();
    setStatus('⏹ Cancelando...');
  };

  console.log('🎥 BLOQUE 4 v3 cargado · video fondo + aspect ratios');
  console.log('   WebCodecs:', 'VideoEncoder' in window ? '✔' : '✗');
  updateModeHint();
})();
