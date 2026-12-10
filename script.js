const subgroups = [
  { name: "A — Базова", course: "I", n: 20, physical: 58, baseline: 54, color: "#9ab0bf" },
  { name: "B — Середня", course: "I", n: 20, physical: 66, baseline: 61, color: "#75a8bd" },
  { name: "C — Висока", course: "II", n: 20, physical: 74, baseline: 68, color: "#4f91a9" },
  { name: "D — Базова", course: "III", n: 20, physical: 62, baseline: 57, color: "#6e93a6" },
  { name: "E — Середня", course: "III", n: 20, physical: 71, baseline: 64, color: "#4e889f" },
  { name: "F — Висока", course: "IV", n: 20, physical: 79, baseline: 72, color: "#397993" }
];

const slider = document.getElementById("stressSlider");
const stressValue = document.getElementById("stressValue");
const resilienceValue = document.getElementById("resilienceValue");
const gainValue = document.getElementById("gainValue");
const gainNote = document.getElementById("gainNote");
const zoneBox = document.getElementById("zoneBox");
const zoneName = document.getElementById("zoneName");
const zoneIcon = document.getElementById("zoneIcon");
const resetButton = document.getElementById("resetButton");
const canvas = document.getElementById("effectChart");
const ctx = canvas.getContext("2d");

function calculateEffect(percent) {
  if (percent <= 40) {
    return 60 + percent * 0.3;
  }
  if (percent <= 50) {
    return 72 - (percent - 40) * 0.1;
  }
  return 71 - Math.pow(percent - 50, 1.25) * 0.46;
}

function subgroupForecast(percent, subgroup) {
  const effect = calculateEffect(percent) - 60;
  return Math.min(100, subgroup.baseline + effect * (0.75 + subgroup.physical / 400));
}

function getZone(percent) {
  if (percent < 20) return { name: "Недостатній тренувальний вплив", cls: "low", icon: "down" };
  if (percent <= 45) return { name: "Оптимальна адаптація", cls: "", icon: "check" };
  if (percent <= 50) return { name: "Переходова зона", cls: "low", icon: "up" };
  return { name: "Ризик кумулятивної перевтоми", cls: "warning", icon: "warn" };
}

function iconFor(type) {
  if (type === "warn") return '<svg viewBox="0 0 24 24"><path d="M12 9v4M12 17h.01M10.3 3.7 2.6 17a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 3.7a2 2 0 0 0-3.4 0Z"/></svg>';
  if (type === "down") return '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12l7 7 7-7"/></svg>';
  if (type === "up") return '<svg viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  return '<svg viewBox="0 0 24 24"><path d="m5 12 4 4L19 6"/></svg>';
}

function renderTable(percent) {
  document.getElementById("subgroupRows").innerHTML = subgroups.map((item) => {
    const value = subgroupForecast(percent, item);
    return `
      <tr>
        <td><span class="subgroup-name"><i class="subgroup-dot" style="background:${item.color}"></i>${item.name}</span></td>
        <td>${item.course}</td>
        <td>${item.n}</td>
        <td>${item.physical}/100 <span class="level-bar"><i style="width:${item.physical}%"></i></span></td>
        <td>${item.baseline}/100</td>
        <td><span class="forecast">${value.toFixed(1)}</span> / 100</td>
      </tr>`;
  }).join("");
}

function drawChart(activePercent) {
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const w = rect.width;
  const h = rect.height;
  const pad = { left: 48, right: 20, top: 18, bottom: 38 };
  const pw = w - pad.left - pad.right;
  const ph = h - pad.top - pad.bottom;
  const x = (p) => pad.left + (p / 80) * pw;
  const y = (v) => pad.top + ((80 - v) / 30) * ph;

  ctx.clearRect(0, 0, w, h);
  ctx.font = '9px "Manrope"';
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";

  for (let v = 50; v <= 80; v += 10) {
    const yy = y(v);
    ctx.strokeStyle = "#edf1f3";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad.left, yy);
    ctx.lineTo(w - pad.right, yy);
    ctx.stroke();
    ctx.fillStyle = "#8a9aa7";
    ctx.fillText(v.toString(), pad.left - 9, yy);
  }

  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  for (let p = 0; p <= 80; p += 10) {
    ctx.fillStyle = "#8a9aa7";
    ctx.fillText(p + "%", x(p), h - pad.bottom + 10);
  }

  ctx.fillStyle = "#eef7f6";
  ctx.fillRect(x(35), pad.top, x(45) - x(35), ph);

  ctx.strokeStyle = "#d9e3e8";
  ctx.setLineDash([3, 4]);
  ctx.beginPath();
  ctx.moveTo(x(40), pad.top);
  ctx.lineTo(x(40), h - pad.bottom);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.beginPath();
  for (let p = 0; p <= 80; p++) {
    const yy = y(calculateEffect(p));
    if (p === 0) ctx.moveTo(x(p), yy);
    else ctx.lineTo(x(p), yy);
  }
  ctx.strokeStyle = "#32aeb9";
  ctx.lineWidth = 3;
  ctx.lineJoin = "round";
  ctx.stroke();

  ctx.lineTo(x(80), h - pad.bottom);
  ctx.lineTo(x(0), h - pad.bottom);
  ctx.closePath();
  const gradient = ctx.createLinearGradient(0, pad.top, 0, h - pad.bottom);
  gradient.addColorStop(0, "rgba(50,184,201,.18)");
  gradient.addColorStop(1, "rgba(50,184,201,.01)");
  ctx.fillStyle = gradient;
  ctx.fill();

  const activeY = y(calculateEffect(activePercent));
  ctx.fillStyle = "#071d35";
  ctx.beginPath();
  ctx.arc(x(activePercent), activeY, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "white";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = "#071d35";
  ctx.font = '700 9px "Manrope"';
  ctx.textAlign = activePercent > 65 ? "right" : "left";
  ctx.fillText(calculateEffect(activePercent).toFixed(1), x(activePercent) + (activePercent > 65 ? -10 : 10), activeY - 9);
}

function update() {
  const percent = Number(slider.value);
  const index = calculateEffect(percent);
  const gain = ((index - 60) / 60) * 100;
  stressValue.textContent = percent;
  resilienceValue.textContent = index.toFixed(1);
  gainValue.textContent = `${gain >= 0 ? "+" : ""}${gain.toFixed(1)}%`;
  gainNote.textContent = "відносно рівня 0%";
  slider.style.setProperty("--position", `${percent / 80 * 100}%`);

  const zone = getZone(percent);
  zoneBox.className = `zone ${zone.cls}`.trim();
  zoneName.textContent = zone.name;
  zoneIcon.innerHTML = iconFor(zone.icon);
  renderTable(percent);
  drawChart(percent);
}

slider.addEventListener("input", update);
resetButton.addEventListener("click", () => {
  slider.value = 40;
  update();
});
window.addEventListener("resize", () => drawChart(Number(slider.value)));

update();
