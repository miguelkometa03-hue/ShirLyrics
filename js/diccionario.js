(() => {
  const $ = id => document.getElementById(id);

  const RAW = window.SHIRLYRICS_RAW || '';

  // ============================================================
  //  2. Prefijos y sufijos (con los ajustes de la sección N)
  // ============================================================
  const PREFIXES = {
    'כש': 'kshe',
    'ו': 've',
    'ה': 'ha',
    'ל': 'le',
    'ב': 'be',
    'מ': 'me',
    'כ': 'ke',
    'ש': 'she'
  };

  const SUFFIXES = {
    'תי': 'ti',
    'תם': 'tem',
    'כם': 'jem',
    'כן': 'jen',
    'הם': 'hem',
    'הן': 'hen',
    'ים': 'im',
    'ות': 'ot',
    'נו': 'nu',
    'יך': 'eja',
    'י': 'i',
    'ך': 'ja',
    'ו': 'o',
    'ה': 'a',
    'ת': 't'
  };

  // ============================================================
  //  3. Parseo base (solo almacena las formas explícitas)
  // ============================================================
  function parseBase() {
    const base = {};
    for (const line of RAW.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const parts = trimmed.split('|');
      if (parts.length < 2) continue;
      const w = parts[0].trim(), p = parts[1].trim();
      if (w && p && !base[w]) base[w] = p;
    }
    return base;
  }

  // ============================================================
  //  4. expandWord() — descomposición dinámica
  // ============================================================
  const PRE_KEYS = Object.keys(PREFIXES).sort((a, b) => b.length - a.length);
  const SUF_KEYS = Object.keys(SUFFIXES).sort((a, b) => b.length - a.length);

  function expandWord(word, dict) {
    if (dict[word]) return dict[word];

    for (const pre of PRE_KEYS) {
      if (!word.startsWith(pre) || word.length <= pre.length) continue;
      const rest = word.slice(pre.length);
      if (dict[rest]) return PREFIXES[pre] + dict[rest];
      for (const suf of SUF_KEYS) {
        if (rest.endsWith(suf) && rest.length > suf.length) {
          const stem = rest.slice(0, -suf.length);
          if (dict[stem]) return PREFIXES[pre] + dict[stem] + SUFFIXES[suf];
        }
      }
    }

    for (const suf of SUF_KEYS) {
      if (word.endsWith(suf) && word.length > suf.length) {
        const stem = word.slice(0, -suf.length);
        if (dict[stem]) return dict[stem] + SUFFIXES[suf];
      }
    }
    return null;
  }

  // ============================================================
  //  5. Helpers
  // ============================================================
  const hWords = s => (s || '')
    .replace(/[\u0591-\u05C7]/g, '')
    .split(/\s+/)
    .map(w => w.replace(/[^\u05D0-\u05EA]/g, ''))
    .filter(Boolean);

  // Maestro + lo aprendido a mano (lo aprendido tiene prioridad)
  const BASE = parseBase();
  const VARIANTS = window.SHIRLYRICS_VARIANTS = {};
  for (const line of RAW.split('\n')) {
    const [w, ...p] = line.trim().split('|');
    if (w && p.length > 1) VARIANTS[w] = p;
  }
  renderEditor();
  function getDict() {
    let learned = {};
    try { learned = JSON.parse(localStorage.getItem('yeshbotov_pron_dict_v1')) || {}; } catch (e) {}
    return { ...BASE, ...learned };
  }

  // ============================================================
  //  6. UI: añadir botones a #pronTools
  // ============================================================
  const pronTools = $('pronTools');
  if (!pronTools) { console.error('No se encontró #pronTools'); return; }

  const topRow = pronTools.querySelector('.bRow');
  if (!topRow) { console.error('No se encontró .bRow en #pronTools'); return; }

  const btnCoverage = document.createElement('button');
  btnCoverage.id = 'pCoverage';
  btnCoverage.textContent = '📊 Cobertura';
  btnCoverage.onclick = () => {
    const dict = getDict();

    let total = 0, exact = 0, byExpand = 0, missing = 0;
    const missingSet = new Set();

    lyrics.forEach(l => {
      if (!l.hebrew) return;
      hWords(l.hebrew).forEach(w => {
        total++;
        if (dict[w]) { exact++; return; }
        if (expandWord(w, dict)) { byExpand++; return; }
        missing++;
        missingSet.add(w);
      });
    });

    const pct = total ? Math.round((exact + byExpand) / total * 100) : 0;
    let msg = `📊 Cobertura del diccionario v2:\n\n`;
    msg += `Total palabras:  ${total}\n`;
    msg += `Exactas:         ${exact}\n`;
    msg += `Por expansión:   ${byExpand}\n`;
    msg += `Sin cubrir:      ${missing}\n`;
    msg += `Cobertura:       ${pct}%\n\n`;
    if (missingSet.size) {
      const list = [...missingSet].slice(0, 20);
      msg += `Faltantes (${missingSet.size}):\n${list.join(', ')}`;
      if (missingSet.size > 20) msg += `\n… y ${missingSet.size - 20} más`;
    }
    alert(msg);
    $('pStatus').textContent = `📊 ${pct}% (${exact} exactas + ${byExpand} expandidas)`;
  };
  topRow.appendChild(btnCoverage);

  // ============================================================
  //  7. Reemplazar 📚 con versión que usa expansión
  // ============================================================
  const oldPDict = $('pDict');
  if (oldPDict) {
    const newPDict = oldPDict.cloneNode(true);
    oldPDict.replaceWith(newPDict);

    newPDict.onclick = () => {
      const dict = getDict();

      let ok = 0, byExpand = 0, left = 0;
      const missing = new Set();

      lyrics.forEach(l => {
        if (l.pron || !l.hebrew || !/[\u0590-\u05FF]/.test(l.hebrew)) return;
        const words = hWords(l.hebrew);
        if (!words.length) return;

        const resolved = words.map(w => dict[w] || expandWord(w, dict));
        if (resolved.every(r => r)) {
          l.pron = resolved.join(' ');
          l.pronAuto = true;
          if (words.every(w => dict[w])) ok++; else byExpand++;
        } else {
          left++;
          words.forEach(w => { if (!dict[w] && !expandWord(w, dict)) missing.add(w); });
        }
      });

      if (typeof prerenderLyrics === 'function') prerenderLyrics();
      if (typeof hideAllLines === 'function') hideAllLines();
      if (typeof saveToLocalStorage === 'function') saveToLocalStorage();
      if (typeof renderEditor === 'function') renderEditor();

      $('pStatus').textContent =
        `✔ ${ok} exactas + ${byExpand} expandidas · ${left} sin resolver` +
        (missing.size ? ` · ${missing.size} palabras nuevas` : '');
    };
  }

  console.log('📖 BLOQUE 5 v2 cargado · Diccionario maestro expandido (A-N)');
})();
