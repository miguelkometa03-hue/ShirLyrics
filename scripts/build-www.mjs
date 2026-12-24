// Copia a www/ solo lo que la app necesita (es lo que se empaqueta en el APK)
import { cpSync, mkdirSync, rmSync } from 'node:fs';
rmSync('www', { recursive: true, force: true });
mkdirSync('www');
for (const f of ['index.html', 'styles.css', 'dictionary.js', 'palabras.txt', 'manifest.json', 'serviceworker.js',
  'icon-192.png', 'icon-512.png', 'js', 'vendor']) cpSync(f, 'www/' + f, { recursive: true });
