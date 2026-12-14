export function initGarland() {
  if (document.getElementById("ny-garland")) return;

  const svgNS = document.createElement("div").namespaceURI.replace("1999/xhtml", "2000/svg");

  const wrapper = document.createElement("div");
  wrapper.id = "ny-garland";
  wrapper.className = "garland-wrapper";

  const svg = document.createElementNS(svgNS, "svg");
  svg.classList.add("garland-svg");

  const shapes = [
    {
      name: "Капля",
      d: "M 0,5 C 5,9 6,16 6,19 A 6,6 0 1,1 -6,19 C -6,16 -5,9 0,5 Z"
    },
    {
      name: "Шар",
      d: "M 0,6 A 7.5,7.5 0 1,1 0,21 A 7.5,7.5 0 1,1 0,6 Z"
    },
    {
      name: "Звезда",
      d: "M 0,5 L 2.5,11 L 9,11.5 L 4,16 L 5.5,22.5 L 0,19 L -5.5,22.5 L -4,16 L -9,11.5 L -2.5,11 Z"
    },
    {
      name: "Кристалл",
      d: "M 0,5 L 6.5,14 L 0,23 L -6.5,14 Z"
    }
  ];

  const palettes = [
    {
      name: "Классика",
      colors: ["#74c0fc", "#ffe066", "#63e6be", "#ff8787"]
    },
    {
      name: "Лёд и золото",
      colors: ["#74c0fc", "#ffe066", "#a5d8ff", "#ffd43b"]
    },
    {
      name: "Тёплый свет",
      colors: ["#ffe066", "#ffd43b", "#ffa94d", "#fff3bf"]
    },
    {
      name: "Зимний неон",
      colors: ["#74c0fc", "#b197fc", "#63e6be", "#f783ac"]
    }
  ];

  const modes = [
    { id: "alternate", name: "Мерцание", interval: 1200 },
    { id: "wave", name: "Волна", interval: 220 },
    { id: "all", name: "Горит всё", interval: 1500 },
    { id: "off", name: "Выкл", interval: 1000 }
  ];

  let shapeIndex = 0;
  let paletteIndex = 0;
  let modeIndex = 0;
  let step = 0;
  let timerId = null;
  let bulbs = [];

  // Перестраиваем провод и фонарики под реальную ширину экрана без искажения пропорций
  function buildGarland() {
    svg.innerHTML = "";
    bulbs = [];

    const width = window.innerWidth;
    const height = 85;
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);

    // Адаптивное число лампочек: на телефоне 9–11 шт., на широком мониторе до 22 шт.
    const bulbsCount = Math.max(8, Math.min(22, Math.floor(width / 55)));
    const wavesCount = Math.max(2, Math.round(width / 320));
    const segmentWidth = width / wavesCount;

    // Строим плавный провисающий провод строго в реальных пикселях
    let wireD = "M 0,8 ";
    for (let w = 0; w < wavesCount; w++) {
      const x1 = w * segmentWidth + segmentWidth * 0.5;
      const y1 = 30;
      const x2 = (w + 1) * segmentWidth;
      const y2 = 10;
      wireD += `Q ${x1.toFixed(1)},${y1} ${x2.toFixed(1)},${y2} `;
    }

    const wire = document.createElementNS(svgNS, "path");
    wire.setAttribute("d", wireD.trim());
    wire.setAttribute("fill", "none");
    wire.setAttribute("stroke", "rgba(10, 18, 30, 0.92)");
    wire.setAttribute("stroke-width", "2.6");
    svg.appendChild(wire);

    for (let i = 0; i < bulbsCount; i++) {
      const t = (i + 0.5) / bulbsCount;
      const x = t * width;
      const wave = Math.abs(Math.sin(t * Math.PI * wavesCount));
      const y = 9 + wave * 11;

      const group = document.createElementNS(svgNS, "g");
      group.setAttribute("transform", `translate(${x.toFixed(1)}, ${y.toFixed(1)})`);

      const cap = document.createElementNS(svgNS, "rect");
      cap.setAttribute("x", "-3.5");
      cap.setAttribute("y", "0");
      cap.setAttribute("width", "7");
      cap.setAttribute("height", "6");
      cap.setAttribute("rx", "1.5");
      cap.setAttribute("fill", "#1c2b3d");

      const bulb = document.createElementNS(svgNS, "path");
      bulb.setAttribute("d", shapes[shapeIndex].d);
      bulb.classList.add("garland-bulb");

      group.appendChild(cap);
      group.appendChild(bulb);
      svg.appendChild(group);
      bulbs.push(bulb);
    }

    applyPalette();
    renderLights();
  }

  wrapper.appendChild(svg);
  document.body.appendChild(wrapper);

  // Панель управления
  const controls = document.createElement("div");
  controls.className = "garland-controls";

  const shapeBtn = document.createElement("button");
  shapeBtn.type = "button";
  shapeBtn.className = "garland-btn";

  const colorBtn = document.createElement("button");
  colorBtn.type = "button";
  colorBtn.className = "garland-btn";

  const modeBtn = document.createElement("button");
  modeBtn.type = "button";
  modeBtn.className = "garland-btn";

  controls.append(shapeBtn, colorBtn, modeBtn);
  document.body.appendChild(controls);

  function applyShape() {
    const currentShape = shapes[shapeIndex];
    shapeBtn.textContent = `💡 ${currentShape.name}`;
    bulbs.forEach((bulb) => {
      bulb.setAttribute("d", currentShape.d);
    });
  }

  function applyPalette() {
    const currentPalette = palettes[paletteIndex];
    colorBtn.textContent = `🎨 ${currentPalette.name}`;
    bulbs.forEach((bulb, index) => {
      const color = currentPalette.colors[index % currentPalette.colors.length];
      bulb.setAttribute("fill", color);
      bulb.style.color = color;
    });
  }

  function renderLights() {
    const currentMode = modes[modeIndex].id;

    bulbs.forEach((bulb, index) => {
      let isLit = false;

      if (currentMode === "alternate") {
        isLit = (index + step) % 2 === 0;
      } else if (currentMode === "wave") {
        const activePos = step % bulbs.length;
        const dist = Math.abs(index - activePos);
        isLit = dist <= 1;
      } else if (currentMode === "all") {
        isLit = true;
      }

      bulb.classList.toggle("is-lit", isLit);
      bulb.classList.toggle("is-dim", !isLit);
    });

    step++;
  }

  function startMode() {
    clearInterval(timerId);
    step = 0;
    modeBtn.textContent = `✨ ${modes[modeIndex].name}`;
    renderLights();
    timerId = setInterval(renderLights, modes[modeIndex].interval);
  }

  shapeBtn.addEventListener("click", () => {
    shapeIndex = (shapeIndex + 1) % shapes.length;
    applyShape();
  });

  colorBtn.addEventListener("click", () => {
    paletteIndex = (paletteIndex + 1) % palettes.length;
    applyPalette();
  });

  modeBtn.addEventListener("click", () => {
    modeIndex = (modeIndex + 1) % modes.length;
    startMode();
  });

  buildGarland();
  applyShape();
  startMode();

  window.addEventListener("resize", buildGarland);
}