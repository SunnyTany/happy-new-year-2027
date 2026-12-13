export function initTimer() {
  const targetDate = new Date(2027, 0, 1, 0, 0, 0).getTime();
  const titleEl = document.getElementById("title");
  const timerEl = document.getElementById("timer");
  const daysEl = document.getElementById("days");
  const hoursEl = document.getElementById("hours");
  const minutesEl = document.getElementById("minutes");
  const secondsEl = document.getElementById("seconds");
  const clockEl = document.getElementById("current-clock");

  function updateClock() {
    if (!clockEl) return;
    const now = new Date();
    clockEl.textContent = now.toLocaleTimeString("ru-RU", {
      timeZone: "Europe/Prague",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
  }

  function updateTimer() {
    updateClock();

    const diff = targetDate - Date.now();
    if (diff <= 0) {
      if (titleEl) titleEl.textContent = "С Новым 2027 годом! 🎉";
      if (timerEl) timerEl.style.display = "none";
      return;
    }

    if (daysEl) {
      daysEl.textContent = String(Math.floor(diff / (1000 * 60 * 60 * 24))).padStart(2, "0");
    }
    if (hoursEl) {
      hoursEl.textContent = String(Math.floor((diff / (1000 * 60 * 60)) % 24)).padStart(2, "0");
    }
    if (minutesEl) {
      minutesEl.textContent = String(Math.floor((diff / 1000 / 60) % 60)).padStart(2, "0");
    }
    if (secondsEl) {
      secondsEl.textContent = String(Math.floor((diff / 1000) % 60)).padStart(2, "0");
    }
  }

  setInterval(updateTimer, 1000);
  updateTimer();
}