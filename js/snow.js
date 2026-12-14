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

  // 1. Предварительно рисуем 4 узора снежинок в кэш (спрайты) для максимальной производительности
  const spriteSize = 36;
  const sprites = [0, 1, 2, 3].map((type) => {
    const offscreen = document.createElement("canvas");
    offscreen.width = spriteSize;
    offscreen.height = spriteSize;
    const sCtx = offscreen.getContext("2d");

    const half = spriteSize / 2;
    const r = half - 3;

    sCtx.translate(half, half);
    sCtx.strokeStyle = "rgba(235, 248, 255, 0.92)";
    sCtx.fillStyle = "rgba(235, 248, 255, 0.92)";
    sCtx.lineCap = "round";
    sCtx.lineWidth = 1.6;

    if (type === 0) {
      // Классическая резная снежинка
      for (let i = 0; i < 6; i++) {
        sCtx.rotate(Math.PI / 3);
        sCtx.beginPath();
        sCtx.moveTo(0, 0);
        sCtx.lineTo(0, -r);
        sCtx.moveTo(0, -r * 0.45);
        sCtx.lineTo(-r * 0.28, -r * 0.68);
        sCtx.moveTo(0, -r * 0.45);
        sCtx.lineTo(r * 0.28, -r * 0.68);
        sCtx.moveTo(0, -r * 0.72);
        sCtx.lineTo(-r * 0.22, -r * 0.9);
        sCtx.moveTo(0, -r * 0.72);
        sCtx.lineTo(r * 0.22, -r * 0.9);
        sCtx.stroke();
      }
    } else if (type === 1) {
      // Кристалл с шестиугольником в центре
      sCtx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const hx = Math.cos(a) * (r * 0.42);
        const hy = Math.sin(a) * (r * 0.42);
        if (i === 0) sCtx.moveTo(hx, hy);
        else sCtx.lineTo(hx, hy);
      }
      sCtx.closePath();
      sCtx.stroke();

      for (let i = 0; i < 6; i++) {
        sCtx.rotate(Math.PI / 3);
        sCtx.beginPath();
        sCtx.moveTo(0, 0);
        sCtx.lineTo(0, -r);
        sCtx.moveTo(0, -r * 0.65);
        sCtx.lineTo(-r * 0.25, -r * 0.85);
        sCtx.moveTo(0, -r * 0.65);
        sCtx.lineTo(r * 0.25, -r * 0.85);
        sCtx.stroke();
      }
    } else if (type === 2) {
      // Ажурная снежинка с точками на лучах
      for (let i = 0; i < 6; i++) {
        sCtx.rotate(Math.PI / 3);
        sCtx.beginPath();
        sCtx.moveTo(0, 0);
        sCtx.lineTo(0, -r * 0.86);
        sCtx.moveTo(0, -r * 0.52);
        sCtx.lineTo(-r * 0.3, -r * 0.72);
        sCtx.moveTo(0, -r * 0.52);
        sCtx.lineTo(r * 0.3, -r * 0.72);
        sCtx.stroke();

        sCtx.beginPath();
        sCtx.arc(0, -r * 0.92, 1.5, 0, Math.PI * 2);
        sCtx.fill();
      }
    } else {
      // Двойная звезда (6 длинных + 6 коротких лучей)
      for (let i = 0; i < 6; i++) {
        sCtx.rotate(Math.PI / 3);
        sCtx.beginPath();
        sCtx.moveTo(0, 0);
        sCtx.lineTo(0, -r);
        sCtx.moveTo(0, -r * 0.58);
        sCtx.lineTo(-r * 0.24, -r * 0.78);
        sCtx.moveTo(0, -r * 0.58);
        sCtx.lineTo(r * 0.24, -r * 0.78);
        sCtx.stroke();

        sCtx.save();
        sCtx.rotate(Math.PI / 6);
        sCtx.beginPath();
        sCtx.moveTo(0, 0);
        sCtx.lineTo(0, -r * 0.52);
        sCtx.stroke();
        sCtx.restore();
      }
    }

    return offscreen;
  });

  // 2. Создаём снежинки с нормальной быстрой скоростью падения
  function createFlake() {
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 11 + 8, // Итоговый размер в пикселях (8–19 px)
      speedY: Math.random() * 1.8 + 1.1, // Вернули живую скорость падения
      swayOffset: Math.random() * Math.PI * 2,
      swaySpeed: Math.random() * 0.025 + 0.012,
      angle: Math.random() * Math.PI * 2,
      spinSpeed: (Math.random() - 0.5) * 0.04,
      sprite: sprites[Math.floor(Math.random() * sprites.length)],
      alpha: Math.random() * 0.45 + 0.5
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

  // 3. Быстрый цикл анимации через drawImage (без тормозов)
  function drawSnow() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];

      ctx.save();
      ctx.globalAlpha = f.alpha;
      ctx.translate(f.x, f.y);
      ctx.rotate(f.angle);
      ctx.drawImage(f.sprite, -f.size * 0.5, -f.size * 0.5, f.size, f.size);
      ctx.restore();

      f.y += f.speedY;
      f.swayOffset += f.swaySpeed;
      f.x += Math.sin(f.swayOffset) * 0.8;
      f.angle += f.spinSpeed;

      if (f.y > height + 20) {
        f.y = -20;
        f.x = Math.random() * width;
      }
      if (f.x > width + 20) f.x = -20;
      if (f.x < -20) f.x = width + 20;
    }

    ctx.globalAlpha = 1;
    requestAnimationFrame(drawSnow);
  }

  drawSnow();
}