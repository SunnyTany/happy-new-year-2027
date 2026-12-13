export function initPlayer() {
  const audioPlayer = document.getElementById("audioPlayer");
  const currentTrackTitle = document.getElementById("currentTrackTitle");
  const playlistEl = document.getElementById("playlist");
  const playPauseBtn = document.getElementById("playPauseBtn");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const trackUpload = document.getElementById("trackUpload");

  audioPlayer.preload = "metadata";

  // Удаляем дубликат кнопки, если он был в HTML, и создаем управляемую кнопку
  const existingBtn = document.getElementById("shuffleBtn");
  if (existingBtn) existingBtn.remove();

  const shuffleBtn = document.createElement("button");
  shuffleBtn.type = "button";
  shuffleBtn.id = "shuffleBtn";
  shuffleBtn.className = "btn-secondary";
  if (nextBtn && nextBtn.parentElement) {
    nextBtn.insertAdjacentElement("afterend", shuffleBtn);
  }

  const totalTracks = 80;
  const originalTracks = Array.from({ length: totalTracks }, (_, index) => {
    const num = index + 1;
    return {
      title: `Трек №${num}`,
      url: `music/track${num}.mp3`,
      tagsLoaded: false
    };
  });

  let tracks = [...originalTracks];
  let currentIndex = 0;
  let isShuffled = false;

  function updateShuffleButtonUI() {
    if (isShuffled) {
      shuffleBtn.textContent = "🔁";
      shuffleBtn.title = "Вернуть по порядку";
      shuffleBtn.classList.add("is-shuffled");
    } else {
      shuffleBtn.textContent = "🔀";
      shuffleBtn.title = "Перемешать плейлист";
      shuffleBtn.classList.remove("is-shuffled");
    }
  }

  async function readTrackMetadata(track) {
    if (!track || track.tagsLoaded || !window.jsmediatags) return;
    track.tagsLoaded = true;

    try {
      const response = await fetch(track.url);
      if (!response.ok) return;

      const blob = await response.blob();
      window.jsmediatags.read(blob, {
        onSuccess: (tag) => {
          const { title, artist } = tag.tags;
          if (artist && title) {
            track.title = `${artist} — ${title}`;
          } else if (title) {
            track.title = title;
          }

          if (tracks[currentIndex] === track) {
            currentTrackTitle.textContent = track.title;
          }
          renderPlaylist();
        },
        onError: () => {}
      });
    } catch (e) {}
  }

  function updatePlayButton(playing) {
    if (playPauseBtn) {
      playPauseBtn.textContent = playing ? "⏸ Пауза" : "▶ Играть";
    }
  }

  function renderPlaylist() {
    playlistEl.innerHTML = "";
    tracks.forEach((track, index) => {
      const li = document.createElement("li");
      li.textContent = `${index + 1}. ${track.title}`;
      if (index === currentIndex) {
        li.classList.add("active");
        setTimeout(() => li.scrollIntoView({ block: "nearest", behavior: "smooth" }), 50);
      }
      li.addEventListener("click", () => loadTrack(index, true));
      playlistEl.appendChild(li);
    });
  }

  function loadTrack(index, autoPlay = false) {
    if (tracks.length === 0) return;
    audioPlayer.pause();

    currentIndex = (index + tracks.length) % tracks.length;
    const track = tracks[currentIndex];
    currentTrackTitle.textContent = track.title;
    renderPlaylist();
    readTrackMetadata(track);

    audioPlayer.classList.remove("hidden");
    audioPlayer.src = track.url;

    if (autoPlay) {
      audioPlayer.play()
        .then(() => {
          currentTrackTitle.textContent = track.title;
          updatePlayButton(true);
        })
        .catch(() => {
          currentTrackTitle.textContent = `⚠️ Не найден файл: ${track.url}`;
          updatePlayButton(false);
        });
    } else {
      updatePlayButton(false);
    }
  }

  // Переключение режимов без обрыва текущего трека
  shuffleBtn.addEventListener("click", () => {
    const currentTrack = tracks[currentIndex];

    if (!isShuffled) {
      isShuffled = true;
      // Берем все треки кроме текущего и перемешиваем их
      const restTracks = originalTracks.filter((t) => t !== currentTrack);
      for (let i = restTracks.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [restTracks[i], restTracks[j]] = [restTracks[j], restTracks[i]];
      }
      // Ставим текущий играющий трек первым, за ним — перемешанные
      tracks = [currentTrack, ...restTracks];
      currentIndex = 0;
    } else {
      isShuffled = false;
      // Возвращаем исходный порядок
      tracks = [...originalTracks];
      const restoredIndex = tracks.indexOf(currentTrack);
      currentIndex = restoredIndex !== -1 ? restoredIndex : 0;
    }

    updateShuffleButtonUI();
    renderPlaylist();
  });

  playPauseBtn.addEventListener("click", () => {
    if (audioPlayer.paused) {
      audioPlayer.play()
        .then(() => updatePlayButton(true))
        .catch(() => {
          currentTrackTitle.textContent = `⚠️ Не удалось открыть: ${tracks[currentIndex].url}`;
        });
    } else {
      audioPlayer.pause();
      updatePlayButton(false);
    }
  });

  audioPlayer.addEventListener("play", () => updatePlayButton(true));
  audioPlayer.addEventListener("pause", () => updatePlayButton(false));
  audioPlayer.addEventListener("ended", () => loadTrack(currentIndex + 1, true));

  prevBtn.addEventListener("click", () => loadTrack(currentIndex - 1, true));
  nextBtn.addEventListener("click", () => loadTrack(currentIndex + 1, true));

  trackUpload.addEventListener("change", (event) => {
    const files = Array.from(event.target.files);
    if (!files.length) return;

    const firstNewIndex = tracks.length;
    files.forEach((file) => {
      const objectUrl = URL.createObjectURL(file);
      const newTrack = {
        title: file.name.replace(/\.[^/.]+$/, ""),
        url: objectUrl,
        tagsLoaded: false
      };
      originalTracks.push(newTrack);
      tracks.push(newTrack);
      readTrackMetadata(newTrack);
    });

    loadTrack(firstNewIndex, true);
    trackUpload.value = "";
  });

  updateShuffleButtonUI();
  loadTrack(0, false);
}