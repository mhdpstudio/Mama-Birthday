const song = document.getElementById('birthdaySong');
const toggle = document.getElementById('musicToggle');
const bigPlay = document.getElementById('bigPlay');
const label = document.getElementById('musicLabel');
const celebrationColors = ['#d98691', '#e6b86e', '#f0d9d2', '#a95b72', '#fff7ef', '#c8a4a2'];

function setPlaying(playing) {
  toggle.setAttribute('aria-label', playing ? 'إيقاف الأغنية مؤقتًا' : 'تشغيل الأغنية');
  label.textContent = playing ? 'وقّفي الأغنية' : 'شغّلي أغنيتنا';
  bigPlay.classList.toggle('is-playing', playing);
  bigPlay.setAttribute('aria-label', playing ? 'إيقاف الأغنية مؤقتًا' : 'تشغيل الأغنية');
}

async function toggleSong() {
  if (song.paused) {
    try { await song.play(); } catch { label.textContent = 'اضغطي للتشغيل'; }
  } else {
    song.pause();
  }
}

function launchCelebration() {
  const burst = document.createElement('div');
  burst.className = 'celebration-burst';
  burst.setAttribute('aria-hidden', 'true');

  for (let i = 0; i < 42; i += 1) {
    const piece = document.createElement('span');
    piece.className = 'celebration-piece';
    piece.style.setProperty('--x', `${Math.random() * 100}%`);
    piece.style.setProperty('--w', `${5 + Math.random() * 7}px`);
    piece.style.setProperty('--h', `${14 + Math.random() * 20}px`);
    piece.style.setProperty('--drift', `${(Math.random() - 0.5) * 190}px`);
    piece.style.setProperty('--duration', `${2.6 + Math.random() * 1.2}s`);
    piece.style.setProperty('--delay', `${Math.random() * 0.35}s`);
    piece.style.setProperty('--rotation', `${Math.random() * 180}deg`);
    piece.style.setProperty('--color', celebrationColors[Math.floor(Math.random() * celebrationColors.length)]);
    burst.append(piece);
  }

  document.body.append(burst);
  window.setTimeout(() => burst.remove(), 4300);
}

async function startSongOnLoad() {
  try {
    await song.play();
  } catch {
    // Browsers may require a gesture before audio can start.
    label.textContent = 'اضغطي لتشغيل الأغنية';
    const retryAfterGesture = () => {
      document.removeEventListener('pointerdown', retryAfterGesture);
      document.removeEventListener('keydown', retryAfterGesture);
      song.play().catch(() => {});
    };
    document.addEventListener('pointerdown', retryAfterGesture, { once: true });
    document.addEventListener('keydown', retryAfterGesture, { once: true });
  }
}

toggle.addEventListener('click', toggleSong);
bigPlay.addEventListener('click', toggleSong);
song.addEventListener('play', () => setPlaying(true));
song.addEventListener('pause', () => setPlaying(false));
song.addEventListener('ended', () => setPlaying(false));

for (let burstIndex = 0; burstIndex < 5; burstIndex += 1) {
  window.setTimeout(launchCelebration, burstIndex * 3000);
}
startSongOnLoad();
