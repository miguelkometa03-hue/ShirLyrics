// Registrar service worker
// En el APK los archivos ya van dentro de la app: no hace falta service worker
if ('serviceWorker' in navigator && !(window.Capacitor && window.Capacitor.isNativePlatform())) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./serviceworker.js')
      .then(reg => {
        console.log('✅ SW registrado:', reg.scope);
        // Detectar nueva versión disponible
        reg.addEventListener('updatefound', () => {
          const worker = reg.installing;
          worker?.addEventListener('statechange', () => {
            if (worker.state === 'installed' && navigator.serviceWorker.controller) {
              console.log('🔄 Nueva versión lista. Recarga para actualizar.');
            }
          });
        });
      })
      .catch(err => console.warn('⚠ SW error:', err));
  });
}

// Botón "Instalar app" (Chrome/Edge Android/Desktop)
(() => {
  const btn = document.createElement('button');
  btn.id = 'pwaInstallBtn';
  btn.textContent = '📲 Instalar app';
  btn.style.cssText = `
    position:fixed; bottom:110px; right:22px; z-index:19;
    background:rgba(255,184,0,0.92); color:#1a0a2e;
    border:0; border-radius:24px; padding:10px 18px;
    font-weight:700; font-size:0.9rem; cursor:pointer;
    box-shadow:0 4px 14px rgba(0,0,0,0.4);
    display:none;
  `;
  document.body.appendChild(btn);

  let deferred = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e;
    btn.style.display = 'block';
  });
  btn.addEventListener('click', async () => {
    if (!deferred) return;
    deferred.prompt();
    const { outcome } = await deferred.userChoice;
    if (outcome === 'accepted') btn.style.display = 'none';
    deferred = null;
  });
  window.addEventListener('appinstalled', () => {
    btn.style.display = 'none';
    console.log('✅ ShirLyrics instalada');
  });
})();
