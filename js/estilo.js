// ================================================================
//  Estilo de subtítulos: vale para la vista previa y para el video
// ================================================================
(function () {
  const KEY = 'shirlyrics_estilo_v1';
  const FONTS = {
    moderna: "'Segoe UI', Roboto, Arial, sans-serif",
    clasica: "Georgia, 'Noto Serif Hebrew', serif",
    condensada: "'Roboto Condensed', sans-serif-condensed, 'Arial Narrow', sans-serif",
    escrita: "'Dancing Script', cursive",
    maquina: "'Courier New', monospace"
  };
  const PRESETS = {
    '✨ Dorado': { he: '#ffd700', pr: '#cfe6ff', es: '#fff8e7', font: 'moderna', box: false },
    '💜 Neón': { he: '#ff4fd8', pr: '#7df9ff', es: '#ffffff', font: 'condensada', box: false },
    '⚪ Limpio': { he: '#ffffff', pr: '#d8d8d8', es: '#ffffff', font: 'moderna', box: false },
    '📜 Clásico': { he: '#f3d9a4', pr: '#e8e0cf', es: '#fffaf0', font: 'clasica', box: false },
    '⬛ Con caja': { he: '#ffe066', pr: '#ffffff', es: '#ffffff', font: 'moderna', box: true }
  };
  const DEF = { ...PRESETS['✨ Dorado'], size: 100, anim: 'fundido' };
  let st = { ...DEF };
  try { Object.assign(st, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
  const css = document.createElement('style');
  document.head.appendChild(css);

  function apply() {
    const hidden = { fundido: 'none', subir: 'translateY(30px)', zoom: 'scale(.75)', ninguna: 'none' }[st.anim];
    const k = st.size / 100;
    css.textContent = `
      #hebrew-line, #spanish-line { zoom: ${k}; }
      .sub-line[data-type] { font-family: ${FONTS[st.font] || FONTS.moderna}; transform: ${hidden}; transition: ${st.anim === 'ninguna' ? 'none' : 'opacity .3s ease, transform .3s ease'}; }
      .sub-line[data-type].active { transform: none; }
      .sub-line[data-type="he"] { color: ${st.he}; }
      .sub-line[data-type="he"] .pron { color: ${st.pr}; }
      .sub-line[data-type="es"] { color: ${st.es}; }
      ${st.box ? '.sub-line[data-type].active { background: rgba(0,0,0,.55); border-radius: 14px; padding: .25rem .8rem; }' : ''}`;
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
  }

  window.subStyle = {
    get: () => ({ ...st }),
    set: patch => { Object.assign(st, patch); apply(); },
    font: () => FONTS[st.font] || FONTS.moderna,
    presets: PRESETS,
    fonts: Object.keys(FONTS)
  };
  apply();
})();
