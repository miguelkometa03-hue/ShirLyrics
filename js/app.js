        // ================================================================
        //  SCRIPT PRINCIPAL · datos, fondo, subtítulos, Wake Lock, partículas
        // ================================================================
        const SUBTITLE_ANTICIPATION = 0.15;

        const SONG_LYRICS = [
            { start: 8.998,   duration: 5.124,  hebrew: 'וכמה זה קשה לשמוח , בזמן שכולם עצובים', spanish: 'Y cuan difícil es reír, cuando todos están tristes', section: 'Verso 1' },
            { start: 14.122,  duration: 5.630,  hebrew: 'וכמה זה קשה לצרוח , בדור שכולם ישנים', spanish: 'Y qué difícil es gritar, en un siglo donde duermen', section: 'Verso 1' },
            { start: 19.752,  duration: 5.146,  hebrew: 'ולמה לא קשה לנשום , למרות שכולם מעשנים', spanish: 'Y por qué cuesta respirar, aunque todos se fuman la verdad', section: 'Verso 1' },
            { start: 24.898,  duration: 3.980,  hebrew: 'את האמת לפני שנה הפסקתי , ועוד חנוק לי מבפנים', spanish: 'hace un año que no fumo, y aún me ahogo por dentro sin piedad', section: 'Verso 1' },
            { start: 28.878,  duration: 1.671,  hebrew: 'ואיך עוד לא קלטו שאין קליטה', spanish: '¿Cómo no captan que ya no hay conexión?', section: 'Verso 1' },
            { start: 30.549,  duration: 2.364,  hebrew: "ושהלב סובל אז הוא עוצר ת'הקלטה", spanish: 'Que si el alma sufre, frena la grabación', section: 'Verso 1' },
            { start: 32.913,  duration: 2.324,  hebrew: 'חוזר עליה שוב ושוב מתחיל מההתחלה', spanish: 'Vuelvo a ella, e inicio otra vez desde el principio', section: 'Verso 1' },
            { start: 35.237,  duration: 2.864,  hebrew: 'רוצה לחזור לחיות אבל לא באותה שגרה', spanish: 'Quiero volver a vivir, pero no en la misma rutina', section: 'Verso 1' },
            { start: 38.101,  duration: 4.835,  hebrew: 'תלמד אותי שכל הרע בעולם הזה יש בו טוב , יש בו טוב', spanish: 'Señor, enséñame que en todo lo malo de este mundo hay algo bueno, hay algo bueno', section: 'Estribillo' },
            { start: 42.936,  duration: 9.740,  hebrew: 'גם אם כולם יתרחקו אני תמיד ירצה להיות יותר קרוב , יותר קרוב', spanish: 'Aunque todos se alejen, yo siempre querré estar más cerca, más cerca', section: 'Estribillo' },
            { start: 52.676,  duration: 5.389,  hebrew: 'גם אם כולם יתרחקו אני תמיד ירצה להיות יותר קרוב , יותר קרוב', spanish: 'Aunque todos se alejen, yo siempre querré estar más cerca, más cerca', section: 'Estribillo' },
            { start: 58.065,  duration: 18.659, hebrew: '🎶 🎵', spanish: '', section: 'Instrumental' },
            { start: 76.724,  duration: 9.665,  hebrew: 'כמה זמן אפשר לשמוע חדשות , על כמה רע העולם הזה עוד יכול להיות , להסתגר , לפחד , לנעול את הדלתות , לאגור מזון לאלף מלחמות.', spanish: '¿Cuánto tiempo más se pueden noticias escuchar, de lo malo que este mundo aún puede llegar a estar? Encerrarse, tener miedo, las puertas cerrar, guardar comida para mil guerras enfrentar.', section: 'Verso 2' },
            { start: 86.389,  duration: 9.584,  hebrew: 'אף אחד כבר לא שומע אמונה , את העובדה שקיבלנו חיים במתנה , בלבולים , סיבוכים , אשליות , תן לו יד והוא פותר את כל הבעיות.', spanish: 'Nadie escucha ya de fe ni de oración, ni que la vida nos llegó como un don; confusiones, problemas, pura ilusión, dale la mano y Él te da la solución.', section: 'Verso 2' },
            { start: 95.973,  duration: 9.850,  hebrew: 'בוא נדבר על התחלות חדשות , על הסתכלות במשקפיים ורודות , על פרידות ואהבות , כישלונות והצלחות , על שנאה ותחרות ששברו את החומות.', spanish: 'Ven, hablemos de empezar de nuevo, de mirar con lentes rosa al rededor, de rupturas y amores, fracasos y victorias, del odio o competencia que rompieron las historias.', section: 'Verso 2' },
            { start: 105.823, duration: 9.348,  hebrew: 'בוא נדבר על מותר על אסור , על ספק על ברור , על שלם על שבור , על מוסר ועל השכל , על קל וגם על חומר.', spanish: 'Hablemos de lo permitido y lo prohibido, de la duda y lo sabido, de lo entero y lo partido, de la moral y la razón, de lo que es simple y lo material, en cuestión.', section: 'Verso 2' },
            { start: 115.171, duration: 5.044,  hebrew: 'תלמד אותי שכל הרע בעולם הזה יש בו טוב , יש בו טוב', spanish: 'Señor, enséñame que en todo lo malo de este mundo hay algo bueno, hay algo bueno', section: 'Estribillo' },
            { start: 120.215, duration: 4.146,  hebrew: 'גם אם כולם יתרחקו אני תמיד ירצה להיות יותר קרוב , יותר קרוב', spanish: 'Aunque todos se alejen, yo siempre querré estar más cerca, más cerca', section: 'Estribillo' },
            { start: 124.361, duration: 4.854,  hebrew: 'תלמד אותי שכל הרע בעולם הזה יש בו טוב , יש בו טוב', spanish: 'Señor, enséñame que en todo lo malo de este mundo hay algo bueno, hay algo bueno', section: 'Estribillo' },
            { start: 129.215, duration: 6.387,  hebrew: 'גם אם כולם יתרחקו אני תמיד ירצה להיות יותר קרוב , יותר קרוב', spanish: 'Aunque todos se alejen, yo siempre querré estar más cerca, más cerca', section: 'Estribillo' },
            { start: 135.602, duration: 26.962, hebrew: '🎶 🎵', spanish: '', section: 'Instrumental' },
            { start: 162.564, duration: 4.436,  hebrew: 'תלמד אותי שכל הרע בעולם הזה יש בו טוב , יש בו טוב', spanish: 'Señor, enséñame que en todo lo malo de este mundo hay algo bueno, hay algo bueno', section: 'Outro' },
            { start: 167.000, duration: 27.000, hebrew: 'גם אם כולם יתרחקו אני תמיד ירצה להיות יותר קרוב , יותר קרוב', spanish: 'Aunque todos se alejen, yo siempre querré estar más cerca, más cerca', section: 'Outro' },
            { start: 194.000, duration: 5.032,  hebrew: 'יש בו טוב', spanish: 'Que hay algo bueno--', section: 'Outro' }
        ];

        const STORAGE_KEYS = {
            LYRICS: 'yeshbotov_lyrics_v2',
            IMAGES: 'yeshbotov_images_v2',
            DURATION: 'yeshbotov_duration_v2',
            MEDIA_NAME: 'yeshbotov_mediaName_v2'
        };

        const DEFAULT_IMAGES = [
            'https://images.pexels.com/photos/1287145/pexels-photo-1287145.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
            'https://images.pexels.com/photos/355465/pexels-photo-355465.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
            'https://images.pexels.com/photos/158607/cairn-fog-mystical-background-158607.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
            'https://images.pexels.com/photos/462331/pexels-photo-462331.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
            'https://images.pexels.com/photos/459225/pexels-photo-459225.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1'
        ];

        let lyrics;
        try { lyrics = JSON.parse(localStorage.getItem(STORAGE_KEYS.LYRICS)) || JSON.parse(JSON.stringify(SONG_LYRICS)); }
        catch(e) { lyrics = JSON.parse(JSON.stringify(SONG_LYRICS)); }

        let imageUrls;
        try { imageUrls = JSON.parse(localStorage.getItem(STORAGE_KEYS.IMAGES)) || [...DEFAULT_IMAGES]; }
        catch(e) { imageUrls = [...DEFAULT_IMAGES]; }

        let slideDuration = parseInt(localStorage.getItem(STORAGE_KEYS.DURATION)) || 12;
        if (slideDuration < 3) slideDuration = 12;
        let mediaName = localStorage.getItem(STORAGE_KEYS.MEDIA_NAME) || '';

        const hebrewLine    = document.getElementById('hebrew-line');
        const spanishLine   = document.getElementById('spanish-line');
        const sectionTitle  = document.getElementById('section-title');
        const brandEl       = document.getElementById('brand');
        const replayBtn     = document.getElementById('replay-btn');
        const editToggle    = document.getElementById('editToggle');
        const playPauseBtn  = document.getElementById('playPauseBtn');
        const editorPanel   = document.getElementById('editorPanel');
        const closeEditor   = document.getElementById('closeEditor');
        const editorList    = document.getElementById('editorList');
        const applyBtn      = document.getElementById('applyEdits');
        const resetLyricsBtn= document.getElementById('resetLyrics');
        const mediaFileInput= document.getElementById('mediaFile');
        const mediaStatus   = document.getElementById('mediaStatus');
        const panelPlayBtn  = document.getElementById('panelPlayBtn');
        const panelProgress = document.getElementById('panelProgress');
        const panelTimeLabel= document.getElementById('panelTimeLabel');
        const showTimecode  = document.getElementById('showTimecode');
        const bgDurationInput = document.getElementById('bgDuration');
        const addImageBtn   = document.getElementById('addImageBtn');
        const addFileBtn    = document.getElementById('addFileBtn');
        const bgFileInput   = document.getElementById('bgFileInput');
        const resetBgBtn    = document.getElementById('resetBgBtn');
        const imageListEl   = document.getElementById('imageList');
        const slideshowEl   = document.getElementById('bg-slideshow');
        const bgVideo       = document.getElementById('bg-video');
        const exportBtn     = document.getElementById('exportBtn');
        const importBtn     = document.getElementById('importBtn');
        const exportLrcBtn  = document.getElementById('exportLrcBtn');
        const importFileInput = document.getElementById('importFileInput');

        let currentLineIndex = -1;
        let isPlaying = false;
        let media = null;
        let animationFrame = null;
        let lastTimestamp = 0;
        let currentTime = 0;
        let hebrewNodes = [];
        let spanishNodes = [];

        function computeSize(text, type) {
            const len = text.length;
            if (type === 'he') {
                if (len > 75) return 'xs';
                if (len > 50) return 'sm';
                if (len > 35) return 'md';
                if (len > 20) return 'lg';
                return 'xl';
            }
            if (len > 160) return 'xs';
            if (len > 120) return 'sm';
            if (len > 80)  return 'md';
            if (len > 50)  return 'lg';
            return 'xl';
        }

        function prerenderLyrics() {
            hebrewLine.innerHTML = ''; spanishLine.innerHTML = '';
            hebrewNodes = []; spanishNodes = [];
            lyrics.forEach((line, index) => {
                if (line.hebrew && line.hebrew.trim()) {
                    const el = document.createElement('div');
                    el.className = 'sub-line';
                    el.dataset.type = 'he'; el.dataset.index = index;
                    el.dataset.size = computeSize(line.hebrew, 'he');
                    el.textContent = line.hebrew;
                    hebrewLine.appendChild(el); hebrewNodes.push(el);
                }
                if (line.spanish && line.spanish.trim()) {
                    const el = document.createElement('div');
                    el.className = 'sub-line';
                    el.dataset.type = 'es'; el.dataset.index = index;
                    el.dataset.size = computeSize(line.spanish, 'es');
                    el.textContent = line.spanish;
                    spanishLine.appendChild(el); spanishNodes.push(el);
                }
            });
        }

        function showLine(index) {
            if (index === currentLineIndex) return;
            currentLineIndex = index;
            for (const n of hebrewNodes)  n.classList.toggle('active', parseInt(n.dataset.index) === index);
            for (const n of spanishNodes) n.classList.toggle('active', parseInt(n.dataset.index) === index);
            highlightActiveLine(index);
        }

        function hideAllLines() {
            currentLineIndex = -1;
            for (const n of hebrewNodes)  n.classList.remove('active');
            for (const n of spanishNodes) n.classList.remove('active');
            highlightActiveLine(-1);
        }

        function syncSubtitleToTime(time) {
            const t = time + SUBTITLE_ANTICIPATION;
            for (let i = 0; i < lyrics.length; i++) {
                const l = lyrics[i];
                if (t >= l.start && t < l.start + l.duration) { showLine(i); return; }
            }
        }

        function updateTimecode(time) {
            if (media && !isNaN(media.duration) && media.duration > 0) {
                const progress = (time / media.duration) * 100;
                panelProgress.value = Math.min(progress, 100);
                const m = Math.floor(time / 60);
                const s = Math.floor(time % 60);
                const tm = Math.floor(media.duration / 60);
                const ts = Math.floor(media.duration % 60);
                panelTimeLabel.textContent = `${m}:${String(s).padStart(2,'0')} / ${tm}:${String(ts).padStart(2,'0')}`;
            }
        }

        function highlightActiveLine(index) {
            const lines = editorList.querySelectorAll('.editor-line');
            lines.forEach((el, i) => el.classList.toggle('active-line', i === index));
        }

        let wakeLock = null;
        async function acquireWakeLock() {
            if (!('wakeLock' in navigator) || wakeLock) return;
            try {
                wakeLock = await navigator.wakeLock.request('screen');
                console.log('🔒 Wake Lock activo');
                wakeLock.addEventListener('release', () => {
                    wakeLock = null;
                    if (isPlaying) setTimeout(acquireWakeLock, 500);
                });
            } catch (err) { console.warn('Wake Lock:', err); }
        }
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible' && (isPlaying || !media)) acquireWakeLock();
        });
        ['touchstart', 'click', 'keydown'].forEach(evt => {
            document.addEventListener(evt, acquireWakeLock, { once: true, passive: true });
        });

        let slideshowInterval = null;
        let currentSlideIndex = 0;

        function rebuildSlides() {
            slideshowEl.innerHTML = '';
            if (imageUrls.length === 0) {
                const empty = document.createElement('div');
                empty.className = 'slide active';
                empty.style.background = '#0a0a1a';
                slideshowEl.appendChild(empty);
                return;
            }
            imageUrls.forEach((url, i) => {
                const s = document.createElement('div');
                s.className = 'slide';
                s.style.backgroundImage = `url(${JSON.stringify(url)})`;
                if (i === 0) s.classList.add('active', 'zooming');
                slideshowEl.appendChild(s);
            });
            currentSlideIndex = 0;
            startSlideshow();
        }
        function startSlideshow() {
            if (slideshowInterval) clearInterval(slideshowInterval);
            if (imageUrls.length === 0) return;
            slideshowInterval = setInterval(nextSlide, slideDuration * 1000);
        }
        function nextSlide() {
            const slides = slideshowEl.querySelectorAll('.slide');
            if (!slides.length) return;
            slides[currentSlideIndex].classList.remove('active', 'zooming');
            currentSlideIndex = (currentSlideIndex + 1) % slides.length;
            slides[currentSlideIndex].classList.add('active', 'zooming');
        }

        function togglePlayPause() {
            if (media) {
                if (isPlaying) {
                    media.pause(); isPlaying = false; panelPlayBtn.textContent = '▶️ Play';
                    if (animationFrame) cancelAnimationFrame(animationFrame);
                } else {
                    media.play().catch(e => console.log(e));
                    isPlaying = true; panelPlayBtn.textContent = '⏸️ Pausa';
                    lastTimestamp = 0;
                    if (animationFrame) cancelAnimationFrame(animationFrame);
                    animationFrame = requestAnimationFrame(playLoop);
                    acquireWakeLock();
                }
            } else {
                isPlaying = !isPlaying;
                panelPlayBtn.textContent = isPlaying ? '⏸️ Pausa' : '▶️ Play';
                if (isPlaying) { lastTimestamp = 0; animationFrame = requestAnimationFrame(playLoop); acquireWakeLock(); }
                else if (animationFrame) cancelAnimationFrame(animationFrame);
            }
        }
        function replay() {
            hideAllLines();
            if (media) { media.currentTime = 0; currentTime = 0; updateTimecode(0); if (!isPlaying) togglePlayPause(); }
            else { currentTime = 0; updateTimecode(0); }
        }
        function playLoop(timestamp) {
            if (!isPlaying) return;
            if (media && !media.paused) {
                currentTime = media.currentTime;
                updateTimecode(currentTime); syncSubtitleToTime(currentTime);
                animationFrame = requestAnimationFrame(playLoop); return;
            }
            if (!lastTimestamp) lastTimestamp = timestamp;
            const delta = (timestamp - lastTimestamp) / 1000;
            lastTimestamp = timestamp;
            currentTime += delta;
            updateTimecode(currentTime); syncSubtitleToTime(currentTime);
            animationFrame = requestAnimationFrame(playLoop);
        }

        replayBtn.addEventListener('click', replay);
        playPauseBtn.addEventListener('click', togglePlayPause);
        editToggle.addEventListener('click', () => {
            editorPanel.classList.toggle('open');
            if (editorPanel.classList.contains('open')) { renderEditor(); renderImageList(); }
        });

        mediaFileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const url = URL.createObjectURL(file);
            const isVideo = file.type.startsWith('video/');
            if (isVideo) {
                bgVideo.style.display = 'block'; slideshowEl.style.display = 'none';
                bgVideo.src = url; media = bgVideo; media.loop = false;
                if (slideshowInterval) clearInterval(slideshowInterval);
            } else {
                bgVideo.style.display = 'none'; slideshowEl.style.display = 'block';
                if (media && media !== bgVideo) media.pause();
                media = new Audio(url);
            }
            media.addEventListener('play', () => {
                isPlaying = true; panelPlayBtn.textContent = '⏸️ Pausa';
                if (animationFrame) cancelAnimationFrame(animationFrame);
                animationFrame = requestAnimationFrame(playLoop);
                acquireWakeLock();
            });
            media.addEventListener('pause', () => {
                isPlaying = false; panelPlayBtn.textContent = '▶️ Play';
                if (animationFrame) cancelAnimationFrame(animationFrame);
            });
            media.addEventListener('ended', () => {
                isPlaying = false; panelPlayBtn.textContent = '▶️ Play';
                if (animationFrame) cancelAnimationFrame(animationFrame);
            });
            mediaStatus.textContent = `✅ ${file.name} (${(file.size/1024/1024).toFixed(1)} MB)`;
            localStorage.setItem(STORAGE_KEYS.MEDIA_NAME, file.name);
            media.addEventListener('loadedmetadata', () => {
                const dur = media.duration;
                if (!isNaN(dur) && dur > 0) {
                    const m = Math.floor(dur / 60), s = Math.floor(dur % 60);
                    panelTimeLabel.textContent = `0:00 / ${m}:${String(s).padStart(2,'0')}`;
                }
            });
            hideAllLines(); updateTimecode(0);
            setTimeout(() => togglePlayPause(), 300);
        });

        panelPlayBtn.addEventListener('click', togglePlayPause);
        panelProgress.addEventListener('input', (e) => {
            if (!media) return;
            const val = parseFloat(e.target.value);
            const newTime = (val / 100) * media.duration;
            media.currentTime = newTime; currentTime = newTime;
            updateTimecode(newTime); syncSubtitleToTime(newTime);
        });

        bgDurationInput.value = slideDuration;
        bgDurationInput.addEventListener('change', () => {
            let v = parseInt(bgDurationInput.value) || 12;
            if (v < 3) v = 3;
            bgDurationInput.value = v; slideDuration = v;
            localStorage.setItem(STORAGE_KEYS.DURATION, String(slideDuration));
            startSlideshow();
        });

        function renderImageList() {
            imageListEl.innerHTML = '';
            imageUrls.forEach((url, index) => {
                const div = document.createElement('div');
                div.className = 'image-item'; div.draggable = true; div.dataset.index = index;
                div.innerHTML = `
                    <span class="drag-handle">⠿</span>
                    <img src="${escapeHtml(url).replace(/"/g, '&quot;')}" alt="fondo ${index}" loading="lazy">
                    <span class="url-text">${escapeHtml(url.length > 40 ? url.substring(0, 40) + '…' : url)}</span>
                    <button class="remove-btn" data-index="${index}">✕</button>`;
                div.addEventListener('dragstart', (e) => { e.dataTransfer.setData('text/plain', index); div.classList.add('dragging'); });
                div.addEventListener('dragend', () => div.classList.remove('dragging'));
                div.addEventListener('dragover', (e) => e.preventDefault());
                div.addEventListener('drop', (e) => {
                    e.preventDefault();
                    const from = parseInt(e.dataTransfer.getData('text/plain'));
                    const to = parseInt(div.dataset.index);
                    if (from === to) return;
                    const [item] = imageUrls.splice(from, 1);
                    imageUrls.splice(to, 0, item);
                    saveImages(); renderImageList(); rebuildSlides();
                });
                div.querySelector('.remove-btn').addEventListener('click', (e) => {
                    imageUrls.splice(parseInt(e.target.dataset.index), 1);
                    saveImages(); renderImageList(); rebuildSlides();
                });
                imageListEl.appendChild(div);
            });
        }
        function saveImages() { localStorage.setItem(STORAGE_KEYS.IMAGES, JSON.stringify(imageUrls)); }

        addImageBtn.addEventListener('click', () => {
            const url = prompt('URL de la imagen:');
            if (url && url.trim()) { imageUrls.push(url.trim()); saveImages(); renderImageList(); rebuildSlides(); }
        });
        addFileBtn.addEventListener('click', () => bgFileInput.click());
        bgFileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            if (file.size > 2 * 1024 * 1024) { alert('Imagen >2MB. Usa URL.'); bgFileInput.value = ''; return; }
            const reader = new FileReader();
            reader.onload = (ev) => {
                imageUrls.push(ev.target.result); saveImages();
                renderImageList(); rebuildSlides(); bgFileInput.value = '';
            };
            reader.readAsDataURL(file);
        });
        resetBgBtn.addEventListener('click', () => {
            if (confirm('¿Restaurar las 5 imágenes nuevas por defecto?')) {
                imageUrls = [...DEFAULT_IMAGES]; saveImages(); renderImageList(); rebuildSlides();
            }
        });

        function saveToLocalStorage() {
            localStorage.setItem(STORAGE_KEYS.LYRICS, JSON.stringify(lyrics));
            localStorage.setItem(STORAGE_KEYS.DURATION, String(slideDuration));
        }

        function exportProject() {
            const project = {
                version: '2.1', timestamp: new Date().toISOString(),
                song: 'יש בו טוב', artist: 'חיים וענאל', brand: 'Mijael Malaj',
                lyrics, images: imageUrls, duration: slideDuration,
                mediaName: localStorage.getItem(STORAGE_KEYS.MEDIA_NAME) || ''
            };
            const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = `yeshbotov_${new Date().toISOString().slice(0,10)}.json`;
            link.click(); URL.revokeObjectURL(link.href);
        }
        exportBtn.addEventListener('click', exportProject);

        function exportLRC() {
            let lrc = `[ti:יש בו טוב]\n[ar:חיים וענאל]\n[length:03:19.032]\n\n`;
            [...lyrics].sort((a,b)=>a.start-b.start).forEach(line => {
                const m = Math.floor(line.start / 60);
                const s = (line.start % 60).toFixed(3).padStart(6, '0');
                const t = `[${String(m).padStart(2,'0')}:${s}]`;
                if (line.hebrew && line.hebrew.trim()) lrc += `${t}${line.hebrew}\n`;
                if (line.spanish && line.spanish.trim()) lrc += `${t}${line.spanish}\n`;
            });
            const blob = new Blob([lrc], { type: 'text/plain;charset=utf-8' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = `yeshbotov_${new Date().toISOString().slice(0,10)}.lrc`;
            link.click(); URL.revokeObjectURL(link.href);
        }
        exportLrcBtn.addEventListener('click', exportLRC);

        importBtn.addEventListener('click', () => importFileInput.click());
        importFileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (ev) => {
                try {
                    const data = JSON.parse(ev.target.result);
                    if (data.lyrics) lyrics = data.lyrics;
                    if (data.images) imageUrls = data.images;
                    if (data.duration) slideDuration = data.duration;
                    if (data.mediaName) {
                        localStorage.setItem(STORAGE_KEYS.MEDIA_NAME, data.mediaName);
                        mediaStatus.textContent = `📁 Proyecto: ${data.mediaName}`;
                    }
                    saveToLocalStorage(); saveImages();
                    bgDurationInput.value = slideDuration;
                    prerenderLyrics(); renderImageList(); rebuildSlides(); renderEditor(); hideAllLines();
                    alert('✅ Proyecto importado correctamente.');
                } catch(err) { alert('❌ Error: ' + err.message); }
                importFileInput.value = '';
            };
            reader.readAsText(file);
        });

        function renderEditor() {
            editorList.innerHTML = '';
            lyrics.forEach((line, index) => {
                const div = document.createElement('div');
                div.className = 'editor-line';
                if (index === currentLineIndex) div.classList.add('active-line');
                div.innerHTML = `
                    <div class="fields">
                        <div class="full-width">
                            <label>Hebreo (עברית)</label>
                            <input type="text" class="edit-hebrew" value="${escapeHtml(line.hebrew || '')}" data-index="${index}" dir="rtl">
                        </div>
                        <div class="full-width">
                            <label>Español</label>
                            <input type="text" class="edit-spanish" value="${escapeHtml(line.spanish || '')}" data-index="${index}">
                        </div>
                        <div>
                            <label>Sección</label>
                            <input type="text" class="edit-section" value="${escapeHtml(line.section || '')}" data-index="${index}">
                        </div>
                        <div class="time-fields">
                            <div><label>Inicio</label><input type="number" step="0.001" class="edit-start" value="${line.start}" data-index="${index}"></div>
                            <div><label>Dur.</label><input type="number" step="0.001" class="edit-duration" value="${line.duration}" data-index="${index}"></div>
                        </div>
                    </div>`;
                editorList.appendChild(div);
            });
        }
        function escapeHtml(text) {
            const d = document.createElement('div');
            d.textContent = text || '';
            return d.innerHTML;
        }
        function applyEdits() {
            editorList.querySelectorAll('.editor-line').forEach(lineDiv => {
                const index = parseInt(lineDiv.querySelector('.edit-hebrew').dataset.index);
                if (index >= lyrics.length) return;
                lyrics[index].hebrew  = lineDiv.querySelector('.edit-hebrew').value;
                lyrics[index].spanish = lineDiv.querySelector('.edit-spanish').value;
                lyrics[index].section = lineDiv.querySelector('.edit-section').value;
                const s = parseFloat(lineDiv.querySelector('.edit-start').value);
                const d = parseFloat(lineDiv.querySelector('.edit-duration').value);
                if (!isNaN(s)) lyrics[index].start = s;
                if (!isNaN(d)) lyrics[index].duration = d;
            });
            lyrics.sort((a,b) => a.start - b.start);
            saveToLocalStorage(); prerenderLyrics(); hideAllLines();
            editorPanel.classList.remove('open');
        }
        function restoreDefaultLyrics() {
            if (confirm('¿Restaurar las letras originales?')) {
                lyrics = JSON.parse(JSON.stringify(SONG_LYRICS));
                saveToLocalStorage(); prerenderLyrics(); hideAllLines(); renderEditor();
            }
        }
        closeEditor.addEventListener('click', () => editorPanel.classList.remove('open'));
        applyBtn.addEventListener('click', applyEdits);
        resetLyricsBtn.addEventListener('click', restoreDefaultLyrics);
        showTimecode.addEventListener('change', () => {
            brandEl.classList.toggle('hidden', !showTimecode.checked);
        });

        const canvas = document.getElementById('particles-canvas');
        const ctx = canvas.getContext('2d');
        const particles = [];
        const NUM_PARTICLES = 45;
        function resizeCanvas() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
        window.addEventListener('resize', resizeCanvas); resizeCanvas();
        class Particle {
            constructor() {
                this.x = Math.random() * canvas.width; this.y = Math.random() * canvas.height;
                this.size = Math.random() * 3 + 0.5;
                this.speedX = (Math.random() - 0.5) * 0.5; this.speedY = (Math.random() - 0.5) * 0.5;
                this.opacity = Math.random() * 0.5 + 0.15;
                this.color = `hsla(${35 + Math.random() * 25}, 95%, 68%, ${this.opacity})`;
            }
            update() {
                this.x += this.speedX; this.y += this.speedY;
                if (this.x < 0 || this.x > canvas.width)  this.speedX *= -1;
                if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
            }
            draw() { ctx.beginPath(); ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2); ctx.fillStyle = this.color; ctx.fill(); }
        }
        for (let i = 0; i < NUM_PARTICLES; i++) particles.push(new Particle());
        function animateParticles() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            for (const p of particles) { p.update(); p.draw(); }
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const d2 = dx*dx + dy*dy;
                    if (d2 < 12100) {
                        const dist = Math.sqrt(d2);
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.strokeStyle = `rgba(255,190,80,${0.05 * (1 - dist/110)})`;
                        ctx.lineWidth = 0.35; ctx.stroke();
                    }
                }
            }
            requestAnimationFrame(animateParticles);
        }
        animateParticles();

        rebuildSlides(); renderImageList(); prerenderLyrics(); renderEditor(); hideAllLines(); updateTimecode(0);
        if (mediaName) mediaStatus.textContent = `📁 Último archivo: ${mediaName}`;

        console.log('🎵 "יש בו טוב" · חיים וענאל · Mijael Malaj');
        console.log('🔒 Wake Lock listo · ⚡ Sync anticipo:', SUBTITLE_ANTICIPATION, 's');

        // ================================================================
        //  ACTUALIZACIÓN · Editor LRC unificado + Modo marcar
        // ================================================================
        (() => {
          const $ = id => document.getElementById(id);
          const HEB = /[\u0590-\u05FF]/;

          const css = document.createElement('style');
          css.textContent = `
          .sub-line .pron{display:block;direction:ltr;unicode-bidi:plaintext;font-size:.6em;font-weight:600;color:#cfe6ff;margin-top:.2em;text-shadow:0 0 12px rgba(0,0,0,.95)}
          #markPad{position:fixed;inset:0;z-index:15;display:none;touch-action:manipulation}
          #markPad.on{display:flex;align-items:flex-end;justify-content:center;padding-bottom:14vh}
          #markHint{max-width:90vw;padding:10px 16px;border-radius:20px;background:rgba(0,0,0,.6);color:#ffd700;direction:rtl;text-align:center;pointer-events:none}
          #editorPanel input,#editorPanel textarea{user-select:text;-webkit-user-select:text}
          #lrcBuilder textarea{width:100%;min-height:110px;background:rgba(0,0,0,.4);border:1px solid #444;color:#fff;border-radius:6px;padding:8px;font-size:16px}
          #lrcBuilder .bRow{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}
          #lrcBuilder button{background:#ffb800;color:#1a0a2e;border:0;border-radius:30px;padding:8px 14px;font-weight:700;cursor:pointer}
          #bStatus{min-height:1.2em;color:#9a9;font-size:.8rem}
          .editor-line.untimed{border-left-color:#666}
          .eTop{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:8px}
          .eTop button{background:rgba(255,184,0,.15);color:#ffb800;border:0;border-radius:14px;padding:6px 10px;font-size:.85rem;cursor:pointer}
          .eTop span{color:#888;font-size:.7rem}
          .editor-line .eTop input.eT{width:104px;text-align:center;font-variant-numeric:tabular-nums}
          .editor-line .eTop input.eD{width:64px}
          .editor-line input.eTxt{margin-top:6px}`;
          document.head.appendChild(css);

          const listHeader = editorList.previousElementSibling;
          listHeader.textContent = '📜 Subtítulos';
          const box = document.createElement('div');
          box.id = 'lrcBuilder';
          box.innerHTML = `
            <div class="section-divider">🧩 Cargar letra (con o sin tiempos)</div>
            <textarea id="bOriginal" placeholder="Pega la letra. Si trae tiempos [mm:ss.xx] los detecto. Si no, la marcas tocando la pantalla."></textarea>
            <div class="bRow"><button id="bCreate">📥 Cargar letra</button><button id="bFileBtn">📂 Abrir .lrc</button><input type="file" id="bFile" accept=".lrc,.txt,text/plain" hidden></div>
            <div class="bRow"><button id="bTranslate">🌐 Traducir</button><button id="bMarkNext">⏱ Marcar siguiente</button><button id="bPad">🎯 Modo marcar</button></div>
            <div id="bStatus"></div>`;
          listHeader.before(box);

          const pad = document.createElement('div');
          pad.id = 'markPad';
          pad.innerHTML = '<div id="markHint"></div>';
          document.body.appendChild(pad);
          const hint = $('markHint');

          const status = t => { $('bStatus').textContent = t; };
          const now = () => media ? media.currentTime : currentTime;
          const T = s => {
            const ms = Math.round(Math.max(0, s) * 1000);
            return String(Math.floor(ms / 60000)).padStart(2, '0') + ':' + ((ms % 60000) / 1000).toFixed(3).padStart(6, '0');
          };
          const parseT = v => {
            v = String(v).trim().replace(',', '.');
            const m = v.match(/^\[?(\d{1,3}):(\d{1,2}(?:\.\d+)?)\]?$/);
            if (m) return +m[1] * 60 + parseFloat(m[2]);
            return /^\d+(\.\d+)?$/.test(v) ? parseFloat(v) : NaN;
          };
          const seekTo = t => {
            if (media) media.currentTime = t; else currentTime = t;
            syncSubtitleToTime(t); updateTimecode(t);
          };

          const TS = '\\[\\d{1,3}:\\d{1,2}(?:[.,]\\d{1,3})?\\]';
          const LINE_RE = new RegExp('^((?:' + TS + ')+)\\s*(.*)$');

          function split(body) {
            const p = body.split('|').map(s => s.trim());
            if (p.length > 1) {
              const h = p.findIndex(x => HEB.test(x));
              if (h > 0) { const rest = p.filter((_, i) => i !== h); return { he: p[h], es: rest[0] || '', pr: rest[1] || '' }; }
              return { he: p[0], es: p[1] || '', pr: p[2] || '' };
            }
            return HEB.test(body) ? { he: body, es: '', pr: '' } : { he: '', es: '', pr: '', other: body };
          }

          function parseLRC(raw) {
            const text = raw.replace(/^\uFEFF/, '').replace(/\r/g, '');
            const lines = [];
            let section = '', timed = 0, untimed = 0, last = null;
            for (const src of text.split('\n')) {
              const line = src.trim();
              if (!line) continue;
              if (/^\[[a-zA-Z]+:[^\]]*\]$/.test(line)) continue;
              if (line[0] === '#') { section = line.replace(/^#+\s*/, ''); continue; }
              const m = line.match(LINE_RE);
              if (m) {
                const body = m[2].trim();
                if (!body) continue;
                const times = [...m[1].matchAll(/\[(\d{1,3}):(\d{1,2}(?:[.,]\d{1,3})?)\]/g)]
                  .map(x => +x[1] * 60 + parseFloat(x[2].replace(',', '.')));
                const p = split(body);
                times.forEach((t, k) => {
                  t = +t.toFixed(3);
                  if (k === 0 && last && p.other != null && Math.abs(last.start - t) < 0.002 && (!last.spanish || !last.pron)) {
                    if (!last.spanish) last.spanish = p.other; else last.pron = p.other;
                    return;
                  }
                  last = { start: t, duration: 0, hebrew: p.other != null ? p.other : p.he, spanish: p.es || '', pron: p.pr || '', section, auto: true };
                  lines.push(last); timed++;
                });
              } else if (/^\[[^\]]+\]$/.test(line)) {
                section = line.slice(1, -1);
              } else {
                const p = split(line);
                lines.push({ start: null, duration: 0, hebrew: p.other != null ? p.other : p.he, spanish: p.es || '', pron: p.pr || '', section, auto: true });
                untimed++; last = null;
              }
            }
            return { lines, timed, untimed };
          }

          function relink() {
            const t = lyrics.filter(l => l.start != null).sort((a, b) => a.start - b.start);
            t.forEach((l, i) => {
              if (l.auto) l.duration = t[i + 1] ? +Math.min(Math.max(t[i + 1].start - l.start, 0.5), 15).toFixed(3) : 5;
            });
          }

          prerenderLyrics = function () {
            hebrewLine.innerHTML = ''; spanishLine.innerHTML = '';
            hebrewNodes = []; spanishNodes = [];
            lyrics.forEach((line, index) => {
              if (line.start == null) return;
              if (line.hebrew && line.hebrew.trim()) {
                const el = document.createElement('div');
                el.className = 'sub-line';
                el.dataset.type = 'he'; el.dataset.index = index;
                el.dataset.size = computeSize(line.hebrew, 'he');
                el.textContent = line.hebrew;
                if (line.pron && line.pron.trim()) {
                  const p = document.createElement('div');
                  p.className = 'pron'; p.textContent = line.pron;
                  el.appendChild(p);
                }
                hebrewLine.appendChild(el); hebrewNodes.push(el);
              }
              if (line.spanish && line.spanish.trim()) {
                const el = document.createElement('div');
                el.className = 'sub-line';
                el.dataset.type = 'es'; el.dataset.index = index;
                el.dataset.size = computeSize(line.spanish, 'es');
                el.textContent = line.spanish;
                spanishLine.appendChild(el); spanishNodes.push(el);
              }
            });
          };

          syncSubtitleToTime = function (time) {
            const t = time + SUBTITLE_ANTICIPATION;
            for (let i = 0; i < lyrics.length; i++) {
              const l = lyrics[i];
              if (l.start != null && t >= l.start && t < l.start + l.duration) { showLine(i); return; }
            }
            if (currentLineIndex !== -1) hideAllLines();
          };

          let refs = [], timer = 0;
          const persist = () => { prerenderLyrics(); hideAllLines(); saveToLocalStorage(); };
          const later = () => { clearTimeout(timer); timer = setTimeout(persist, 250); };

          const mkBtn = (txt, fn) => { const b = document.createElement('button'); b.textContent = txt; b.onclick = fn; return b; };
          const mkIn = (cls, ph, val, rtl) => {
            const i = document.createElement('input');
            i.type = 'text'; i.className = cls; i.placeholder = ph; i.value = val || '';
            if (rtl) i.dir = 'rtl';
            return i;
          };
          const mkLbl = txt => { const s = document.createElement('span'); s.textContent = txt; return s; };

          function syncRows() {
            refs.forEach(({ row, t, d, l }) => {
              if (document.activeElement !== t) t.value = l.start == null ? '' : T(l.start);
              if (document.activeElement !== d) d.value = l.duration ? +l.duration.toFixed(3) : '';
              row.classList.toggle('untimed', l.start == null);
            });
          }

          function nudge(l, dlt) {
            if (l.start == null) return;
            l.start = +Math.max(0, l.start + dlt).toFixed(3);
            relink(); persist(); syncRows();
          }

          function updateHint() {
            const next = lyrics.find(x => x.start == null);
            hint.textContent = !lyrics.length ? 'Carga la letra primero' : next ? next.hebrew : '✔ Todas marcadas';
          }

          renderEditor = function () {
            editorList.textContent = '';
            refs = [];
            lyrics.forEach((l, i) => {
              const row = document.createElement('div');
              row.className = 'editor-line';
              if (i === currentLineIndex) row.classList.add('active-line');

              const t = mkIn('eT', 'mm:ss.xxx', l.start == null ? '' : T(l.start));
              t.onchange = () => {
                const v = parseT(t.value);
                if (isNaN(v)) { t.value = l.start == null ? '' : T(l.start); return; }
                l.start = +v.toFixed(3); t.value = T(l.start);
                relink(); persist(); syncRows();
              };
              const d = document.createElement('input');
              d.type = 'number'; d.step = '0.1'; d.min = '0.1'; d.className = 'eD';
              d.onchange = () => {
                const v = parseFloat(d.value);
                if (v > 0) { l.duration = +v.toFixed(3); l.auto = false; persist(); }
                d.value = l.duration ? +l.duration.toFixed(3) : '';
              };

              const top = document.createElement('div');
              top.className = 'eTop';
              top.append(
                mkBtn('▶', () => { if (l.start != null) seekTo(l.start); }),
                mkBtn('−', () => nudge(l, -0.1)), t, mkBtn('+', () => nudge(l, 0.1)),
                mkBtn('⏱', () => { l.start = +now().toFixed(3); relink(); persist(); syncRows(); }),
                mkLbl('dur'), d,
                mkBtn('✕', () => {
                  if (!confirm('¿Borrar esta línea?')) return;
                  lyrics.splice(lyrics.indexOf(l), 1);
                  relink(); persist(); renderEditor(); updateHint();
                })
              );

              const he  = mkIn('eTxt', 'Original', l.hebrew, true);
              const pr  = mkIn('eTxt', 'Pronunciación', l.pron);
              const es  = mkIn('eTxt', 'Traducción', l.spanish);
              const sec = mkIn('eTxt', 'Sección', l.section);
              he.oninput  = () => { l.hebrew  = he.value;  later(); };
              pr.oninput  = () => { l.pron    = pr.value;  later(); };
              es.oninput  = () => { l.spanish = es.value;  later(); };
              sec.oninput = () => { l.section = sec.value; later(); };

              row.append(top, he, pr, es, sec);
              editorList.appendChild(row);
              refs.push({ row, t, d, l });
            });
            syncRows();
          };

          const ab = applyBtn.cloneNode(true);
          applyBtn.replaceWith(ab);
          ab.textContent = '✅ Listo';
          ab.onclick = () => { persist(); editorPanel.classList.remove('open'); };

          $('bOriginal').addEventListener('input', () => {
            const n = ($('bOriginal').value.match(/^\s*\[\d{1,3}:\d{1,2}(?:[.,]\d{1,3})?\]/gm) || []).length;
            status(n ? '⏱ Detecto LRC con tiempos: ' + n + ' líneas' : '');
          });

          $('bCreate').onclick = () => {
            const r = parseLRC($('bOriginal').value);
            if (!r.lines.length) return status('No hay líneas que cargar');
            if (lyrics.length && !confirm('¿Reemplazar los subtítulos actuales?')) return;
            lyrics = r.lines;
            relink(); persist(); renderEditor(); updateHint();
            status(r.timed
              ? '✔ LRC detectado: ' + r.timed + ' líneas con tiempo' + (r.untimed ? ' y ' + r.untimed + ' sin tiempo (márcalas)' : '')
              : r.lines.length + ' líneas sin tiempo. Usa "Modo marcar".');
          };

          $('bFileBtn').onclick = () => $('bFile').click();
          $('bFile').onchange = async e => {
            const f = e.target.files[0];
            e.target.value = '';
            if (!f) return;
            $('bOriginal').value = await f.text();
            $('bCreate').click();
          };

          function markNext() {
            const l = lyrics.find(x => x.start == null);
            if (!l) return status('Todas las líneas están marcadas');
            l.start = +now().toFixed(3);
            relink(); persist(); syncRows(); updateHint();
            status('Marcada ' + T(l.start));
          }
          $('bMarkNext').onclick = markNext;
          $('bPad').onclick = () => { editorPanel.classList.remove('open'); pad.classList.add('on'); updateHint(); };
          editToggle.addEventListener('click', () => pad.classList.remove('on'));
          pad.addEventListener('pointerdown', e => { e.preventDefault(); markNext(); });

          async function trEs(text) {
            const r = await fetch('https://api.mymemory.translated.net/get?langpair=he|es&q=' + encodeURIComponent(text));
            const j = await r.json();
            if (String(j.responseStatus) !== '200') throw new Error(j.responseDetails || 'sin respuesta');
            return j.responseData.translatedText;
          }
          $('bTranslate').onclick = async () => {
            const pending = lyrics.filter(l => l.hebrew && HEB.test(l.hebrew) && !l.spanish);
            let ok = 0;
            for (const l of pending) {
              try { l.spanish = await trEs(l.hebrew); ok++; } catch (e) { console.warn(e); }
              status('Traduciendo… ' + ok + '/' + pending.length);
              await new Promise(r => setTimeout(r, 400));
            }
            persist(); renderEditor();
            status('Traducidas ' + ok + ' de ' + pending.length + (ok < pending.length ? '. Escribe las demás a mano' : ''));
          };

          const eb = exportLrcBtn.cloneNode(true);
          exportLrcBtn.replaceWith(eb);
          eb.onclick = () => {
            const L = lyrics.filter(l => l.start != null).sort((a, b) => a.start - b.start);
            let out = '[ti:יש בו טוב]\n[ar:חיים וענאל]\n\n';
            L.forEach(l => {
              const tag = '[' + T(l.start) + ']';
              if (l.pron) out += tag + [l.hebrew, l.spanish || '', l.pron].join(' | ') + '\n';
              else {
                if (l.hebrew) out += tag + l.hebrew + '\n';
                if (l.spanish) out += tag + l.spanish + '\n';
              }
            });
            const a = document.createElement('a');
            a.href = URL.createObjectURL(new Blob([out], { type: 'text/plain;charset=utf-8' }));
            a.download = 'yeshbotov_' + new Date().toISOString().slice(0, 10) + '.lrc';
            a.click();
            URL.revokeObjectURL(a.href);
          };

          prerenderLyrics(); hideAllLines(); renderEditor(); updateHint();
        })();
    
