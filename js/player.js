export function initPlayer() {
  const audioPlayer = document.getElementById("audioPlayer");
  const currentTrackTitle = document.getElementById("currentTrackTitle");
  const playlistEl = document.getElementById("playlist");
  const playPauseBtn = document.getElementById("playPauseBtn");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const trackUpload = document.getElementById("trackUpload");

  // Стартовый плейлист: укажите здесь имена ваших файлов из папки music/
  const tracks = [
    {
      title: "Новогодний трек 1",
      type: "file",
      url: "music/track1.mp3"
    },
    {
      title: "Новогодний трек 2",
      type: "file",
      url: "music/track2.mp3"
    },
    {
      title: "Jingle Bells (Встроенная мелодия)",
      type: "synth",
      notes: [
        [329.63, 0.25], [329.63, 0.25], [329.63, 0.5],
        [329.63, 0.25], [329.63, 0.25], [329.63, 0.5],
        [329.63, 0.25], [392.00, 0.25], [261.63, 0.35], [293.66, 0.15], [329.63, 0.8],
        [349.23, 0.25], [349.23, 0.25], [349.23, 0.35], [349.23, 0.15],
        [349.23, 0.25], [329.63, 0.25], [329.63, 0.25], [329.63, 0.25],
        [329.63, 0.25], [293.66, 0.25], [293.66, 0.25], [329.63, 0.25], [293.66, 0.5], [392.00, 0.5]
      ]
    }
  ];

  let currentIndex = 0;
  let audioCtx = null;
  let synthTimeout = null;
  let isSynthPlaying = false;

  function stopSynth() {
    isSynthPlaying = false;
    clearTimeout(synthTimeout);
  }

  function playSynthMelody(notes, step = 0) {
    if (!isSynthPlaying) return;
    if (step >= notes.length) {
      loadTrack(currentIndex + 1, true);
      return;
    }

    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }

    const [freq, duration] = notes[step];
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

    gain.gain.setValueAtTime(0.18, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration * 0.95);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + duration * 0.95);

    synthTimeout = setTimeout(() => {
      playSynthMelody(notes, step + 1);
    }, duration * 1000);
  }

  function updatePlayButton(playing) {
    playPauseBtn.textContent = playing ? "⏸ Пауза" : "▶ Играть";
  }

  function renderPlaylist() {
    playlistEl.innerHTML = "";
    tracks.forEach((track, index) => {
      const li = document.createElement("li");
      li.textContent = (index + 1) + ". " + track.title;
      if (index === currentIndex) li.classList.add("active");
      li.addEventListener("click", () => loadTrack(index, true));
      playlistEl.appendChild(li);
    });
  }

  function loadTrack(index, autoPlay = false) {
    if (tracks.length === 0) return;
    stopSynth();
    audioPlayer.pause();

    currentIndex = (index + tracks.length) % tracks.length;
    const track = tracks[currentIndex];
    currentTrackTitle.textContent = track.title;
    renderPlaylist();

    if (track.type === "file") {
      audioPlayer.classList.remove("hidden");
      audioPlayer.src = track.url;
      if (autoPlay) {
        audioPlayer.play()
          .then(() => updatePlayButton(true))
          .catch(() => {
            currentTrackTitle.textContent = "⚠️ Файл не найден: " + track.url;
            updatePlayButton(false);
          });
      } else {
        updatePlayButton(false);
      }
    } else {
      audioPlayer.classList.add("hidden");
      audioPlayer.removeAttribute("src");
      if (autoPlay) {
        isSynthPlaying = true;
        updatePlayButton(true);
        playSynthMelody(track.notes, 0);
      } else {
        updatePlayButton(false);
      }
    }
  }

  playPauseBtn.addEventListener("click", () => {
    const track = tracks[currentIndex];
    if (track.type === "file") {
      if (audioPlayer.paused) {
        audioPlayer.play()
          .then(() => updatePlayButton(true))
          .catch(() => {
            currentTrackTitle.textContent = "⚠️ Не удалось открыть: " + track.url;
          });
      } else {
        audioPlayer.pause();
        updatePlayButton(false);
      }
    } else {
      if (isSynthPlaying) {
        stopSynth();
        updatePlayButton(false);
      } else {
        isSynthPlaying = true;
        updatePlayButton(true);
        playSynthMelody(track.notes, 0);
      }
    }
  });

  audioPlayer.addEventListener("play", () => updatePlayButton(true));
  audioPlayer.addEventListener("pause", () => updatePlayButton(false));
  audioPlayer.addEventListener("ended", () => loadTrack(currentIndex + 1, true));

  prevBtn.addEventListener("click", () => loadTrack(currentIndex - 1, true));
  nextBtn.addEventListener("click", () => loadTrack(currentIndex + 1, true));

  // Добавление пользовательских файлов с устройства в текущий сеанс
  trackUpload.addEventListener("change", (event) => {
    const files = Array.from(event.target.files);
    if (!files.length) return;

    const firstNewIndex = tracks.length;
    files.forEach((file) => {
      const objectUrl = URL.createObjectURL(file);
      tracks.push({
        title: file.name.replace(/\.[^/.]+$/, ""),
        type: "file",
        url: objectUrl
      });
    });

    loadTrack(firstNewIndex, true);
    trackUpload.value = "";
  });

  loadTrack(0, false);
}