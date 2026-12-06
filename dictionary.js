/* ============================================================
   ShirLyrics · Diccionario Maestro
   ============================================================
   FORMATO POR LÍNEA:
     palabra_hebrea|pronunciación_latina

   REGLAS:
     • Líneas con # son comentarios (se ignoran al cargar)
     • Líneas vacías se ignoran
     • Duplicados → se conserva la PRIMERA aparición y se reporta
     • Prefijos y sufijos se aplican automáticamente en tiempo real

   CÓMO AÑADIR PALABRAS:
     • Añade líneas nuevas al final de la sección correspondiente
     • O al final del archivo (se ordena automáticamente)
     • Guarda y recarga la app

   CÓMO ORGANIZAR:
     • Usa comentarios con # para separar bloques visualmente
     • Ejemplo: # ============ VERBOS ============

   ESTADÍSTICAS:
     • Se calculan al cargar la app
     • Botón "📊 Estadísticas" en el panel → muestra reporte completo
     • Botón "🔍 Duplicados" → detecta entradas repetidas
   ============================================================ */

window.SHIRLYRICS_RAW = `
(() => {
  const scripts = [...document.querySelectorAll('script')];
  let best = '';
  for (const s of scripts) {
    const matches = [...s.textContent.matchAll(/const RAW = `([\s\S]*?)`\.trim\(\);/g)];
    for (const m of matches) {
      if (m[1].length > best.length) best = m[1];
    }
  }
  if (!best) { console.error('❌ No encontré el diccionario'); return; }

  const stats = {
    chars: best.length,
    lines: best.split('\n').length,
    words: best.split('\n').filter(l => l.trim() && !l.trim().startsWith('#') && l.includes('|')).length
  };
  console.log(`✅ Diccionario extraído: ${stats.words} palabras · ${stats.lines} líneas · ${stats.chars} chars`);

  const copy = (t) => {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t);
    const ta = document.createElement('textarea');
    ta.value = t; ta.style.position = 'fixed'; ta.style.left = '-9999px';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); return Promise.resolve(); }
    catch (e) { return Promise.reject(e); }
    finally { ta.remove(); }
  };

  copy(best)
    .then(() => console.log('📋 Copiado al portapapeles. Pégalo en dictionary.js donde dice <!-- PEGA AQUÍ -->'))
    .catch(() => {
      console.warn('⚠ No se pudo copiar automáticamente. Copia manualmente:');
      console.log(best);
    });
})();
# ============ A. LUZ · DÍA · TIEMPO ============
אהובי|ahuvi
לך|leja
לשלום|leshalom
הדרך|haderej
פתוחה|petuja
לפניך|lefaneja
קח|kaj
איתך|itja
את|et
לבי|libi
ותדע|veteda
שאני|sheani
ילדי|yaldi
ידידי|yedidi
אח|aj
יקר|yakar
תמיד|tamid
תמצא|timtsa
בי|bi
בית|bayit
גם|gam
אם|im
מתארכת|mitarejet
אהבתי|ahavati
הולכת|holejet
תרים|tarim
הראש|harosh
תאמין|taamin
בעצמך|beatsmeja
יש|yesh
בך|beja
כוח|koaj
לבחור|livjor
וכל|vejol
חלום|jalom
שתישא|shetisa
בלב|balev
עוד|od
ימצא|yimtsa
לו|lo
אור|or
אהובים|ahuvim
לכו|leju
מילים|milim
טובות|tovot
בלבכם|belibjem
כשיבוא|kesheyavo
יום|yom
קצת|ktsat
קשה|kashe
זכרו|zijru
כמה|kama
מאמינים|maaminim
בכם|bajem
אל|el
העולם|haolam
עם|im
כל|kol
הטוב|hatov
שבך|shebja
דלת|delet
שתפתח|shetiftaj
בדרך|baderej
אותך|otja
מוכן|mujan
תיפול|tipol
אושיט|oshit
יד|yad
תצחק|titsjak
אשמח|esmaj
מלאה|melea
ברכות|brajot
ויש|veyesh
מקום|makom
לכל|lejol
תקווה|tikva
תלך|telej
בביטחון|bebitajon
צעד|tsaad
מחכה|mejake
ומה|uma
שלא|shelo
יהיה|yihye
מחר|majar
לב|lev
אוהב|ohev
הכל|hakol
אני|ani
מאמין|maamin
רחוק|rajok
אתה|ata
קרוב|karov
אלי|elai
תזכור|tizkor
שיש|sheyesh
אהוב|ahuv
יפתח|yiftaj
שער|shaar
יקרב|yekarev
בטוח|batuaj
אודך|odeja
כי|ki
עניתני|anitani
ותהי|vatehi
לי|li
לישועה|lishua
ברא|bera
טהור|tahor
רוצה|rotse
תן|ten
וחיבוק|vejibuk
מחמם|mejamem
מבקש|mevakesh
ממך|mimja
האר|haer
טוב|tov
וקרבי|vekirbi
תטהר|tetaher
הלב|halev
תשליך|tashlij
אותי|oti
מלפניך|milfaneja
טהר|taher
מחשבותי|majshavotai
ללמוד|lilmod
תורתך|toratja
מוחי|moji
באמת|beemet
אישך|isheja
הצילני|hatsileni
והראה|vehare
ואמיתך|vaamiteja
ועל|veal
קשות|kashot
דרכים|derajim
בעיני|beenai
יכול|yajol
תנצח|tenatseaj
להיות|lihyot
`;
