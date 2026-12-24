    (() => {
      const $ = id => document.getElementById(id);
      const CK = 'yeshbotov_credits_v1', KK = 'yeshbotov_pexels_key_v1', SK = 'yeshbotov_imgsrc_v1';
      const PRESETS = ['cielo estrellado', 'amanecer', 'bosque con niebla', 'océano', 'montañas', 'atardecer', 'lluvia en la ventana', 'desierto', 'ciudad de noche', 'campo de trigo'];
      const STOP = new Set('que los las del por con una uno unos unas para como pero más sus sin sobre entre cuando todos todo toda todas este esta esto estos estas estar están hay muy fue son era eres soy ahora aún ya mis tus nos nuestro bien así también donde cada ese esa eso ellos ellas algo nada siempre nunca otra otro otros vez veces desde hasta porque pues vuelvo quiero cuánto tiempo'.split(' '));
      const creds = () => { try { return JSON.parse(localStorage.getItem(CK)) || {}; } catch (e) { return {}; } };

      const css = document.createElement('style');
      css.textContent = `
      #imgSearch input[type=text],#imgSearch input[type=number],#imgSearch select{background:rgba(0,0,0,.4);border:1px solid #444;color:#fff;border-radius:6px;padding:8px;font-size:16px}
      #imgSearch .bRow{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:8px 0;color:#ccc;font-size:.85rem}
      #imgSearch button{background:#ffb800;color:#1a0a2e;border:0;border-radius:30px;padding:8px 14px;font-weight:700;cursor:pointer}
      #isQuery{flex:1;min-width:0}#isKey{width:100%}#isCount{width:64px}
      #isChips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}
      #isChips button{background:rgba(255,255,255,.08);color:#ddd;font-weight:500;padding:5px 10px;font-size:.8rem}
      #isChips button.lyr{background:rgba(255,184,0,.15);color:#ffb800}
      #isGrid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;max-height:340px;overflow-y:auto;margin:8px 0}
      .isItem{aspect-ratio:9/16;border:2px solid transparent;border-radius:6px;overflow:hidden;cursor:pointer;background:#222}
      .isItem img{width:100%;height:100%;object-fit:cover;display:block}
      .isItem.sel{border-color:#ffb800;box-shadow:0 0 0 2px rgba(255,184,0,.4)}
      #isStatus{min-height:1.2em;color:#9a9;font-size:.8rem}
      #imgSearch .note{color:#777;font-size:.72rem;margin-top:8px}`;
      document.head.appendChild(css);

      const box = document.createElement('div');
      box.id = 'imgSearch';
      box.innerHTML = `
        <div class="section-divider">🔎 Buscar fondos libres (9:16)</div>
        <div class="bRow"><select id="isSource">
          <option value="commons">Wikimedia Commons (sin clave)</option>
          <option value="pexels">Pexels (clave gratuita)</option></select></div>
        <div id="isKeyRow" class="bRow" style="display:none"><input type="text" id="isKey" placeholder="Clave API de Pexels (pexels.com/api)" autocomplete="off"></div>
        <div class="bRow"><input type="text" id="isQuery" placeholder="Temas separados por coma: montañas, mar, bosque"><button id="isGo">🔍</button></div>
        <div class="bRow"><label><input type="checkbox" id="isEn" checked> traducir a inglés</label>
          <button id="isSuggest">💡 Ideas de la letra</button></div>
        <div id="isChips"></div>
        <div class="bRow"><button id="isAuto">🪄 Auto-fondos</button><input type="number" id="isCount" value="8" min="1" max="30"> imágenes
          <label><input type="checkbox" id="isReplace" checked> reemplazar actuales</label></div>
        <div id="isStatus"></div>
        <div id="isGrid"></div>
        <div class="bRow"><button id="isAdd">➕ Añadir elegidas</button><button id="isMore">Más resultados</button></div>
        <div class="bRow"><button id="isFit">⏱ Repartir en la canción</button><button id="isCredits">📋 Copiar créditos</button></div>
        <div class="note">Resultados verticales y libres. Pexels pide enlazar su sitio: <a href="https://www.pexels.com" target="_blank" style="color:#ffb800">Photos provided by Pexels</a>. Las licencias CC de Wikimedia piden mencionar al autor: usa "Copiar créditos" para la descripción del video.</div>`;
      $('bgEditor').after(box);

      const status = t => { $('isStatus').textContent = t; };
      let results = [], selected = new Set(), page = 1;

      $('isSource').value = localStorage.getItem(SK) || 'commons';
      $('isKey').value = localStorage.getItem(KK) || '';
      const showKey = () => { $('isKeyRow').style.display = $('isSource').value === 'pexels' ? 'flex' : 'none'; };
      $('isSource').onchange = () => { localStorage.setItem(SK, $('isSource').value); showKey(); };
      $('isKey').oninput = () => localStorage.setItem(KK, $('isKey').value.trim());
      showKey();

      async function toEn(q) {
        if (!$('isEn').checked) return q;
        try {
          const r = await fetch('https://api.mymemory.translated.net/get?langpair=es|en&q=' + encodeURIComponent(q));
          const j = await r.json();
          if (String(j.responseStatus) === '200') return j.responseData.translatedText;
        } catch (e) {}
        return q;
      }

      async function searchPexels(q, pg) {
        const key = $('isKey').value.trim();
        if (!key) throw new Error('Pega tu clave gratuita de Pexels (pexels.com/api)');
        const r = await fetch('https://api.pexels.com/v1/search?query=' + encodeURIComponent(q) + '&orientation=portrait&per_page=24&page=' + pg, { headers: { Authorization: key } });
        if (r.status === 401) throw new Error('Clave de Pexels no válida');
        if (r.status === 429) throw new Error('Límite de Pexels alcanzado (200 por hora)');
        if (!r.ok) throw new Error('Pexels respondió ' + r.status);
        const j = await r.json();
        return (j.photos || []).map(p => ({
          id: 'px' + p.id,
          thumb: p.src.medium,
          url: p.src.original + '?auto=compress&cs=tinysrgb&fit=crop&w=1080&h=1920',
          credit: (p.photographer || 'Autor') + ' · Pexels · ' + p.url
        }));
      }

      async function searchCommons(q, pg) {
        const u = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=50&gsroffset=' + ((pg - 1) * 50)
          + '&gsrsearch=' + encodeURIComponent(q + ' filetype:bitmap')
          + '&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=960&iiextmetadatafilter=Artist|LicenseShortName';
        const r = await fetch(u);
        if (!r.ok) throw new Error('Wikimedia respondió ' + r.status);
        const j = await r.json();
        const plain = h => new DOMParser().parseFromString(h || '', 'text/html').body.textContent.trim();
        return Object.values((j.query && j.query.pages) || {})
          .sort((a, b) => a.index - b.index)
          .map(p => ({ p, ii: p.imageinfo && p.imageinfo[0] }))
          .filter(x => x.ii && /jpeg|png/.test(x.ii.mime) && x.ii.height >= x.ii.width * 1.3 && x.ii.height >= 1400)
          .map(({ p, ii }) => {
            const m = ii.extmetadata || {};
            return {
              id: 'wc' + p.pageid, thumb: ii.thumburl, url: ii.thumburl,
              credit: (plain(m.Artist && m.Artist.value) || 'Autor desconocido') + ' · ' + ((m.LicenseShortName && m.LicenseShortName.value) || 'licencia libre') + ' · ' + ii.descriptionurl
            };
          });
      }

      const run = (q, pg) => $('isSource').value === 'pexels' ? searchPexels(q, pg) : searchCommons(q, pg);
      const errMsg = e => '⚠ ' + (e.name === 'TypeError' ? 'No se pudo conectar (sin internet o bloqueado por el navegador). Prueba la otra fuente.' : e.message);
      const termsOf = () => $('isQuery').value.split(',').map(s => s.trim()).filter(Boolean);

      function renderGrid() {
        const g = $('isGrid');
        g.textContent = '';
        results.forEach(it => {
          const d = document.createElement('div');
          d.className = 'isItem' + (selected.has(it.id) ? ' sel' : '');
          const im = document.createElement('img');
          im.src = it.thumb; im.loading = 'lazy'; im.alt = '';
          d.append(im);
          d.onclick = () => { if (selected.has(it.id)) selected.delete(it.id); else selected.add(it.id); d.classList.toggle('sel'); };
          g.append(d);
        });
      }

      async function doSearch(more) {
        const t = termsOf();
        if (!t.length) return status('Escribe un tema o toca una idea');
        if (more) page++; else { page = 1; results = []; selected.clear(); }
        status('Buscando…');
        try {
          const items = await run(await toEn(t[0]), page);
          const seen = new Set(results.map(x => x.id));
          items.forEach(it => { if (!seen.has(it.id)) results.push(it); });
          renderGrid();
          status(results.length ? results.length + ' resultados. Toca para elegir.' : 'Sin resultados verticales. Prueba otra palabra o "Más resultados".');
        } catch (e) { status(errMsg(e)); }
      }
      $('isGo').onclick = () => doSearch(false);
      $('isMore').onclick = () => doSearch(true);
      $('isQuery').addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(false); });

      function add(items) {
        const c = creds(); let n = 0;
        items.forEach(it => {
          if (imageUrls.includes(it.url)) return;
          imageUrls.push(it.url); c[it.url] = it.credit; n++;
        });
        try { localStorage.setItem(CK, JSON.stringify(c)); } catch (e) {}
        saveImages(); renderImageList(); rebuildSlides();
        return n;
      }

      function fit() {
        const d = media && isFinite(media.duration) ? media.duration : 0;
        if (!d) return 'Carga la canción para repartir la duración';
        if (!imageUrls.length) return 'No hay imágenes';
        imageUrls.forEach(u => { if (sceneOpts[u]) delete sceneOpts[u].d; }); saveOpts();
        const v = Math.max(3, Math.round(d / imageUrls.length));
        slideDuration = v; bgDurationInput.value = v;
        localStorage.setItem(STORAGE_KEYS.DURATION, String(v));
        renderImageList();
        return imageUrls.length + ' imágenes × ' + v + ' s por imagen';
      }

      $('isAdd').onclick = () => {
        const items = results.filter(x => selected.has(x.id));
        if (!items.length) return status('Toca primero las imágenes que quieras');
        const n = add(items);
        selected.clear(); renderGrid();
        status('✔ Añadidas ' + n + '. ' + fit());
      };
      $('isFit').onclick = () => status(fit());

      $('isCredits').onclick = async () => {
        const c = creds();
        const txt = [...new Set(imageUrls.map(u => c[u]).filter(Boolean))].join('\n');
        if (!txt) return status('No hay créditos guardados para las imágenes actuales');
        try { await navigator.clipboard.writeText(txt); status('✔ Créditos copiados'); }
        catch (e) { prompt('Copia los créditos:', txt); }
      };

      $('isAuto').onclick = async () => {
        const want = Math.max(1, Math.min(30, +$('isCount').value || 8));
        let terms = termsOf();
        if (!terms.length) terms = PRESETS.slice(0, 4);
        const pools = [];
        try {
          for (let i = 0; i < terms.length; i++) {
            status('Buscando "' + terms[i] + '" (' + (i + 1) + '/' + terms.length + ')…');
            pools.push(await run(await toEn(terms[i]), 1));
            await new Promise(r => setTimeout(r, 400));
          }
        } catch (e) { return status(errMsg(e)); }
        const base = $('isReplace').checked ? [] : imageUrls;
        const seen = new Set(base), picked = [];
        for (let k = 0; picked.length < want; k++) {
          let any = false;
          for (const pool of pools) {
            const it = pool[k];
            if (!it) continue;
            any = true;
            if (!seen.has(it.url) && picked.length < want) { seen.add(it.url); picked.push(it); }
          }
          if (!any) break;
        }
        if (!picked.length) return status('No encontré imágenes nuevas. Cambia los temas.');
        if ($('isReplace').checked) imageUrls = [];
        add(picked);
        status('✔ ' + picked.length + ' fondos añadidos. ' + fit());
      };

      function suggest() {
        const f = {};
        lyrics.forEach(l => ((l.spanish || '').toLowerCase().match(/[a-záéíóúñü]{5,}/g) || []).forEach(w => { if (!STOP.has(w)) f[w] = (f[w] || 0) + 1; }));
        return Object.keys(f).sort((a, b) => f[b] - f[a]).slice(0, 10);
      }
      function renderChips() {
        const c = $('isChips');
        c.textContent = '';
        const mk = (label, cls) => {
          const b = document.createElement('button');
          b.textContent = label; b.className = cls;
          b.onclick = () => {
            const t = termsOf(), i = t.indexOf(label);
            if (i >= 0) t.splice(i, 1); else t.push(label);
            $('isQuery').value = t.join(', ');
          };
          c.append(b);
        };
        suggest().forEach(w => mk(w, 'lyr'));
        PRESETS.forEach(w => mk(w, ''));
      }
      $('isSuggest').onclick = renderChips;
      renderChips();
    })();
    
