const song = document.getElementById('birthdaySong');
const toggle = document.getElementById('musicToggle');
const bigPlay = document.getElementById('bigPlay');
const label = document.getElementById('musicLabel');
const memoryVideo = document.getElementById('memoryVideo');
const videoFrame = document.getElementById('videoFrame');
const videoCenterPlay = document.getElementById('videoCenterPlay');
const videoPlayToggle = document.getElementById('videoPlayToggle');
const videoProgress = document.getElementById('videoProgress');
const videoCurrentTime = document.getElementById('videoCurrentTime');
const videoDuration = document.getElementById('videoDuration');
const videoVolume = document.getElementById('videoVolume');
const videoVolumeValue = document.getElementById('videoVolumeValue');
const celebrationColors = ['#d98691', '#e6b86e', '#f0d9d2', '#a95b72', '#fff7ef', '#c8a4a2'];
let resumeSongAfterVideo = false;

function setPlaying(playing) {
  toggle.setAttribute('aria-label', playing ? 'إيقاف الأغنية مؤقتًا' : 'تشغيل الأغنية');
  label.textContent = playing ? 'وقّفي الأغنية' : 'شغّلي أغنيتنا';
  bigPlay.classList.toggle('is-playing', playing);
  bigPlay.setAttribute('aria-label', playing ? 'إيقاف الأغنية مؤقتًا' : 'تشغيل الأغنية');
}

async function toggleSong() {
  if (!memoryVideo.paused) {
    resumeSongAfterVideo = false;
    memoryVideo.pause();
  }
  if (song.paused) {
    try { await song.play(); } catch { label.textContent = 'اضغطي للتشغيل'; }
  } else {
    song.pause();
  }
}

function setVideoPlaying(playing) {
  videoPlayToggle.classList.toggle('is-playing', playing);
  videoPlayToggle.setAttribute('aria-label', playing ? 'إيقاف الفيديو مؤقتًا' : 'تشغيل الفيديو');
  videoFrame.classList.toggle('is-playing', playing);
  videoCenterPlay.setAttribute('aria-label', playing ? 'الفيديو يعمل' : 'تشغيل الفيديو');
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return '--:--';
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.floor(seconds % 60).toString().padStart(2, '0');
  return `${minutes}:${remainder}`;
}

function updateVideoProgress() {
  const duration = memoryVideo.duration;
  videoCurrentTime.textContent = formatTime(memoryVideo.currentTime);
  videoDuration.textContent = formatTime(duration);
  videoProgress.value = Number.isFinite(duration) && duration > 0
    ? String((memoryVideo.currentTime / duration) * 100)
    : '0';
  videoProgress.style.setProperty('--range-fill', `${videoProgress.value}%`);
}

async function toggleVideo() {
  if (memoryVideo.paused) {
    try { await memoryVideo.play(); } catch { setVideoPlaying(false); }
  } else {
    memoryVideo.pause();
  }
}

function finishVideoPlayback() {
  setVideoPlaying(false);
  if (resumeSongAfterVideo) {
    resumeSongAfterVideo = false;
    song.play().catch(() => { label.textContent = 'اضغطي لتشغيل الأغنية'; });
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
memoryVideo.volume = 1;
videoVolume.style.setProperty('--range-fill', '100%');
videoVolume.addEventListener('input', () => {
  memoryVideo.volume = Number(videoVolume.value) / 100;
  videoVolume.style.setProperty('--range-fill', `${videoVolume.value}%`);
  videoVolumeValue.value = `${videoVolume.value}%`;
  videoVolumeValue.textContent = `${videoVolume.value}%`;
});
videoPlayToggle.addEventListener('click', toggleVideo);
videoCenterPlay.addEventListener('click', toggleVideo);
videoProgress.addEventListener('input', () => {
  videoProgress.style.setProperty('--range-fill', `${videoProgress.value}%`);
  if (Number.isFinite(memoryVideo.duration) && memoryVideo.duration > 0) {
    memoryVideo.currentTime = (Number(videoProgress.value) / 100) * memoryVideo.duration;
    videoCurrentTime.textContent = formatTime(memoryVideo.currentTime);
  }
});
memoryVideo.addEventListener('loadedmetadata', updateVideoProgress);
memoryVideo.addEventListener('durationchange', updateVideoProgress);
memoryVideo.addEventListener('timeupdate', updateVideoProgress);
memoryVideo.addEventListener('play', () => {
  setVideoPlaying(true);
  resumeSongAfterVideo = !song.paused;
  if (resumeSongAfterVideo) song.pause();
});
memoryVideo.addEventListener('pause', finishVideoPlayback);
memoryVideo.addEventListener('ended', finishVideoPlayback);

for (let burstIndex = 0; burstIndex < 5; burstIndex += 1) {
  window.setTimeout(launchCelebration, burstIndex * 3000);
}
startSongOnLoad();
