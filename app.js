const SVG_NS = "http://www.w3.org/2000/svg";

const families = {
  deepGroove: {
    name: "Rodamiento rígido de bolas",
    shortName: "Rígido de bolas",
    series: "62.. / 63..",
    element: "ball",
    rollingType: "bolas",
    p: 3,
    radial: 2,
    axial: 2,
    speed: 3,
    misalignment: 0,
    compact: 2,
    axialMode: "ambos sentidos",
    e: 0.30,
    low: [1, 0],
    high: [0.56, 1.60],
    static: [0.60, 0.50],
    reason: "Adecuado para carga radial dominante, componente axial moderada y velocidad media o alta."
  },
  angular: {
    name: "Rodamiento de bolas de contacto angular",
    shortName: "Contacto angular",
    series: "72.. / 73..",
    element: "angularBall",
    rollingType: "bolas",
    p: 3,
    radial: 2,
    axial: 3,
    speed: 3,
    misalignment: 0,
    compact: 2,
    axialMode: "un sentido; usar par si se invierte",
    e: 0.45,
    low: [1, 0],
    high: [0.57, 1.14],
    static: [0.50, 0.80],
    reason: "Resuelve cargas combinadas y velocidades elevadas; debe orientarse según el empuje axial o montarse en par."
  },
  cylindrical: {
    name: "Rodamiento de rodillos cilíndricos",
    shortName: "Rodillos cilíndricos",
    series: "NU 2.. / NU 3..",
    element: "roller",
    rollingType: "rodillos",
    p: 10 / 3,
    radial: 3,
    axial: 0,
    speed: 2,
    misalignment: 0,
    compact: 2,
    axialMode: "según diseño; NU no fija axialmente",
    e: 0.08,
    low: [1, 0],
    high: [1, 0],
    static: [1, 0],
    reason: "Aporta alta capacidad radial y rigidez, pero el diseño NU no debe emplearse para soportar el empuje axial."
  },
  needle: {
    name: "Rodamiento de rodillos de agujas",
    shortName: "Rodillos de agujas",
    series: "NA 49.. / NK..",
    element: "needle",
    rollingType: "rodillos",
    p: 10 / 3,
    radial: 2,
    axial: 0,
    speed: 2,
    misalignment: 0,
    compact: 3,
    axialMode: "no admite carga axial",
    e: 0.05,
    low: [1, 0],
    high: [1, 0],
    static: [1, 0],
    reason: "Es una solución compacta para carga radial cuando el espacio disponible alrededor del eje es muy limitado."
  },
  tapered: {
    name: "Rodamiento de rodillos cónicos",
    shortName: "Rodillos cónicos",
    series: "30... / 32...",
    element: "tapered",
    rollingType: "rodillos",
    p: 10 / 3,
    radial: 3,
    axial: 3,
    speed: 2,
    misalignment: 0,
    compact: 2,
    axialMode: "un sentido; usar par si se invierte",
    e: 0.40,
    low: [1, 0],
    high: [0.40, 1.50],
    static: [0.50, 0.90],
    reason: "Recomendado para cargas combinadas elevadas o con impactos; normalmente se dispone en par."
  },
  spherical: {
    name: "Rodamiento de rodillos a rótula",
    shortName: "Rodillos a rótula",
    series: "22... / 23...",
    element: "spherical",
    rollingType: "rodillos",
    p: 10 / 3,
    radial: 3,
    axial: 2,
    speed: 1,
    misalignment: 3,
    compact: 1,
    axialMode: "ambos sentidos",
    e: 0.25,
    low: [1, 0],
    high: [0.67, 2.00],
    static: [0.50, 1.50],
    reason: "Tolera desalineación y cargas radiales elevadas, además de una componente axial en ambos sentidos."
  },
  thrustBall: {
    name: "Rodamiento axial de bolas",
    shortName: "Axial de bolas",
    series: "51... / 52...",
    element: "thrustBall",
    rollingType: "bolas",
    p: 3,
    radial: 0,
    axial: 3,
    speed: 2,
    misalignment: 0,
    compact: 2,
    axialMode: "uno o ambos sentidos según diseño",
    e: 0,
    low: [0, 1],
    high: [0, 1],
    static: [0, 1],
    reason: "Destinado a carga axial prácticamente pura; no debe utilizarse para soportar carga radial."
  },
  thrustSpherical: {
    name: "Rodamiento axial de rodillos a rótula",
    shortName: "Axial de rodillos a rótula",
    series: "29...",
    element: "thrustSpherical",
    rollingType: "rodillos",
    p: 10 / 3,
    radial: 1,
    axial: 3,
    speed: 1,
    misalignment: 3,
    compact: 1,
    axialMode: "un sentido",
    e: 0,
    low: [1.20, 1],
    high: [1.20, 1],
    static: [0.50, 1],
    reason: "Adecuado para empuje axial elevado, impactos y desalineación; puede admitir una carga radial simultánea limitada."
  }
};

const defaultState = {
  fr: 18,
  fa: 4,
  radialAngle: 0,
  axialDirection: -1,
  speed: 1450,
  lifeHours: 20000,
  bore: 40,
  misalignment: 0.1,
  service: "uniform",
  space: "normal",
  familyChoice: "auto",
  running: true
};

const state = { ...defaultState };
let rotation = 0;
let lastFrame = performance.now();
let rollingNodes = [];

const $ = (id) => document.getElementById(id);
const formatNumber = (value, digits = 1) => value.toLocaleString("es-CL", {
  minimumFractionDigits: digits,
  maximumFractionDigits: digits
});

const refs = {
  runButton: $("run-button"),
  resetButton: $("reset-button"),
  familySelect: $("family-select"),
  status: $("selection-status"),
  loadCase: $("load-case-pill"),
  frInput: $("radial-load-input"),
  angleInput: $("radial-angle-input"),
  faInput: $("axial-load-input"),
  speedInput: $("speed-input"),
  lifeInput: $("life-input"),
  boreInput: $("bore-input"),
  misalignmentInput: $("misalignment-input"),
  serviceSelect: $("service-select"),
  spaceSelect: $("space-select"),
  rollingElements: $("rolling-elements"),
  sideElements: $("side-elements"),
  radialArrow: $("radial-arrow"),
  radialOrigin: $("radial-origin"),
  radialLabel: $("radial-label"),
  loadZone: $("load-zone"),
  compassNeedle: $("compass-needle"),
  axialArrow: $("axial-arrow"),
  axialLabel: $("axial-label"),
  vectorFr: $("vector-fr"),
  vectorFa: $("vector-fa"),
  vectorResult: $("vector-result"),
  vectorGuide: $("vector-guide"),
  vectorFrLabel: $("vector-fr-label"),
  vectorFaLabel: $("vector-fa-label"),
  vectorResultLabel: $("vector-result-label")
};

function svgElement(tag, attributes = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
  return node;
}

function loadCase() {
  if (state.fr < 0.05 && state.fa < 0.05) return "Sin carga";
  if (state.fa < 0.05) return "Carga radial pura";
  if (state.fr < 0.05) return "Carga axial pura";
  return "Carga combinada";
}

function automaticFamily() {
  const total = state.fr + state.fa;
  if (total < 0.1) return "deepGroove";

  const axialShare = state.fa / total;
  const ratio = state.fr > 0 ? state.fa / state.fr : Infinity;

  if (axialShare >= 0.88) {
    return state.service === "severe" || state.misalignment >= 0.5
      ? "thrustSpherical"
      : "thrustBall";
  }
  if (state.misalignment >= 0.5) return "spherical";
  if (state.space === "limited" && ratio < 0.20) return "needle";
  if (ratio < 0.12) {
    return state.service === "severe" || state.fr >= 35
      ? "cylindrical"
      : "deepGroove";
  }
  if (ratio < 0.38) {
    if (state.speed >= 3500 && state.service !== "severe") return "deepGroove";
    if (state.fr >= 30 || state.service !== "uniform") return "tapered";
    return "angular";
  }
  if (state.service === "severe" || state.fr >= 25) return "tapered";
  if (state.speed >= 2600) return "angular";
  return "tapered";
}

function selectedFamilyKey() {
  return state.familyChoice === "auto" ? automaticFamily() : state.familyChoice;
}

function dynamicFactors(profile) {
  if (profile === families.thrustBall || profile === families.thrustSpherical) {
    return { x: profile.high[0], y: profile.high[1], threshold: false };
  }
  const ratio = state.fr > 0 ? state.fa / state.fr : Infinity;
  const values = ratio <= profile.e ? profile.low : profile.high;
  return { x: values[0], y: values[1], threshold: ratio > profile.e };
}

function serviceFactor() {
  return { uniform: 1, moderate: 1.25, severe: 1.60 }[state.service];
}

function staticSafety() {
  return { uniform: 1.5, moderate: 2, severe: 3 }[state.service];
}

function calculate(profile) {
  const factors = dynamicFactors(profile);
  const baseP = factors.x * state.fr + factors.y * state.fa;
  const pDynamic = baseP * serviceFactor();
  const staticCombination = profile.static[0] * state.fr + profile.static[1] * state.fa;
  const p0 = profile.radial > 0 && profile.axial > 0
    ? Math.max(state.fr, staticCombination)
    : staticCombination;
  const s0 = staticSafety();
  const lifeMillion = 60 * state.speed * state.lifeHours / 1_000_000;
  const cRequired = pDynamic > 0 ? pDynamic * Math.pow(lifeMillion, 1 / profile.p) : 0;
  const c0Required = p0 * s0;
  const resultant = Math.hypot(state.fr, state.fa);
  const alpha = resultant > 0 ? Math.atan2(state.fa, state.fr) * 180 / Math.PI : 0;
  return { ...factors, baseP, pDynamic, p0, s0, lifeMillion, cRequired, c0Required, resultant, alpha };
}

function compatibility(key) {
  const profile = families[key];
  const total = state.fr + state.fa;
  if (total < 0.1) return { score: 1.5, level: "medium", label: "Sin carga aplicada" };

  const radialShare = state.fr / total;
  const axialShare = state.fa / total;
  let score = profile.radial * radialShare + profile.axial * axialShare;

  if (state.fa > 0.5 && profile.axial === 0) score -= 2.2;
  if (state.fr > 0.5 && profile.radial === 0) score -= 2.2;
  if (state.misalignment >= 0.5) score += profile.misalignment >= 2 ? 0.65 : -1.2;
  if (state.space === "limited") score += profile.compact === 3 ? 0.7 : profile.compact === 1 ? -0.5 : 0;
  if (state.speed >= 4000) score += profile.speed === 3 ? 0.45 : profile.speed === 1 ? -0.7 : -0.15;
  if (state.service === "severe") score += profile.rollingType === "rodillos" ? 0.4 : -0.25;

  if (key === automaticFamily()) score += 0.75;
  if (score >= 2.45) return { score, level: "good", label: "Muy apropiado" };
  if (score >= 1.65) return { score, level: "good", label: "Apropiado" };
  if (score >= 0.75) return { score, level: "medium", label: "Condicionado" };
  return { score, level: "poor", label: "No recomendado" };
}

function selectionAssessment(key) {
  const profile = families[key];
  const issues = [];
  let severity = "ok";

  if (state.fa > 0.5 && profile.axial === 0) {
    issues.push("esta familia no está destinada a soportar la carga axial aplicada");
    severity = "error";
  }
  if (state.fr > 0.5 && profile.radial === 0) {
    issues.push("un rodamiento axial no debe soportar la carga radial aplicada");
    severity = "error";
  }
  if (state.misalignment >= 0.5 && profile.misalignment < 2) {
    issues.push("la desalineación requiere una solución autoalineable o corregir el montaje");
    if (severity !== "error") severity = "warning";
  }
  if (state.space === "limited" && profile.compact < 2) {
    issues.push("el espacio radial declarado puede ser insuficiente");
    if (severity !== "error") severity = "warning";
  }
  if (state.speed >= 4500 && profile.speed === 1) {
    issues.push("la velocidad es alta para esta familia y exige revisar el límite específico");
    if (severity !== "error") severity = "warning";
  }

  if (!issues.length) {
    return {
      severity,
      label: state.familyChoice === "auto" ? "Preselección coherente" : "Configuración compatible",
      reason: `${profile.reason} Admisión axial: ${profile.axialMode}.`
    };
  }
  return {
    severity,
    label: severity === "error" ? "Selección no compatible" : "Requiere verificación",
    reason: `${profile.reason} Atención: ${issues.join("; ")}.`
  };
}

function ratingText(value) {
  if (value >= 3) return "+++";
  if (value >= 2) return "++";
  if (value >= 1) return "+";
  return "—";
}

function createRollingElements(profile) {
  refs.rollingElements.replaceChildren();
  refs.sideElements.replaceChildren();
  rollingNodes = [];

  const count = profile.element === "needle" ? 14 : profile.element.includes("Ball") || profile.element === "ball" ? 10 : 9;
  for (let index = 0; index < count; index += 1) {
    const angle = index * 360 / count;
    const radians = (angle - 90) * Math.PI / 180;
    const x = 350 + 105 * Math.cos(radians);
    const y = 310 + 105 * Math.sin(radians);
    const group = svgElement("g", { transform: `translate(${x} ${y}) rotate(${angle})`, "data-angle": angle });
    let shape;

    if (["ball", "angularBall", "thrustBall"].includes(profile.element)) {
      shape = svgElement("circle", { cx: 0, cy: 0, r: profile.element === "angularBall" ? 15 : 17, class: "rolling-element" });
      if (profile.element === "angularBall") group.setAttribute("transform", `translate(${x} ${y}) rotate(${angle + 18})`);
    } else if (profile.element === "needle") {
      shape = svgElement("rect", { x: -6, y: -25, width: 12, height: 50, rx: 4, class: "rolling-element" });
    } else if (profile.element === "tapered" || profile.element === "thrustSpherical") {
      shape = svgElement("path", { d: "M-11 -23 L11 -18 L11 18 L-11 23 Z", class: "rolling-element" });
    } else if (profile.element === "spherical") {
      shape = svgElement("ellipse", { cx: 0, cy: 0, rx: 13, ry: 24, class: "rolling-element" });
    } else {
      shape = svgElement("rect", { x: -11, y: -23, width: 22, height: 46, rx: 5, class: "rolling-element" });
    }

    group.append(shape);
    refs.rollingElements.append(group);
    rollingNodes.push({ group, shape, baseAngle: angle });
  }

  const sidePositions = [392, 474];
  sidePositions.forEach((y, index) => {
    let sideShape;
    if (profile.rollingType === "bolas") {
      sideShape = svgElement("circle", { cx: 859, cy: y, r: 17, class: "side-element" });
    } else if (["tapered", "thrustSpherical"].includes(profile.element)) {
      sideShape = svgElement("path", { d: `M838 ${y - 14} L880 ${y - 20} L880 ${y + 20} L838 ${y + 14} Z`, class: "side-element" });
    } else {
      sideShape = svgElement("rect", { x: 840, y: y - 16, width: 38, height: 32, rx: profile.element === "spherical" ? 13 : 4, class: "side-element" });
    }
    if (profile.element === "angularBall") sideShape.setAttribute("transform", `rotate(${index ? -18 : 18} 859 ${y})`);
    refs.sideElements.append(sideShape);
  });
}

function updateLoadedElements() {
  rollingNodes.forEach(({ shape, baseAngle }) => {
    const absoluteAngle = (baseAngle + rotation + 360) % 360;
    const difference = Math.abs(((absoluteAngle - state.radialAngle + 540) % 360) - 180);
    shape.classList.toggle("is-loaded", state.fr > 0 && difference <= 44);
  });
}

function updateArrows(calculation) {
  const center = { x: 350, y: 310 };
  const theta = (state.radialAngle - 90) * Math.PI / 180;
  const radialLength = state.fr === 0 ? 72 : 88 + 72 * state.fr / 80;
  const sourceRadius = 135 + radialLength;
  const source = { x: center.x + sourceRadius * Math.cos(theta), y: center.y + sourceRadius * Math.sin(theta) };
  const end = { x: center.x + 143 * Math.cos(theta), y: center.y + 143 * Math.sin(theta) };

  refs.radialArrow.setAttribute("x1", source.x);
  refs.radialArrow.setAttribute("y1", source.y);
  refs.radialArrow.setAttribute("x2", end.x);
  refs.radialArrow.setAttribute("y2", end.y);
  refs.radialArrow.style.opacity = state.fr === 0 ? 0.22 : 1;
  refs.radialOrigin.setAttribute("cx", source.x);
  refs.radialOrigin.setAttribute("cy", source.y);
  refs.radialOrigin.style.opacity = state.fr === 0 ? 0.22 : 1;

  const labelX = Math.min(548, Math.max(152, source.x));
  const labelY = Math.min(570, Math.max(58, source.y - 14));
  refs.radialLabel.setAttribute("x", labelX);
  refs.radialLabel.setAttribute("y", labelY);
  refs.radialLabel.textContent = `Fr ${formatNumber(state.fr)} kN · ${state.radialAngle}°`;
  refs.loadZone.setAttribute("transform", `rotate(${state.radialAngle - 43} 350 310)`);
  refs.loadZone.style.opacity = state.fr === 0 ? 0.12 : 1;
  refs.compassNeedle.setAttribute("transform", `rotate(${state.radialAngle} 0 0)`);

  if (state.axialDirection < 0) {
    refs.axialArrow.setAttribute("x1", 1080);
    refs.axialArrow.setAttribute("x2", 925);
    refs.axialLabel.setAttribute("x", 1002);
  } else {
    refs.axialArrow.setAttribute("x1", 640);
    refs.axialArrow.setAttribute("x2", 790);
    refs.axialLabel.setAttribute("x", 715);
  }
  refs.axialArrow.style.opacity = state.fa === 0 ? 0.22 : 1;
  refs.axialLabel.textContent = `Fa ${formatNumber(state.fa)} kN · hacia la ${state.axialDirection < 0 ? "izquierda" : "derecha"}`;

  const maxComponent = Math.max(state.fr, state.fa, 1);
  const frLength = state.fr === 0 ? 0 : 24 + 58 * state.fr / maxComponent;
  const faMagnitude = state.fa === 0 ? 0 : 24 + 72 * state.fa / maxComponent;
  const faLength = faMagnitude * state.axialDirection;
  const originY = 95;
  const endY = originY + frLength;

  refs.vectorFr.setAttribute("y2", endY);
  refs.vectorFa.setAttribute("x2", faLength);
  refs.vectorResult.setAttribute("x2", faLength);
  refs.vectorResult.setAttribute("y2", endY);
  refs.vectorGuide.setAttribute("d", `M0 ${endY} H${faLength} V95`);
  refs.vectorFr.style.opacity = state.fr === 0 ? 0.2 : 1;
  refs.vectorFa.style.opacity = state.fa === 0 ? 0.2 : 1;
  refs.vectorResult.style.opacity = calculation.resultant === 0 ? 0.2 : 1;
  refs.vectorFrLabel.setAttribute("x", 25);
  refs.vectorFrLabel.setAttribute("y", endY + 9);
  refs.vectorFaLabel.setAttribute("x", faLength / 2);
  refs.vectorFaLabel.setAttribute("y", 79);
  refs.vectorResultLabel.setAttribute("x", faLength / 2 + (state.axialDirection < 0 ? -16 : 16));
  refs.vectorResultLabel.setAttribute("y", originY + frLength / 2 + 20);
  refs.vectorFrLabel.textContent = `Fr ${formatNumber(state.fr)}`;
  refs.vectorFaLabel.textContent = `Fa ${formatNumber(state.fa)}`;
  refs.vectorResultLabel.textContent = `F ${formatNumber(calculation.resultant)}`;
}

function updateTable(selectedKey) {
  const body = $("family-table-body");
  const entries = Object.keys(families)
    .map((key) => ({ key, assessment: compatibility(key) }))
    .sort((a, b) => {
      if (a.key === automaticFamily()) return -1;
      if (b.key === automaticFamily()) return 1;
      return b.assessment.score - a.assessment.score;
    });

  body.replaceChildren();
  entries.forEach(({ key, assessment }) => {
    const profile = families[key];
    const row = document.createElement("tr");
    row.classList.toggle("is-recommended", key === automaticFamily());
    row.classList.toggle("is-selected", key === selectedKey);
    row.innerHTML = `
      <td><strong>${profile.shortName}</strong></td>
      <td><span class="rating" aria-label="${profile.radial} de 3">${ratingText(profile.radial)}</span></td>
      <td><span class="rating" aria-label="${profile.axial} de 3">${ratingText(profile.axial)}</span></td>
      <td><span class="rating" aria-label="${profile.speed} de 3">${ratingText(profile.speed)}</span></td>
      <td><span class="rating" aria-label="${profile.misalignment} de 3">${ratingText(profile.misalignment)}</span></td>
      <td><span class="evaluation-pill evaluation-${assessment.level}">${assessment.label}</span></td>`;
    body.append(row);
  });
}

function render() {
  const key = selectedFamilyKey();
  const profile = families[key];
  const calculation = calculate(profile);
  const assessment = selectionAssessment(key);
  const ratio = state.fr > 0 ? state.fa / state.fr : state.fa > 0 ? Infinity : 0;

  if (refs.rollingElements.dataset.family !== key) {
    createRollingElements(profile);
    refs.rollingElements.dataset.family = key;
  }

  $("radial-load-value").textContent = `${formatNumber(state.fr)} kN`;
  $("radial-angle-value").textContent = `${state.radialAngle}°`;
  $("axial-load-value").textContent = `${formatNumber(state.fa)} kN`;
  $("speed-value").textContent = `${formatNumber(state.speed, 0)} rpm`;
  $("life-value").textContent = `${formatNumber(state.lifeHours, 0)} h`;
  $("bore-value").textContent = `${state.bore} mm`;
  $("misalignment-value").textContent = `${formatNumber(state.misalignment)}°`;

  refs.loadCase.textContent = loadCase();
  refs.status.textContent = assessment.label;
  refs.status.className = `status-pill status-${assessment.severity}`;
  refs.runButton.textContent = state.running ? "Pausar" : "Animar";
  refs.runButton.setAttribute("aria-pressed", String(state.running));

  $("family-live-label").textContent = profile.name.toLocaleUpperCase("es-CL");
  $("series-live-label").textContent = `Serie orientativa ${profile.series} · d = ${state.bore} mm`;
  $("speed-svg-label").textContent = `${formatNumber(state.speed, 0)} rpm`;

  $("result-context").textContent = `Para ${formatNumber(state.speed, 0)} rpm y ${formatNumber(state.lifeHours, 0)} horas de vida nominal básica.`;
  $("resultant-value").textContent = `${formatNumber(calculation.resultant)} kN`;
  $("resultant-angle").textContent = `α = ${formatNumber(calculation.alpha)}° desde Fr`;
  $("dynamic-load-value").textContent = `${formatNumber(calculation.pDynamic)} kN`;
  $("factor-value").textContent = `X = ${formatNumber(calculation.x, 2)} · Y = ${formatNumber(calculation.y, 2)} · Kₛ = ${formatNumber(serviceFactor(), 2)}`;
  $("dynamic-rating-value").textContent = `${formatNumber(calculation.cRequired)} kN`;
  $("exponent-value").textContent = `p = ${profile.p === 3 ? "3" : "10/3"} · ${profile.rollingType}`;
  $("static-rating-value").textContent = `${formatNumber(calculation.c0Required)} kN`;
  $("static-factor-value").textContent = `P₀ = ${formatNumber(calculation.p0)} kN · s₀ = ${formatNumber(calculation.s0, 1)}`;

  const recommendation = $("recommendation");
  recommendation.className = `recommendation${assessment.severity === "ok" ? "" : ` is-${assessment.severity}`}`;
  recommendation.querySelector(".recommendation-icon").textContent = assessment.severity === "ok" ? "✓" : assessment.severity === "warning" ? "!" : "×";
  $("recommendation-title").textContent = profile.name;
  $("recommendation-reason").textContent = assessment.reason;
  $("series-value").textContent = profile.series;
  $("bore-result").textContent = `${state.bore} mm`;
  $("ratio-value").textContent = Number.isFinite(ratio) ? formatNumber(ratio, 2) : "∞";
  $("criterion-value").textContent = state.speed <= 100 || state.service === "severe" ? "Carga estática y picos" : "Vida dinámica";

  updateArrows(calculation);
  updateLoadedElements();
  updateTable(key);
}

function syncStateFromControls() {
  state.fr = Number(refs.frInput.value);
  state.radialAngle = Number(refs.angleInput.value);
  state.fa = Number(refs.faInput.value);
  state.speed = Number(refs.speedInput.value);
  state.lifeHours = Number(refs.lifeInput.value);
  state.bore = Number(refs.boreInput.value);
  state.misalignment = Number(refs.misalignmentInput.value);
  state.service = refs.serviceSelect.value;
  state.space = refs.spaceSelect.value;
  state.familyChoice = refs.familySelect.value;
  render();
}

[
  refs.frInput,
  refs.angleInput,
  refs.faInput,
  refs.speedInput,
  refs.lifeInput,
  refs.boreInput,
  refs.misalignmentInput
].forEach((input) => input.addEventListener("input", syncStateFromControls));

[refs.serviceSelect, refs.spaceSelect, refs.familySelect].forEach((input) => {
  input.addEventListener("change", syncStateFromControls);
});

document.querySelectorAll("[data-axial-direction]").forEach((button) => {
  button.addEventListener("click", () => {
    state.axialDirection = Number(button.dataset.axialDirection);
    document.querySelectorAll("[data-axial-direction]").forEach((candidate) => {
      candidate.setAttribute("aria-pressed", String(candidate === button));
    });
    render();
  });
});

refs.runButton.addEventListener("click", () => {
  state.running = !state.running;
  lastFrame = performance.now();
  render();
});

refs.resetButton.addEventListener("click", () => {
  Object.assign(state, defaultState);
  rotation = 0;
  refs.frInput.value = state.fr;
  refs.angleInput.value = state.radialAngle;
  refs.faInput.value = state.fa;
  refs.speedInput.value = state.speed;
  refs.lifeInput.value = state.lifeHours;
  refs.boreInput.value = state.bore;
  refs.misalignmentInput.value = state.misalignment;
  refs.serviceSelect.value = state.service;
  refs.spaceSelect.value = state.space;
  refs.familySelect.value = state.familyChoice;
  document.querySelectorAll("[data-axial-direction]").forEach((button) => {
    button.setAttribute("aria-pressed", String(Number(button.dataset.axialDirection) === state.axialDirection));
  });
  render();
});

function animate(now) {
  const elapsed = Math.min((now - lastFrame) / 1000, 0.1);
  lastFrame = now;
  if (state.running) {
    const visualSpeed = 18 + state.speed / 6000 * 92;
    rotation = (rotation + visualSpeed * elapsed) % 360;
    refs.rollingElements.setAttribute("transform", `rotate(${rotation} 350 310)`);
    updateLoadedElements();
  }
  requestAnimationFrame(animate);
}

render();
requestAnimationFrame(animate);
