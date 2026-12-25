// ================================================================
//  Editor por pestañas + ventanas "Exportar" y "Abrir"
// ================================================================
(function () {
  const $ = id => document.getElementById(id);
  const el = (tag, props, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const panel = $('editorPanel');
  const divider = text => [...panel.querySelectorAll('.section-divider')].find(d => d.textContent.includes(text));
  const fold = (title, ...kids) => el('details', { className: 'fold' }, el('summary', { textContent: title }), ...kids.filter(Boolean));

  // Referencias antes de mover nada
  const titleBox = $('metaBox').parentElement;
  const tools = $('editorList').previousElementSibling;
  const bgEditor = $('bgEditor'), imgSearch = $('imgSearch');
  const video = $('startRecBtn').parentElement.parentElement.parentElement;
  const oldDividers = [...panel.querySelectorAll(':scope > .section-divider')];

  // ----- Pestaña Estilo -----
  const s = window.subStyle;
  const style = el('div', { id: 'stylePane' });
  const presets = el('div', { className: 'chipRow' });
  const fields = el('div', { className: 'styleGrid' });
  function drawStyle() {
    const v = s.get();
    fields.textContent = '';
    const field = (label, node) => fields.append(el('label', { textContent: label }), node);
    [['he', 'Color hebreo'], ['pr', 'Color pronunciación'], ['es', 'Color español']].forEach(([k, label]) => {
      field(label, el('input', { type: 'color', value: v[k], oninput: e => s.set({ [k]: e.target.value }) }));
    });
    const select = (key, options) => {
      const n = el('select', { onchange: e => s.set({ [key]: e.target.value }) });
      options.forEach(o => n.append(el('option', { value: o, textContent: o })));
      n.value = v[key];
      return n;
    };
    field('Letra', select('font', s.fonts));
    field('Animación', select('anim', ['fundido', 'subir', 'zoom', 'ninguna']));
    field('Tamaño', el('input', { type: 'range', min: 70, max: 130, value: v.size, oninput: e => s.set({ size: +e.target.value }) }));
    field('Caja de fondo', el('input', { type: 'checkbox', checked: v.box, onchange: e => s.set({ box: e.target.checked }) }));
  }
  Object.entries(s.presets).forEach(([name, p]) => presets.append(el('button', { textContent: name, onclick: () => { s.set(p); drawStyle(); } })));
  drawStyle();
  style.append(presets, fields, $('visibilityOptions'));

  // ----- Pestañas -----
  const panes = {
    '🎵 Canción': [$('fileUpload'), titleBox, $('lrcBuilder')],
    '📝 Letra': [tools, $('editorList'), fold('🔤 Pronunciación', $('pronTools')), fold('📚 Mi diccionario', $('dictPanel'))],
    '🖼 Fondos': [bgEditor, fold('🔎 Buscar fondos libres', imgSearch)],
    '🎨 Estilo': [style]
  };
  // ----- Transcriptor (cuaderno de Colab del repositorio) -----
  const transcribe = () => window.open('https://colab.research.google.com/github/miguelkometa03-hue/ShirLyrics/blob/main/transcribir.ipynb', '_blank');
  const transcribeRow = el('div', { className: 'chipRow' }, el('button', { textContent: '🎙 Transcribir canción en hebreo', onclick: transcribe }));
  panes['🎵 Canción'].splice(2, 0, transcribeRow);

  const bar = el('div', { id: 'tabBar' });
  const body = el('div', { id: 'tabBody' });
  const actions = panel.querySelector('.editor-actions');
  Object.entries(panes).forEach(([name, kids], i) => {
    const pane = el('div', { className: 'pane' + (i ? '' : ' on') }, ...kids.filter(Boolean));
    const tab = el('button', { textContent: name, className: i ? '' : 'on' });
    tab.onclick = () => {
      bar.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === tab));
      body.querySelectorAll('.pane').forEach(p => p.classList.toggle('on', p === pane));
      panel.scrollTop = 0;
    };
    bar.append(tab);
    body.append(pane);
  });

  // ----- Ventanas de opciones -----
  function sheet(id, title, ...kids) {
    const box = el('div', { id, className: 'sheet' });
    const close = () => box.classList.remove('on');
    box.append(el('div', {}, el('h3', { textContent: title }), ...kids, el('button', { textContent: '✕ Cerrar', className: 'sheetClose', onclick: close })));
    document.body.appendChild(box);
    return { open: () => box.classList.add('on'), close };
  }
  $('exportBtn').textContent = '💾 Proyecto (JSON)';
  $('exportLrcBtn').textContent = '📄 Letra (LRC)';
  const exportSheet = sheet('exportSheet', '⬆ Exportar', video, el('div', { className: 'chipRow' }, $('exportBtn'), $('exportLrcBtn')));
  $('importBtn').textContent = '📂 Proyecto (JSON)';
  const openSheet = sheet('openSheet', '⬇ Abrir', el('div', { className: 'chipRow' },
    $('importBtn'),
    el('button', { textContent: '📄 Letra (.lrc)', onclick: () => { openSheet.close(); $('bFile').click(); } }),
    el('button', { textContent: '🎵 Canción o video', onclick: () => { openSheet.close(); $('mediaFile').click(); } })
  ));

  const top = el('div', { id: 'topActions' },
    el('button', { textContent: '⬇ Abrir', onclick: openSheet.open }),
    el('button', { textContent: '⬆ Exportar', onclick: exportSheet.open }));
  $('stickyPlayer').append(top, bar);
  panel.insertBefore(body, actions);
  oldDividers.forEach(d => d.remove());
  panel.append($('importFileInput')); // el selector de archivo debe seguir existiendo
  $('projectActions').remove();

  // ----- Título y artista desde el LRC o el nombre del archivo -----
  const setField = (id, value) => {
    const n = $(id);
    if (!value || !n) return;
    n.value = value.trim();
    n.dispatchEvent(new Event('input'));
  };
  window.applySongTags = text => {
    const tag = k => (String(text).match(new RegExp('^\\s*\\[' + k + ':([^\\]]*)\\]', 'im')) || [])[1];
    setField('mTitle', tag('ti'));
    setField('mArtist', tag('ar'));
  };
  $('mediaFile').addEventListener('change', e => {
    const f = e.target.files[0];
    if (!f) return;
    // "Artista - Título.mp3"; si el LRC trae etiquetas, estas mandan al cargarlo
    const parts = f.name.replace(/\.[^.]+$/, '').replace(/_/g, ' ').split(' - ');
    if (parts.length > 1) { setField('mArtist', parts[0]); setField('mTitle', parts.slice(1).join(' - ')); }
    else setField('mTitle', parts[0]);
  });
})();
