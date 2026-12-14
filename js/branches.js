export function initBranches() {
  if (document.getElementById("ny-branches-canvas")) return;

  const canvas = document.createElement("canvas");
  canvas.id = "ny-branches-canvas";
  canvas.className = "branches-canvas";
  document.body.prepend(canvas);

  const ctx = canvas.getContext("2d");

  function seededRandom(seed) {
    const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  }

  function drawSageLeaf(x, y, angleDeg, length, width) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((angleDeg * Math.PI) / 180);

    ctx.fillStyle = "rgba(158, 188, 178, 0.42)";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(length * 0.45, -width, length, 0);
    ctx.quadraticCurveTo(length * 0.45, width, 0, 0);
    ctx.fill();

    ctx.strokeStyle = "rgba(120, 152, 142, 0.45)";
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(length * 0.92, 0);
    ctx.stroke();

    ctx.restore();
  }

  function drawBotanicalTwig(x, y, angleDeg, length, curveY, seedOffset = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((angleDeg * Math.PI) / 180);

    // 1. Тёмно-коричневый стебель
    ctx.strokeStyle = "#593a28";
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(length * 0.5, curveY, length, curveY * 0.25);
    ctx.stroke();

    // Блик вдоль коры
    ctx.strokeStyle = "rgba(145, 102, 74, 0.65)";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(2, -0.6);
    ctx.quadraticCurveTo(length * 0.5, curveY - 0.6, length * 0.95, curveY * 0.25 - 0.5);
    ctx.stroke();

    const needlePalette = [
      "#0b2118",
      "#112e22",
      "#173d2d",
      "#1f4f3b",
      "#2a634b",
      "#38755b"
    ];

    const step = 2.3;
    let idx = 0;

    for (let pos = 4; pos <= length; pos += step) {
      const p = pos / length;
      const sy = 2 * (1 - p) * p * curveY + p * p * (curveY * 0.25);

      [-1, 1].forEach((side) => {
        for (let layer = 0; layer < 2; layer++) {
          idx++;
          const r1 = seededRandom(seedOffset + idx * 1.3);
          const r2 = seededRandom(seedOffset + idx * 2.7);

          const baseLen = (1 - p * 0.35) * (layer === 0 ? 27 : 21);
          const needleLen = baseLen * (0.8 + r1 * 0.42);

          const spreadDeg = (38 - p * 16) + (r2 - 0.5) * 14;
          const rad = (spreadDeg * Math.PI) / 180;

          const ex = pos + Math.cos(rad) * needleLen;
          const ey = sy + side * Math.sin(rad) * needleLen;

          const ctrlX = pos + Math.cos(rad * 0.82) * (needleLen * 0.55);
          const ctrlY = sy + side * Math.sin(rad * 0.82) * (needleLen * 0.55);

          const colorIdx = Math.floor(r1 * needlePalette.length);
          ctx.strokeStyle = needlePalette[colorIdx];
          ctx.lineWidth = layer === 0 ? 1.45 : 1.15;
          ctx.lineCap = "round";

          ctx.beginPath();
          ctx.moveTo(pos, sy);
          ctx.quadraticCurveTo(ctrlX, ctrlY, ex, ey);
          ctx.stroke();

          // Снежный иней на кончиках некоторых иголок
          if (layer === 1 && r2 > 0.62) {
            ctx.strokeStyle = "rgba(240, 249, 255, 0.82)";
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            ctx.moveTo(ctrlX, ctrlY);
            ctx.lineTo(ex, ey);
            ctx.stroke();
          }
        }
      });

      // Небольшие пушистые комочки снега вдоль ветки
      const snowChance = seededRandom(seedOffset + pos * 4.1);
      if (snowChance > 0.72 && pos > 12 && pos < length - 8) {
        const snowY = sy - 3 - seededRandom(seedOffset + pos) * 5;
        const snowRx = 5 + seededRandom(seedOffset + pos * 2) * 6;
        const snowRy = 2.4 + seededRandom(seedOffset + pos * 3) * 1.8;

        ctx.fillStyle = "rgba(242, 250, 255, 0.78)";
        ctx.beginPath();
        ctx.ellipse(pos + 3, snowY, snowRx, snowRy, -0.15, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Пучок длинных иголок на кончике побега + лёгкий снежок на самом краю
    const tipY = curveY * 0.25;
    [-22, -13, -5, 3, 11, 20].forEach((deg, i) => {
      const r = seededRandom(seedOffset + i * 9.1);
      const len = 20 + r * 8;
      const rad = (deg * Math.PI) / 180;
      const tx = length + Math.cos(rad) * len;
      const ty = tipY + Math.sin(rad) * len;

      ctx.strokeStyle = needlePalette[(i + 1) % needlePalette.length];
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(length, tipY);
      ctx.quadraticCurveTo(
        length + Math.cos(rad) * len * 0.5,
        tipY + Math.sin(rad) * len * 0.5 - 1,
        tx,
        ty
      );
      ctx.stroke();

      // Лёгкий иней на кончиках
      if (i % 2 === 0) {
        ctx.strokeStyle = "rgba(242, 250, 255, 0.85)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(length + Math.cos(rad) * len * 0.58, tipY + Math.sin(rad) * len * 0.58);
        ctx.lineTo(tx, ty);
        ctx.stroke();
      }
    });

    ctx.restore();
  }

  function drawPineCluster(x, y, angleDeg, mainLen, scale, seed) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((angleDeg * Math.PI) / 180);
    ctx.scale(scale, scale);

    drawSageLeaf(mainLen * 0.22, 4, 34, 68, 10);
    drawSageLeaf(mainLen * 0.35, -3, -28, 62, 9);
    drawSageLeaf(mainLen * 0.55, 5, 26, 58, 8.5);
    drawSageLeaf(mainLen * 0.65, -2, -22, 52, 8);

    drawBotanicalTwig(0, 0, 0, mainLen, 8, seed);
    drawBotanicalTwig(mainLen * 0.24, 3, 32, mainLen * 0.58, 5, seed + 100);
    drawBotanicalTwig(mainLen * 0.34, 4, -26, mainLen * 0.48, -4, seed + 200);
    drawBotanicalTwig(mainLen * 0.56, 5, 25, mainLen * 0.46, 4, seed + 300);

    ctx.restore();
  }

  function render() {
    const dpr = window.devicePixelRatio || 1;
    const width = window.innerWidth;
    const height = 240;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const scale = width < 600 ? 0.58 : width < 1024 ? 0.82 : 1;

    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.38)";
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;

    // ЛЕВАЯ КОМПОЗИЦИЯ
    drawPineCluster(-15, 6, 14, 210, scale, 10);
    drawPineCluster(-18, 28, 68, 185, scale * 0.95, 40);
    drawPineCluster(95 * scale, -6, 8, 175, scale * 0.88, 70);

    // ЦЕНТРАЛЬНАЯ ВЕРХНЯЯ ВЕТКА
    if (width > 680) {
      drawPineCluster(width * 0.46, -12, 16, 185, scale * 0.85, 110);
      drawPineCluster(width * 0.52, -10, 158, 165, scale * 0.82, 140);
    }

    // ПРАВАЯ КОМПОЗИЦИЯ
    drawPineCluster(width + 15, 4, 166, 225, scale, 180);
    drawPineCluster(width + 18, 32, 106, 205, scale * 0.96, 220);
    drawPineCluster(width - 110 * scale, -8, 172, 180, scale * 0.88, 260);

    ctx.restore();
  }

  render();
  window.addEventListener("resize", render);
}