    (() => {
      const $ = id => document.getElementById(id);
      const HEB = /[\u0590-\u05FF]/;

      const css = document.createElement('style');
      css.textContent = `
      #stickyPlayer{position:sticky;top:0;z-index:8;margin:0 0 14px;padding:8px 0 6px;background:#0f0a19;border-bottom:1px solid rgba(255,184,0,.25);box-shadow:0 8px 14px rgba(0,0,0,.5)}
      #stickyPlayer #mediaControls{margin:6px 0;padding:8px}
      #spTop{display:flex;align-items:center;gap:8px}
      #spFile{flex:1;min-width:0;color:#8f8;font-size:.75rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      #spClose{background:rgba(255,70,70,.2);color:#ff6b6b;border:0;border-radius:16px;padding:4px 12px;font-size:1rem;cursor:pointer}
      #spPrev{min-height:3.6em;text-align:center;font-size:.8rem;line-height:1.3}
      #spPrev div{display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden}
      #spHe{direction:rtl;color:#ffd700}#spPr{color:#cfe6ff;font-size:.72rem}#spEs{color:#fff8e7}
      #metaBox label{display:block;color:#aaa;font-size:.7rem;letter-spacing:1px;text-transform:uppercase;margin-bottom:8px}
      #metaBox input{width:100%;margin-top:3px;background:rgba(0,0,0,.4);border:1px solid #444;color:#fff;border-radius:4px;padding:8px;font-size:16px}
      #pronTools textarea{width:100%;min-height:80px;background:rgba(0,0,0,.4);border:1px solid #444;color:#fff;border-radius:6px;padding:8px;font-size:16px}
      #pronTools .bRow{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}
      #pronTools button{background:#ffb800;color:#1a0a2e;border:0;border-radius:30px;padding:8px 14px;font-weight:700;cursor:pointer}
      #pStatus{min-height:1.2em;color:#9a9;font-size:.8rem}`;
      document.head.appendChild(css);

      const MK = 'yeshbotov_meta_v1';
      let meta = { title: 'Lrc personalizado', artist: 'חיים וענאל', brand: 'Mijael Malaj' };
      try { Object.assign(meta, JSON.parse(localStorage.getItem(MK)) || {}); } catch (e) {}

      function saveMeta() {
        try { localStorage.setItem(MK, JSON.stringify(meta)); } catch (e) {}
        brandEl.textContent = meta.brand;
        document.title = '🎵 ' + [meta.title, meta.artist, meta.brand].filter(Boolean).join(' · ');
        editorPanel.querySelector('h2 span').textContent = '📝 Editor · ' + meta.title;
      }

      const saveDiv = [...document.querySelectorAll('.section-divider')].find(d => d.textContent.includes('Guardar proyecto'));
      const metaWrap = document.createElement('div');
      metaWrap.innerHTML = `
        <div class="section-divider">🏷️ Datos de la canción</div>
        <div id="metaBox">
          <label>Título<input id="mTitle" type="text"></label>
          <label>Artista<input id="mArtist" type="text"></label>
          <label>Marca en pantalla (esquina inferior)<input id="mBrand" type="text"></label>
        </div>`;
      saveDiv.before(metaWrap);
      [['mTitle', 'title'], ['mArtist', 'artist'], ['mBrand', 'brand']].forEach(([id, k]) => {
        $(id).value = meta[k];
        $(id).oninput = () => { meta[k] = $(id).value; saveMeta(); };
      });

      const T = s => {
        const ms = Math.round(Math.max(0, s) * 1000);
        return String(Math.floor(ms / 60000)).padStart(2, '0') + ':' + ((ms % 60000) / 1000).toFixed(3).padStart(6, '0');
      };
      const credits = () => { try { return JSON.parse(localStorage.getItem('yeshbotov_credits_v1')) || {}; } catch (e) { return {}; } };

      function askName(ext) {
        const def = (meta.title || 'cancion').replace(/[\\/:*?"<>|]+/g, '_') + '_' + new Date().toISOString().slice(0, 10);
        let n = prompt('Nombre del archivo (.' + ext + '):', def);
        if (n === null) return null;
        n = n.trim().replace(/[\\/:*?"<>|]+/g, '_').replace(new RegExp('\\.' + ext + '$', 'i'), '');
        return (n || def) + '.' + ext;
      }
      function saveFile(name, data, type) {
        return saveBlob(new Blob([data], { type: type + ';charset=utf-8' }), name);
      }

      const jb = $('exportBtn').cloneNode(true);
      $('exportBtn').replaceWith(jb);
      jb.onclick = async () => {
        const name = askName('json'); if (!name) return;
        saveFile(name, JSON.stringify({
          version: '2.2', timestamp: new Date().toISOString(),
          song: meta.title, artist: meta.artist, brand: meta.brand,
          lyrics, ...(await exportableScenes()), duration: slideDuration, credits: credits(),
          mediaName: localStorage.getItem(STORAGE_KEYS.MEDIA_NAME) || ''
        }, null, 2), 'application/json');
      };

      const lb = $('exportLrcBtn').cloneNode(true);
      $('exportLrcBtn').replaceWith(lb);
      lb.onclick = () => {
        const name = askName('lrc'); if (!name) return;
        const L = lyrics.filter(l => l.start != null).sort((a, b) => a.start - b.start);
        let out = '[ti:' + meta.title + ']\n[ar:' + meta.artist + ']\n\n';
        L.forEach(l => {
          const tag = '[' + T(l.start) + ']';
          if (l.pron) out += tag + [l.hebrew, l.spanish || '', l.pron].join(' | ') + '\n';
          else {
            if (l.hebrew) out += tag + l.hebrew + '\n';
            if (l.spanish) out += tag + l.spanish + '\n';
          }
        });
        saveFile(name, out, 'text/plain');
      };

      importFileInput.addEventListener('change', e => {
        const f = e.target.files[0];
        if (!f) return;
        f.text().then(t => {
          const d = JSON.parse(t);
          if (d.song) meta.title = d.song;
          if (d.artist) meta.artist = d.artist;
          if (d.brand) meta.brand = d.brand;
          if (d.sceneOpts) { Object.assign(sceneOpts, d.sceneOpts); saveOpts(); }
          if (d.images) loadImported();
          [['mTitle', 'title'], ['mArtist', 'artist'], ['mBrand', 'brand']].forEach(([id, k]) => { $(id).value = meta[k]; });
          saveMeta();
          if (d.credits) { try { localStorage.setItem('yeshbotov_credits_v1', JSON.stringify(Object.assign(credits(), d.credits))); } catch (e) {} }
        }).catch(() => {});
      });

      // Convierte a archivos locales las imágenes incrustadas en un proyecto importado
      async function loadImported() {
        for (let i = 0; i < imageUrls.length; i++) {
          const u = imageUrls[i];
          if (!u.startsWith('data:')) continue;
          const item = await addBlob(await (await fetch(u)).blob(), 'img');
          if (sceneOpts[u]) { sceneOpts[item] = sceneOpts[u]; delete sceneOpts[u]; }
          imageUrls[i] = item;
        }
        saveOpts(); commitScenes();
      }

      const sticky = document.createElement('div');
      sticky.id = 'stickyPlayer';
      sticky.innerHTML = `
        <div id="spTop"><div id="spFile"></div><button id="spClose">✕</button></div>
        <div id="spPrev"><div id="spHe"></div><div id="spPr"></div><div id="spEs"></div></div>`;
      editorPanel.querySelector('h2').after(sticky);
      sticky.insertBefore($('mediaControls'), $('spPrev'));
      [...document.querySelectorAll('.section-divider')].find(d => d.textContent.includes('Control de reproducción')).style.display = 'none';
      $('spClose').onclick = () => editorPanel.classList.remove('open');

      const syncFile = () => { $('spFile').textContent = mediaStatus.textContent; };
      new MutationObserver(syncFile).observe(mediaStatus, { childList: true, characterData: true, subtree: true });
      syncFile();

      function mini(i) {
        const l = lyrics[i];
        $('spHe').textContent = l ? (l.hebrew || '') : '';
        $('spPr').textContent = l ? (l.pron || '') : '';
        $('spEs').textContent = l ? (l.spanish || '') : '';
      }
      const _show = showLine, _hide = hideAllLines;
      showLine = function (i) { _show(i); mini(i); };
      hideAllLines = function () { _hide(); mini(-1); };

      const pron = document.createElement('div');
      pron.id = 'pronTools';
      pron.innerHTML = `
        <div class="section-divider">🔤 Pronunciación rápida</div>
        <div class="bRow">
          <button id="pRepeat">🔁 Rellenar repetidas</button>
          <button id="pDict">📚 Auto (diccionario)</button>
          <button id="pCopy">📋 Copiar para IA</button>
        </div>
        <textarea id="pPaste" placeholder="Pega aquí la pronunciación (una línea por verso, con o sin número)"></textarea>
        <div class="bRow"><button id="pApply">✅ Aplicar pronunciación</button></div>
        <div id="pStatus"></div>`;
      editorList.previousElementSibling.before(pron);
      const pStatus = t => { $('pStatus').textContent = t; };

      const DK = 'yeshbotov_pron_dict_v1';
      // se lee siempre de nuevo: el panel "Mi diccionario" también escribe aquí
      const readDict = () => { try { return JSON.parse(localStorage.getItem(DK)) || {}; } catch (e) { return {}; } };
      const hWords = s => (s || '').replace(/\u05BE/g, ' ').replace(/[\u0591-\u05C7]/g, '').split(/\s+/).map(w => w.replace(/[^\u05D0-\u05EA]/g, '')).filter(Boolean);
      const pWords = s => (s || '').split(/\s+/).map(w => w.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '')).filter(Boolean);

      function learn(l) {
        const h = hWords(l.hebrew), p = pWords(l.pron);
        if (!h.length || h.length !== p.length) return;
        const dict = readDict();
        h.forEach((w, i) => { dict[w] = p[i]; });
        try { localStorage.setItem(DK, JSON.stringify(dict)); } catch (e) {}
      }
      const refresh = () => { prerenderLyrics(); hideAllLines(); saveToLocalStorage(); renderEditor(); };

      $('pRepeat').onclick = () => {
        const key = l => hWords(l.hebrew).join(' ');
        const bank = {};
        lyrics.forEach(l => {
          const k = key(l); if (!k) return;
          bank[k] = bank[k] || {};
          ['pron', 'spanish'].forEach(f => { if (l[f] && !bank[k][f]) bank[k][f] = l[f]; });
        });
        let n = 0;
        lyrics.forEach(l => {
          const b = bank[key(l)]; if (!b) return;
          ['pron', 'spanish'].forEach(f => { if (!l[f] && b[f]) { l[f] = b[f]; n++; } });
        });
        refresh();
        pStatus(n ? 'Rellené ' + n + ' campos en líneas repetidas' : 'No hay repetidas por rellenar');
      };

      $('pDict').onclick = () => {
        let ok = 0, left = 0;
        const dict = readDict();
        lyrics.forEach(l => {
          if (l.pron || !HEB.test(l.hebrew || '')) return;
          const w = hWords(l.hebrew);
          if (w.length && w.every(x => dict[x])) { l.pron = w.map(x => dict[x]).join(' '); l.pronAuto = true; ok++; }
          else left++;
        });
        refresh();
        pStatus(ok + ' líneas rellenadas (en naranja, revísalas). ' + left + ' con palabras nuevas. Palabras aprendidas: ' + Object.keys(dict).length);
      };

      async function copyText(t) {
        try { await navigator.clipboard.writeText(t); return true; } catch (e) {}
        const a = document.createElement('textarea');
        a.value = t; a.style.cssText = 'position:fixed;left:0;top:0;opacity:0';
        editorPanel.appendChild(a); a.select();
        let ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
        a.remove(); return ok;
      }

      $('pCopy').onclick = async () => {
        const lines = lyrics.filter(l => HEB.test(l.hebrew || ''));
        if (!lines.length) return pStatus('No hay líneas en hebreo');
        const txt = 'Escribe la pronunciación de estas ' + lines.length + ' líneas de hebreo moderno para un hispanohablante, tal como se cantan: eligiendo la lectura correcta de cada palabra según el sentido de la frase (p. ej. אם, שר, מדבר), con ortografía española (j = ח/כ, sh = ש, ts = צ, v = ב/ו), con tilde en la sílaba tónica y sin explicaciones. Devuelve exactamente ' + lines.length + ' líneas numeradas, una por cada línea.\n\n'
          + lines.map((l, i) => (i + 1) + '. ' + l.hebrew.replace(/\s+,/g, ',')).join('\n');
        pStatus((await copyText(txt)) ? '✔ Copiado (' + lines.length + ' líneas). Pégalo en el chat, copia la respuesta y pégala abajo.' : '⚠ No pude copiar al portapapeles');
      };

      $('pApply').onclick = () => {
        const targets = lyrics.filter(l => HEB.test(l.hebrew || ''));
        const got = $('pPaste').value.split('\n').map(s => s.replace(/^\s*\d+\s*[.):\-–]\s*/, '').trim()).filter(Boolean);
        if (got.length !== targets.length) return pStatus('Esperaba ' + targets.length + ' líneas y recibí ' + got.length + '. Debe haber una por verso.');
        targets.forEach((l, i) => { l.pron = got[i]; l.pronAuto = false; learn(l); });
        $('pPaste').value = '';
        refresh();
        pStatus('✔ Pronunciación aplicada a ' + targets.length + ' líneas');
      };

      editorList.addEventListener('change', e => {
        const t = e.target;
        if (t.placeholder !== 'Pronunciación') return;
        const l = lyrics[[...editorList.children].indexOf(t.closest('.editor-line'))];
        if (!l) return;
        l.pronAuto = false; t.style.borderColor = '';
        learn(l); saveToLocalStorage();
      });

      const _re = renderEditor;
      renderEditor = function () {
        _re();
        [...editorList.children].forEach((row, i) => {
          const inp = row.querySelector('input[placeholder="Pronunciación"]');
          if (inp && lyrics[i] && lyrics[i].pronAuto) { inp.style.borderColor = '#ffb800'; inp.title = 'Automática: revísala'; }
        });
      };

      saveMeta(); mini(-1); renderEditor();
    })();
    
