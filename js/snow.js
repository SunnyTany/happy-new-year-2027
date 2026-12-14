export function initSnow() {
  const canvas = document.getElementById("snow");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const snowRange = document.getElementById("snowRange");
  const snowCountLabel = document.getElementById("snowCount");

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener("resize", () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  function createFlake() {
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 3 + 1,
      d: Math.random() * 1.2 + 0.4
    };
  }

  let flakes = Array.from({ length: Number(snowRange ? snowRange.value : 80) }, createFlake);

  if (snowRange) {
    snowRange.addEventListener("input", () => {
      const targetCount = Number(snowRange.value);
      if (snowCountLabel) snowCountLabel.textContent = targetCount;

      if (targetCount > flakes.length) {
        const diff = targetCount - flakes.length;
        for (let i = 0; i < diff; i++) flakes.push(createFlake());
      } else if (targetCount < flakes.length) {
        flakes.length = targetCount;
      }
    });
  }

  function drawSnow() {
    ctx.clearRect(0, 0, width, height);
    if (flakes.length > 0) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
      ctx.beginPath();
      for (const f of flakes) {
        ctx.moveTo(f.x, f.y);
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      }
      ctx.fill();

      for (const f of flakes) {
        f.y += f.d;
        f.x += Math.sin(f.y * 0.01) * 0.5;
        if (f.y > height) {
          f.y = -5;
          f.x = Math.random() * width;
        }
      }
    }
    requestAnimationFrame(drawSnow);
  }

  drawSnow();
}