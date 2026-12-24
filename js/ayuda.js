// ================================================================
//  Botones visibles + guía de uso
//  Mientras suena la canción los botones se ocultan solos (pantalla
//  limpia para grabar); al tocar la pantalla o pausar, reaparecen.
// ================================================================
(function () {
  const help = document.createElement('button');
  help.id = 'helpBtn';
  help.textContent = '?';
  help.setAttribute('aria-label', 'Ayuda');
  document.body.appendChild(help);

  const guide = document.createElement('div');
  guide.id = 'guide';
  guide.innerHTML = `
    <div>
      <img src="./icon-192.png" alt="">
      <h2>Bienvenido a ShirLyrics</h2>
      <p>Crea videos con letra en hebreo, pronunciación y español.</p>
      <ul>
        <li><b>✏️ Editor</b>: carga tu canción, la letra y los fondos.</li>
        <li><b>▶ Reproducir</b> y <b>↺ Reiniciar</b> la canción.</li>
        <li>En el editor, <b>Exportar video</b> crea el archivo final.</li>
        <li>Al reproducir, los botones se esconden. Toca la pantalla para verlos.</li>
      </ul>
      <button id="guideEdit">✏️ Abrir el editor</button>
      <button id="guideClose">Entendido</button>
    </div>`;
  document.body.appendChild(guide);
  const SEEN = 'shirlyrics_guide_seen';
  const close = () => { guide.classList.remove('on'); try { localStorage.setItem(SEEN, '1'); } catch (e) {} };
  help.onclick = () => guide.classList.add('on');
  guide.querySelector('#guideClose').onclick = close;
  guide.querySelector('#guideEdit').onclick = () => { close(); document.getElementById('editToggle').click(); };
  let seen = false;
  try { seen = !!localStorage.getItem(SEEN); } catch (e) {}
  if (!seen) guide.classList.add('on');

  let timer;
  function wake() {
    document.body.classList.remove('clean');
    clearTimeout(timer);
    timer = setTimeout(() => { if (isPlaying) document.body.classList.add('clean'); }, 3000);
  }
  // En fase de captura: un toque sobre un botón oculto solo los muestra, no lo activa
  document.addEventListener('click', e => {
    const hidden = document.body.classList.contains('clean');
    wake();
    if (hidden && e.target.closest('#replay-btn, #editToggle, #playPauseBtn, #helpBtn')) {
      e.stopPropagation(); e.preventDefault();
    }
  }, true);
  document.addEventListener('pointerdown', () => { if (!document.body.classList.contains('clean')) wake(); });
  let was = false;
  setInterval(() => {
    if (isPlaying !== was) { was = isPlaying; wake(); }
    document.body.classList.toggle('playing', isPlaying);
  }, 300);
})();
