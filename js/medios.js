(() => {
  const $ = id => document.getElementById(id);
  const HEB = /[\u0590-\u05FF]/;

  // ============================================================
  //  CSS para nuevos elementos
  // ============================================================
  const css = document.createElement('style');
  css.textContent = `
  #bgEditor .bg-controls input[type=text]{background:rgba(0,0,0,.4);border:1px solid #444;color:#fff;padding:6px 8px;border-radius:4px;font-size:.85rem;flex:1;min-width:120px}
  #bgEditor .bg-controls select{background:rgba(0,0,0,.4);border:1px solid #444;color:#fff;padding:6px;border-radius:4px;font-size:.8rem}
  #bgEditor .bg-controls button:disabled{opacity:.5;cursor:wait}
  .editor-line textarea{font-family:inherit}
  .lineTranslateBtn{margin-top:6px;background:rgba(255,184,0,.15);color:#ffb800;border:0;border-radius:14px;padding:6px 12px;font-size:.8rem;cursor:pointer;transition:.2s}
  .lineTranslateBtn:hover{background:rgba(255,184,0,.3)}
  .lineTranslateBtn:disabled{opacity:.5;cursor:wait}`;
  document.head.appendChild(css);

  // ============================================================
  //  1. Helpers
  // ============================================================
  function testImage(url, timeoutMs = 12000) {
    return new Promise(resolve => {
      let done = false;
      const finish = (ok, finalUrl) => {
        if (!done) { done = true; resolve({ ok, url: finalUrl || url }); }
      };
      const img = new Image();
      img.onload = () => finish(true, url);
      img.onerror = () => {
        const proxied = 'https://images.weserv.nl/?url=' + encodeURIComponent(url.replace(/^https?:\/\//, ''));
        const img2 = new Image();
        img2.onload = () => finish(true, proxied);
        img2.onerror = () => finish(false);
        img2.src = proxied;
      };
      img.src = url;
      setTimeout(() => finish(false), timeoutMs);
    });
  }

  async function testImageDirect(url, timeoutMs = 45000) {
    return new Promise(resolve => {
      let done = false;
      const finish = (ok) => { if (!done) { done = true; resolve(ok); } };
      const img = new Image();
      img.onload = () => finish(true);
      img.onerror = () => finish(false);
      img.src = url;
      setTimeout(() => finish(false), timeoutMs);
    });
  }

  function relink() {
    const t = lyrics.filter(l => l.start != null).sort((a, b) => a.start - b.start);
    t.forEach((l, i) => {
      if (l.auto) l.duration = t[i + 1]
        ? +Math.min(Math.max(t[i + 1].start - l.start, 0.5), 15).toFixed(3)
        : 5;
    });
  }

  function loadVideoFromUrl(url) {
    if (slideshowInterval) clearInterval(slideshowInterval);
    bgVideo.style.display = 'block';
    slideshowEl.style.display = 'none';
    bgVideo.onerror = null;
    bgVideo.src = url;
    bgVideo.loop = true;
    bgVideo.muted = true;
    bgVideo.onerror = () => {
      alert('❌ No se pudo cargar el video.\n\nVerifica:\n• Que sea URL directa .mp4 / .webm\n• Que el archivo sea accesible públicamente');
      bgVideo.style.display = 'none';
      slideshowEl.style.display = 'block';
      if (imageUrls.length) rebuildSlides();
    };
    bgVideo.play().catch(() => {});
  }

  // ============================================================
  //  2. Reemplazar "+ URL" con validación + proxy + soporte video
  // ============================================================
  const oldAdd = $('addImageBtn');
  const newAdd = oldAdd.cloneNode(true);
  oldAdd.replaceWith(newAdd);
  newAdd.onclick = async () => {
    const url = prompt('URL de imagen o video:\n\n• Imagen: .jpg / .png / .webp / .gif\n• Video: .mp4 / .webm');
    if (!url || !url.trim()) return;
    const clean = url.trim();

    // Detección de video por extensión
    if (/\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(clean)) {
      loadVideoFromUrl(clean);
      return;
    }

    newAdd.textContent = '⏳';
    newAdd.disabled = true;
    const res = await testImage(clean);
    newAdd.textContent = '+ URL';
    newAdd.disabled = false;

    if (!res.ok) {
      alert('❌ No se pudo cargar la imagen.\n\nPosibles causas:\n• No es URL directa (ej: página de Pinterest)\n• El sitio bloquea hotlinking\n• CORS\n\nSugerencias:\n• Usa "🔎 Buscar fondos libres"\n• O "📁 Subir archivo" desde tu galería');
      return;
    }
    imageUrls.push(res.url);
    saveImages(); renderImageList(); rebuildSlides();
  };

  // ============================================================
  //  3. Controles de video (URL + archivo local)
  // ============================================================
  const bgControls = $('bgEditor').querySelector('.bg-controls');

  const videoRow = document.createElement('div');
  videoRow.className = 'bg-controls';
  videoRow.innerHTML = `
    <input type="text" id="videoUrlInput" placeholder="URL de video (mp4/webm)">
    <button id="loadVideoUrlBtn">🎬 Cargar video URL</button>
    <button id="videoFileBtn">📁 Video local</button>
    <button id="resetVideoBtn" class="danger">✖ Quitar video</button>
    <input type="file" id="videoFileInput" accept="video/*" style="display:none">`;
  bgControls.after(videoRow);

  $('loadVideoUrlBtn').onclick = () => {
    const url = $('videoUrlInput').value.trim();
    if (!url) return alert('Pega una URL de video');
    loadVideoFromUrl(url);
  };
  $('videoFileBtn').onclick = () => $('videoFileInput').click();
  $('videoFileInput').onchange = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    loadVideoFromUrl(URL.createObjectURL(f));
    e.target.value = '';
  };
  $('resetVideoBtn').onclick = () => {
    bgVideo.pause();
    bgVideo.removeAttribute('src');
    bgVideo.load();
    bgVideo.onerror = null;
    bgVideo.style.display = 'none';
    slideshowEl.style.display = 'block';
    if (imageUrls.length) rebuildSlides();
  };

  // ============================================================
  //  4. Generación de imágenes con IA (Pollinations.ai)
  // ============================================================
  const aiRow = document.createElement('div');
  aiRow.className = 'bg-controls';
  aiRow.innerHTML = `
    <input type="text" id="aiPromptInput" placeholder="Describe la imagen (ej: amanecer místico, luz dorada)">
    <select id="aiStyleSelect">
      <option value="">Sin estilo</option>
      <option value="cinematic lighting, dramatic composition">Cinemático</option>
      <option value="photographic, 8k, hyperrealistic, ultra detailed">Fotorrealista</option>
      <option value="anime style, vibrant colors, studio ghibli">Anime</option>
      <option value="watercolor painting, soft, delicate">Acuarela</option>
      <option value="oil painting, textured, classical">Óleo</option>
      <option value="minimalist, dark background, dramatic light">Minimalista oscuro</option>
      <option value="spiritual, light rays, heavenly, ethereal">Espiritual</option>
      <option value="neon cyberpunk, futuristic, cityscape">Cyberpunk</option>
      <option value="vintage film, warm tones, grainy">Vintage</option>
    </select>
    <button id="aiGenBtn">✨ Generar IA</button>`;
  videoRow.after(aiRow);

  $('aiGenBtn').onclick = async () => {
    let p = $('aiPromptInput').value.trim();
    if (!p) return alert('Describe la imagen que quieres generar');
    const style = $('aiStyleSelect').value;
    if (style) p += ', ' + style;

    $('aiGenBtn').textContent = '⏳ Generando…';
    $('aiGenBtn').disabled = true;

    try {
      const seed = Math.floor(Math.random() * 999999);
      const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(p)}?width=1080&height=1920&nologo=true&seed=${seed}`;
      const ok = await testImageDirect(url, 45000);
      if (!ok) throw new Error('La IA tardó demasiado o no respondió. Intenta de nuevo en unos segundos.');
      imageUrls.push(url);
      saveImages(); renderImageList(); rebuildSlides();
      $('aiPromptInput').value = '';
    } catch (e) {
      alert('❌ ' + e.message + '\n\nSugerencias:\n• Espera 15-20s entre generaciones\n• Prueba un prompt más corto\n• Si sigue fallando, usa "🔎 Buscar fondos libres"');
    } finally {
      $('aiGenBtn').textContent = '✨ Generar IA';
      $('aiGenBtn').disabled = false;
    }
  };

  // ============================================================
  //  5. Editor expandido: textareas + traducción con preview
  // ============================================================
  const T = s => {
    if (s == null) return '';
    const ms = Math.round(Math.max(0, s) * 1000);
    return String(Math.floor(ms / 60000)).padStart(2, '0') + ':' + ((ms % 60000) / 1000).toFixed(3).padStart(6, '0');
  };

  renderEditor = function () {
    editorList.textContent = '';
    lyrics.forEach((l, i) => {
      const row = document.createElement('div');
      row.className = 'editor-line';
      if (i === currentLineIndex) row.classList.add('active-line');
      if (l.start == null) row.classList.add('untimed');

      // ----- Barra superior de tiempos -----
      const top = document.createElement('div');
      top.className = 'eTop';
      const mkB = (txt, fn) => { const b = document.createElement('button'); b.textContent = txt; b.onclick = fn; return b; };
      const mkS = txt => { const s = document.createElement('span'); s.textContent = txt; return s; };

      const t = document.createElement('input');
      t.type = 'text'; t.className = 'eT'; t.placeholder = 'mm:ss.xxx';
      t.value = l.start == null ? '' : T(l.start);
      t.onchange = () => {
        const v = String(t.value).trim().replace(',', '.');
        const m = v.match(/^\[?(\d{1,3}):(\d{1,2}(?:\.\d+)?)\]?$/);
        const val = m ? +m[1] * 60 + parseFloat(m[2]) : (parseFloat(v) || NaN);
        if (isNaN(val)) { t.value = l.start == null ? '' : T(l.start); return; }
        l.start = +val.toFixed(3);
        l.auto = true;
        relink();
        prerenderLyrics(); saveToLocalStorage();
        t.value = T(l.start);
      };

      const d = document.createElement('input');
      d.type = 'number'; d.step = '0.1'; d.min = '0.1'; d.className = 'eD';
      d.value = l.duration ? +l.duration.toFixed(3) : '';
      d.onchange = () => {
        const v = parseFloat(d.value);
        if (v > 0) { l.duration = +v.toFixed(3); l.auto = false; saveToLocalStorage(); }
      };

      top.append(
        mkB('▶', () => { if (l.start != null) { if (media) media.currentTime = l.start; syncSubtitleToTime(l.start); } }),
        mkB('−', () => { if (l.start != null) { l.start = +Math.max(0, l.start - 0.1).toFixed(3); prerenderLyrics(); saveToLocalStorage(); renderEditor(); } }),
        t,
        mkB('+', () => { if (l.start != null) { l.start = +Math.max(0, l.start + 0.1).toFixed(3); prerenderLyrics(); saveToLocalStorage(); renderEditor(); } }),
        mkB('⏱', () => { l.start = +((media ? media.currentTime : currentTime)).toFixed(3); l.auto = true; relink(); prerenderLyrics(); saveToLocalStorage(); renderEditor(); }),
        mkS('dur'), d,
        mkB('✕', () => {
          if (!confirm('¿Borrar esta línea?')) return;
          lyrics.splice(lyrics.indexOf(l), 1);
          relink(); prerenderLyrics(); saveToLocalStorage(); renderEditor();
        })
      );
      row.appendChild(top);

      // ----- Textareas expandibles -----
      const mkTa = (ph, val, rtl, rows) => {
        const ta = document.createElement('textarea');
        ta.placeholder = ph; ta.value = val || ''; ta.rows = rows || 2;
        ta.style.cssText = 'width:100%;margin-top:6px;background:rgba(0,0,0,.4);border:1px solid #444;color:#fff;border-radius:4px;padding:6px 8px;font-size:.85rem;font-family:inherit;resize:vertical;min-height:38px;transition:border-color .3s';
        if (rtl) ta.dir = 'rtl';
        return ta;
      };

      const he  = mkTa('Original (hebreo)', l.hebrew, true, 2);
      const pr  = mkTa('Pronunciación', l.pron, false, 1);
      const es  = mkTa('Traducción (español)', l.spanish, false, 2);
      const sec = mkTa('Sección (interna)', l.section, false, 1);
      if (l.pronAuto) { pr.style.borderColor = '#ffb800'; pr.title = 'Automática: revísala'; }

      let saveTimer;
      const saveLater = () => {
        clearTimeout(saveTimer);
        saveTimer = setTimeout(() => {
          prerenderLyrics();
          saveToLocalStorage();
        }, 300);
      };
      he.oninput  = () => { l.hebrew  = he.value;  saveLater(); };
      pr.oninput  = () => { l.pron    = pr.value;  l.pronAuto = false; pr.style.borderColor = ''; saveLater(); };
      es.oninput  = () => { l.spanish = es.value;  saveLater(); };
      sec.oninput = () => { l.section = sec.value; saveLater(); };

      // ----- Botón "Traducir esta línea" con preview en el mismo textarea -----
      const trBtn = document.createElement('button');
      trBtn.className = 'lineTranslateBtn';
      trBtn.textContent = '🌐 Traducir esta línea';
      trBtn.onclick = async () => {
        if (!l.hebrew || !HEB.test(l.hebrew)) return alert('Esta línea no tiene hebreo para traducir');
        trBtn.disabled = true; trBtn.textContent = '⏳ Traduciendo…';
        try {
          const r = await fetch('https://api.mymemory.translated.net/get?langpair=he|es&q=' + encodeURIComponent(l.hebrew));
          const j = await r.json();
          if (String(j.responseStatus) !== '200') throw new Error(j.responseDetails || 'Error de traducción');
          l.spanish = j.responseData.translatedText;
          es.value = l.spanish;
          saveLater();
          trBtn.textContent = '✔ Revisa y edita el texto';
          es.style.borderColor = '#8f8';
          es.focus();
          setTimeout(() => {
            trBtn.textContent = '🌐 Traducir esta línea';
            trBtn.disabled = false;
            es.style.borderColor = '';
          }, 2200);
        } catch (e) {
          trBtn.textContent = '❌ Error, reintentar';
          setTimeout(() => {
            trBtn.textContent = '🌐 Traducir esta línea';
            trBtn.disabled = false;
          }, 2000);
        }
      };

      row.append(he, pr, es, sec, trBtn);
      editorList.appendChild(row);
    });
  };

  // Re-render para aplicar el nuevo diseño
  renderEditor();

  console.log('🎨 Bloque 3 cargado: IA imágenes · videos URL/local · URLs validadas · editor expandido');
})();

            
