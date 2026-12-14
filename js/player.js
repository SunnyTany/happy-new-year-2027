export function initPlayer() {
  const audioPlayer = document.getElementById("audioPlayer");
  const currentTrackTitle = document.getElementById("currentTrackTitle");
  const playlistEl = document.getElementById("playlist");
  const playPauseBtn = document.getElementById("playPauseBtn");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const trackUpload = document.getElementById("trackUpload");

  audioPlayer.preload = "metadata";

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
      number: num,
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

  function decodeID3Text(bytes) {
    if (!bytes || bytes.length < 2) return "";
    const encoding = bytes[0];
    const data = bytes.slice(1);
    let text = "";

    try {
      if (encoding === 1 || encoding === 2) {
        text = new TextDecoder("utf-16").decode(data);
      } else if (encoding === 3) {
        text = new TextDecoder("utf-8").decode(data);
      } else {
        text = new TextDecoder("windows-1251").decode(data);
      }
    } catch (e) {
      text = new TextDecoder("utf-8", { fatal: false }).decode(data);
    }

    return text.replace(/\0/g, "").trim();
  }

  function parseID3v2(buffer) {
    const view = new DataView(buffer);
    if (
      buffer.byteLength < 10 ||
      view.getUint8(0) !== 0x49 ||
      view.getUint8(1) !== 0x44 ||
      view.getUint8(2) !== 0x33
    ) {
      return null;
    }

    const version = view.getUint8(3);
    const tagSize =
      ((view.getUint8(6) & 0x7f) << 21) |
      ((view.getUint8(7) & 0x7f) << 14) |
      ((view.getUint8(8) & 0x7f) << 7) |
      (view.getUint8(9) & 0x7f);

    const limit = Math.min(buffer.byteLength, tagSize + 10);
    let offset = 10;
    let title = "";
    let artist = "";

    while (offset + 10 <= limit) {
      const frameId = String.fromCharCode(
        view.getUint8(offset),
        view.getUint8(offset + 1),
        view.getUint8(offset + 2),
        view.getUint8(offset + 3)
      );

      if (!/^[A-Z0-9]{4}$/.test(frameId)) break;

      const frameSize =
        version === 4
          ? ((view.getUint8(offset + 4) & 0x7f) << 21) |
            ((view.getUint8(offset + 5) & 0x7f) << 14) |
            ((view.getUint8(offset + 6) & 0x7f) << 7) |
            (view.getUint8(offset + 7) & 0x7f)
          : view.getUint32(offset + 4);

      if (frameSize <= 0 || offset + 10 + frameSize > limit) break;

      const frameData = new Uint8Array(buffer, offset + 10, frameSize);
      if (frameId === "TIT2") title = decodeID3Text(frameData);
      if (frameId === "TPE1") artist = decodeID3Text(frameData);

      if (title && artist) break;
      offset += 10 + frameSize;
    }

    return title || artist ? { title, artist } : null;
  }

  async function readTrackMetadata(track, shouldRender = true) {
    if (!track || track.tagsLoaded) return;
    track.tagsLoaded = true;

    try {
      const response = await fetch(track.url, {
        headers: { Range: "bytes=0-131071" }
      });
      if (!response.ok) return;

      const buffer = await response.arrayBuffer();
      const tags = parseID3v2(buffer);

      if (tags) {
        if (tags.artist && tags.title) {
          track.title = `${tags.artist} — ${tags.title}`;
        } else if (tags.title) {
          track.title = tags.title;
        }

        if (tracks[currentIndex] === track) {
          currentTrackTitle.textContent = `${track.number}. ${track.title}`;
        }
        if (shouldRender) {
          renderPlaylist();
        }
      }
    } catch (e) {}
  }

  async function preloadAllMetadata() {
    const batchSize = 5;
    for (let i = 0; i < originalTracks.length; i += batchSize) {
      const batch = originalTracks.slice(i, i + batchSize);
      await Promise.all(batch.map((track) => readTrackMetadata(track, false)));
      renderPlaylist();
    }
  }

  function updatePlayButton(playing) {
    if (playPauseBtn) {
      playPauseBtn.textContent = playing ? "⏸ Пауза" : "▶ Играть";
    }
  }

  function renderPlaylist() {
    const prevScroll = playlistEl.scrollTop;
    playlistEl.innerHTML = "";

    tracks.forEach((track, index) => {
      const li = document.createElement("li");
      li.textContent = `${track.number}. ${track.title}`;
      if (index === currentIndex) {
        li.classList.add("active");
      }
      li.addEventListener("click", () => loadTrack(index, true));
      playlistEl.appendChild(li);
    });

    playlistEl.scrollTop = prevScroll;
  }

  function loadTrack(index, autoPlay = false) {
    if (tracks.length === 0) return;
    audioPlayer.pause();

    currentIndex = (index + tracks.length) % tracks.length;
    const track = tracks[currentIndex];
    currentTrackTitle.textContent = `${track.number}. ${track.title}`;
    renderPlaylist();

    const activeLi = playlistEl.querySelector("li.active");
    if (activeLi) {
      activeLi.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }

    readTrackMetadata(track, true);

    audioPlayer.classList.remove("hidden");
    audioPlayer.src = track.url;

    if (autoPlay) {
      audioPlayer.play()
        .then(() => {
          currentTrackTitle.textContent = `${track.number}. ${track.title}`;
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

  shuffleBtn.addEventListener("click", () => {
    const currentTrack = tracks[currentIndex];

    if (!isShuffled) {
      isShuffled = true;
      const restTracks = originalTracks.filter((t) => t !== currentTrack);
      for (let i = restTracks.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [restTracks[i], restTracks[j]] = [restTracks[j], restTracks[i]];
      }
      tracks = [currentTrack, ...restTracks];
      currentIndex = 0;
    } else {
      isShuffled = false;
      tracks = [...originalTracks];
      const restoredIndex = tracks.indexOf(currentTrack);
      currentIndex = restoredIndex !== -1 ? restoredIndex : 0;
    }

    updateShuffleButtonUI();
    renderPlaylist();

    const activeLi = playlistEl.querySelector("li.active");
    if (activeLi) {
      activeLi.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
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
        number: originalTracks.length + 1,
        title: file.name.replace(/\.[^/.]+$/, ""),
        url: objectUrl,
        tagsLoaded: false
      };
      originalTracks.push(newTrack);
      tracks.push(newTrack);
      readTrackMetadata(newTrack, true);
    });

    loadTrack(firstNewIndex, true);
    trackUpload.value = "";
  });

  updateShuffleButtonUI();
  loadTrack(0, false);
  preloadAllMetadata();
}