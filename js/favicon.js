export function initFavicon() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");

  // Тёмно-синий скругленный фон
  ctx.fillStyle = "#072fd1";
  ctx.beginPath();
  ctx.roundRect(0, 0, 64, 64, 16);
  ctx.fill();

  // Золотая новогодняя звезда
  ctx.fillStyle = "#ffe066";
  ctx.beginPath();
  const spikes = 5;
  const outerRadius = 25;
  const innerRadius = 11;
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;

  ctx.moveTo(32, 32 - outerRadius);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(32 + Math.cos(rot) * outerRadius, 32 + Math.sin(rot) * outerRadius);
    rot += step;
    ctx.lineTo(32 + Math.cos(rot) * innerRadius, 32 + Math.sin(rot) * innerRadius);
    rot += step;
  }
  ctx.closePath();
  ctx.fill();

  // Ледяные искры по углам
  ctx.fillStyle = "#74c0fc";
  ctx.beginPath();
  ctx.arc(50, 14, 3, 0, Math.PI * 2);
  ctx.arc(14, 16, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Устанавливаем готовую PNG-иконку во вкладку браузера
  let link = document.querySelector("link[rel*='icon']");
  if (!link) {
    link = document.createElement("link");
    link.rel = "icon";
    document.head.appendChild(link);
  }
  link.type = "image/png";
  link.href = canvas.toDataURL("image/png");
}