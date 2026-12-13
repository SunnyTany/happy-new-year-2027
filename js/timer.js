export function initTimer() {
  const targetDate = new Date(2027, 0, 1, 0, 0, 0).getTime();
  const titleEl = document.getElementById("title");
  const timerEl = document.getElementById("timer");
  const daysEl = document.getElementById("days");
  const hoursEl = document.getElementById("hours");
  const minutesEl = document.getElementById("minutes");
  const secondsEl = document.getElementById("seconds");

  function updateTimer() {
    const diff = targetDate - Date.now();
    if (diff <= 0) {
      titleEl.textContent = "С Новым 2027 годом! 🎉";
      timerEl.style.display = "none";
      clearInterval(timerInterval);
      return;
    }

    daysEl.textContent = String(Math.floor(diff / (1000 * 60 * 60 * 24))).padStart(2, "0");
    hoursEl.textContent = String(Math.floor((diff / (1000 * 60 * 60)) % 24)).padStart(2, "0");
    minutesEl.textContent = String(Math.floor((diff / 1000 / 60) % 60)).padStart(2, "0");
    secondsEl.textContent = String(Math.floor((diff / 1000) % 60)).padStart(2, "0");
  }

  const timerInterval = setInterval(updateTimer, 1000);
  updateTimer();
}