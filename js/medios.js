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

    if (/\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(clean)) {
      imageUrls.push('video:' + clean); commitScenes();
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
  $('bgEditor').querySelector('.bg-controls').after(aiRow);

  // Sin clave, el servicio admite una imagen cada 45 s
  function cooldown(seconds) {
    const b = $('aiGenBtn');
    b.disabled = true;
    let left = seconds;
    const step = () => {
      if (left <= 0) { b.disabled = false; b.textContent = '✨ Generar IA'; return; }
      b.textContent = '⏳ Espera ' + left-- + ' s';
      setTimeout(step, 1000);
    };
    step();
  }

  $('aiGenBtn').onclick = async () => {
    let p = $('aiPromptInput').value.trim();
    if (!p) return alert('Describe la imagen que quieres generar');
    const style = $('aiStyleSelect').value;
    if (style) p += ', ' + style;
    $('aiGenBtn').textContent = '⏳ Generando…';
    $('aiGenBtn').disabled = true;

    const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(p)}?width=768&height=1365&seed=${Math.floor(Math.random() * 999999)}`;
    let wait = 45;
    try {
      let item = url;
      const abort = new AbortController();
      const timer = setTimeout(() => abort.abort(), 90000);
      try {
        const r = await fetch(url, { signal: abort.signal });
        if (r.status === 402 || r.status === 429) {
          wait = parseInt(r.headers.get('Retry-After')) || 45;
          throw new Error('El servicio gratuito está ocupado. Espera e inténtalo de nuevo.');
        }
        if (!r.ok) throw new Error('El servicio de imágenes respondió con error ' + r.status);
        const blob = await r.blob();
        if (!blob.type.startsWith('image/')) throw new Error('La respuesta no fue una imagen');
        item = await addBlob(blob, 'img'); // queda guardada: no se pierde ni se regenera
      } catch (e) {
        if (!(e instanceof TypeError)) throw e;
        if (!await testImageDirect(url)) throw new Error('No hubo respuesta. Revisa tu conexión.');
      } finally { clearTimeout(timer); }
      imageUrls.push(item); commitScenes();
      $('aiPromptInput').value = '';
    } catch (e) {
      alert('❌ ' + (e.name === 'AbortError' ? 'La IA tardó demasiado.' : e.message));
    } finally {
      cooldown(wait);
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
        mkB('➕', () => addLineAfter(lyrics.indexOf(l))),
        mkB('✕', () => {
          if (!confirm('¿Borrar esta línea?')) return;
          pushUndo();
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

      const chips = document.createElement('div');
      chips.className = 'variants';
      const drawChips = () => {
        chips.textContent = '';
        const words = (l.hebrew || '').replace(/[\u0591-\u05C7]/g, '').split(/\s+/).map(w => w.replace(/[^\u05D0-\u05EA]/g, '')).filter(Boolean);
        const said = (l.pron || '').split(/\s+/).filter(Boolean);
        if (words.length !== said.length) return;
        words.forEach((w, k) => {
          const opts = (window.SHIRLYRICS_VARIANTS || {})[w];
          if (!opts) return;
          const b = document.createElement('button');
          b.textContent = '🔀 ' + w + ' · ' + said[k];
          b.title = 'Opciones: ' + opts.join(', ');
          b.onclick = () => {
            said[k] = opts[(opts.indexOf(said[k]) + 1) % opts.length];
            l.pron = pr.value = said.join(' ');
            l.pronAuto = false; pr.style.borderColor = '';
            drawChips(); saveLater();
          };
          chips.appendChild(b);
        });
      };
      drawChips();
      pr.addEventListener('input', drawChips);
      row.append(he, pr, chips, es, sec, trBtn);
      editorList.appendChild(row);
    });
  };

  // ----- Deshacer, insertar y desplazar -----
  const undo = [];
  window.pushUndo = () => { undo.push(JSON.stringify(lyrics)); if (undo.length > 30) undo.shift(); };
  const redraw = () => { prerenderLyrics(); hideAllLines(); saveToLocalStorage(); renderEditor(); };
  function addLineAfter(i) {
    pushUndo();
    const prev = lyrics[i];
    const start = prev && prev.start != null ? +(prev.start + (prev.duration || 2)).toFixed(3) : null;
    lyrics.splice(i + 1, 0, { start, duration: 2, hebrew: '', spanish: '', pron: '', section: prev ? prev.section : '' });
    redraw();
  }
  const shiftAll = d => {
    pushUndo();
    lyrics.forEach(l => { if (l.start != null) l.start = +Math.max(0, l.start + d).toFixed(3); });
    redraw();
  };
  const tools = document.createElement('div');
  tools.className = 'eTop';
  [['↶ Deshacer', () => { if (undo.length) { lyrics = JSON.parse(undo.pop()); redraw(); } }],
   ['⏪ Todo −0.5 s', () => shiftAll(-0.5)],
   ['⏩ Todo +0.5 s', () => shiftAll(0.5)],
   ['➕ Línea', () => addLineAfter(lyrics.length - 1)]].forEach(([txt, fn]) => {
    const b = document.createElement('button'); b.textContent = txt; b.onclick = fn; tools.appendChild(b);
  });
  editorList.before(tools);

  // Re-render para aplicar el nuevo diseño
  renderEditor();

  console.log('🎨 Bloque 3 cargado: IA imágenes · videos URL/local · URLs validadas · editor expandido');
})();

            
