// designGenerator.js
// A fully offline, zero-cost "design engine". Given a category (shoe/cloth),
// a specific subtype, 1-3 colors, and a material, it produces two distinct
// SVG design variants (different color arrangement + silhouette proportion),
// which can then be exported to PNG for download. No external API, no cost.

const W = 600;
const H = 700;

// ---------- helpers ----------

function darken(hex, amt = 0.25) {
  const c = hex.replace("#", "");
  const num = parseInt(c, 16);
  let r = (num >> 16) - Math.round(255 * amt);
  let g = ((num >> 8) & 0x00ff) - Math.round(255 * amt);
  let b = (num & 0x0000ff) - Math.round(255 * amt);
  r = Math.max(0, r); g = Math.max(0, g); b = Math.max(0, b);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function lighten(hex, amt = 0.25) {
  return darken(hex, -amt);
}

// picks a color from the chosen palette, cycling / repeating if only 1-2 given
function pick(colors, i) {
  return colors[i % colors.length];
}

// ---------- material texture (returned as <defs> pattern/gradient markup) ----------

function materialDefs(material, colors, uid) {
  const base = pick(colors, 0);
  const id = `mat-${uid}`;
  switch (material) {
    case "Leather":
      return `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${lighten(base, 0.15)}"/>
        <stop offset="55%" stop-color="${base}"/>
        <stop offset="100%" stop-color="${darken(base, 0.2)}"/>
      </linearGradient>`;
    case "Patent leather":
      return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${lighten(base, 0.45)}"/>
        <stop offset="30%" stop-color="${base}"/>
        <stop offset="60%" stop-color="${lighten(base, 0.3)}"/>
        <stop offset="100%" stop-color="${darken(base, 0.25)}"/>
      </linearGradient>`;
    case "Suede":
      return `<pattern id="${id}" width="6" height="6" patternUnits="userSpaceOnUse">
        <rect width="6" height="6" fill="${base}"/>
        <circle cx="1.5" cy="1.5" r="0.6" fill="${darken(base,0.12)}" opacity="0.5"/>
        <circle cx="4.5" cy="4" r="0.6" fill="${darken(base,0.12)}" opacity="0.5"/>
      </pattern>`;
    case "Canvas":
      return `<pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse">
        <rect width="8" height="8" fill="${base}"/>
        <path d="M0 0 L8 8 M8 0 L0 8" stroke="${darken(base,0.1)}" stroke-width="0.7" opacity="0.4"/>
      </pattern>`;
    case "Mesh":
      return `<pattern id="${id}" width="10" height="10" patternUnits="userSpaceOnUse">
        <rect width="10" height="10" fill="${lighten(base,0.1)}"/>
        <path d="M0 5 H10 M5 0 V10" stroke="${darken(base,0.25)}" stroke-width="1"/>
      </pattern>`;
    case "Ankara / wax print fabric":
      return `<pattern id="${id}" width="24" height="24" patternUnits="userSpaceOnUse">
        <rect width="24" height="24" fill="${base}"/>
        <circle cx="6" cy="6" r="4" fill="${pick(colors,1)}"/>
        <circle cx="18" cy="18" r="4" fill="${pick(colors,2)}"/>
        <rect x="14" y="2" width="6" height="6" fill="${pick(colors,1)}" opacity="0.85"/>
      </pattern>`;
    case "Lace":
      return `<pattern id="${id}" width="12" height="12" patternUnits="userSpaceOnUse">
        <rect width="12" height="12" fill="${lighten(base,0.3)}"/>
        <circle cx="6" cy="6" r="3" fill="none" stroke="${darken(base,0.15)}" stroke-width="1"/>
      </pattern>`;
    case "Denim":
      return `<pattern id="${id}" width="6" height="6" patternUnits="userSpaceOnUse">
        <rect width="6" height="6" fill="${base}"/>
        <path d="M0 3 H6" stroke="${lighten(base,0.2)}" stroke-width="0.6" opacity="0.6"/>
      </pattern>`;
    case "Chiffon":
    case "Silk":
    case "Satin":
      return `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0.3">
        <stop offset="0%" stop-color="${lighten(base,0.35)}"/>
        <stop offset="50%" stop-color="${base}"/>
        <stop offset="100%" stop-color="${lighten(base,0.15)}"/>
      </linearGradient>`;
    default:
      return `<linearGradient id="${id}"><stop offset="0%" stop-color="${base}"/></linearGradient>`;
  }
}

function fillFor(uid) {
  return `url(#mat-${uid})`;
}

// ---------- SHOE silhouettes ----------
// Parametrized from the subtype string so every one of the 12 shoe subtypes
// gets a visually distinct silhouette: heel height, wedge block, open strap
// sandal, or open-back slipper.

function shoeSvg(subtype, colors, material, variant) {
  const heel = /heel/i.test(subtype) && !/wedge/i.test(subtype);
  const wedge = /wedge/i.test(subtype);
  const wedgeHigh = /high/i.test(subtype);
  const sandal = /sandal/i.test(subtype);
  const slipper = /slipper/i.test(subtype) && !wedge;
  const covered = /covered|shoe/i.test(subtype) && !sandal && !slipper && !wedge;

  const c1 = variant === 0 ? pick(colors, 0) : pick(colors, colors.length - 1);
  const c2 = variant === 0 ? pick(colors, 1) : pick(colors, 0);
  const c3 = variant === 0 ? pick(colors, 2) : pick(colors, 1);
  const palette = [c1, c2, c3];

  const uidSole = `sole-${variant}`;
  const uidBody = `body-${variant}`;
  const uidAccent = `accent-${variant}`;
  const defs = `<defs>
    ${materialDefs(material, [c1, c2, c3], uidBody)}
    ${materialDefs("Patent leather", [c2, c3, c1], uidSole)}
    ${materialDefs(material, [c3, c1, c2], uidAccent)}
  </defs>`;

  const heelHeight = heel ? 90 : wedge ? (wedgeHigh ? 70 : 35) : 14;
  const soleY = 560;

  let bodyPath;
  if (sandal) {
    bodyPath = `
      <ellipse cx="300" cy="${soleY}" rx="190" ry="26" fill="url(#mat-${uidSole})"/>
      <path d="M130 ${soleY-10} Q300 ${soleY-70} 470 ${soleY-10}" stroke="url(#mat-${uidBody})" stroke-width="26" fill="none" stroke-linecap="round"/>
      <path d="M175 ${soleY-15} L300 ${soleY-160} L425 ${soleY-15}" stroke="url(#mat-${uidAccent})" stroke-width="18" fill="none" stroke-linecap="round"/>
    `;
  } else if (slipper) {
    bodyPath = `
      <ellipse cx="300" cy="${soleY}" rx="190" ry="26" fill="url(#mat-${uidSole})"/>
      <path d="M130 ${soleY} Q160 ${soleY-160} 300 ${soleY-190} Q440 ${soleY-160} 470 ${soleY} Z" fill="url(#mat-${uidBody})"/>
      <ellipse cx="300" cy="${soleY-20}" rx="120" ry="30" fill="url(#mat-${uidAccent})"/>
    `;
  } else if (wedge) {
    bodyPath = `
      <path d="M120 ${soleY+30} L480 ${soleY+30} L470 ${soleY-heelHeight} L150 ${soleY-heelHeight} Z" fill="url(#mat-${uidSole})"/>
      <path d="M150 ${soleY-heelHeight} Q170 ${soleY-heelHeight-150} 320 ${soleY-heelHeight-180} Q440 ${soleY-heelHeight-140} 460 ${soleY-heelHeight} Z" fill="url(#mat-${uidBody})"/>
      <path d="M195 ${soleY-heelHeight-20} L320 ${soleY-heelHeight-150} L420 ${soleY-heelHeight-25}" stroke="url(#mat-${uidAccent})" stroke-width="16" fill="none" stroke-linecap="round"/>
    `;
  } else if (heel) {
    bodyPath = `
      <ellipse cx="300" cy="${soleY}" rx="185" ry="24" fill="url(#mat-${uidSole})"/>
      <path d="M420 ${soleY} L455 ${soleY+heelHeight} L432 ${soleY+heelHeight+6} L400 ${soleY+10} Z" fill="url(#mat-${uidAccent})"/>
      <path d="M130 ${soleY-10} Q160 ${soleY-190} 320 ${soleY-210} Q430 ${soleY-190} 420 ${soleY-10} Z" fill="url(#mat-${uidBody})"/>
    `;
  } else {
    // flat / covered
    bodyPath = `
      <ellipse cx="300" cy="${soleY}" rx="190" ry="26" fill="url(#mat-${uidSole})"/>
      <path d="M120 ${soleY-5} Q140 ${soleY-190} 320 ${soleY-215} Q460 ${soleY-185} 460 ${soleY-5} Z" fill="url(#mat-${uidBody})"/>
      <path d="M170 ${soleY-30} Q300 ${soleY-90} 420 ${soleY-40}" stroke="url(#mat-${uidAccent})" stroke-width="10" fill="none" stroke-linecap="round"/>
    `;
  }

  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
    ${defs}
    <rect width="${W}" height="${H}" fill="#ffffff"/>
    ${bodyPath}
  </svg>`;
}

// ---------- CLOTHING silhouettes ----------

function clothSvg(subtype, colors, material, variant) {
  const isGown = /gown/i.test(subtype);
  const isCaribbean = /caribbean/i.test(subtype);
  const isSkirt = /skirt/i.test(subtype) && !/suit/i.test(subtype);
  const isTop = /top/i.test(subtype);
  const isSuit = /suit/i.test(subtype);
  const isPant = /pant/i.test(subtype);
  const long = /long/i.test(subtype);
  const flare = /flare/i.test(subtype);
  const pleated = /pleated/i.test(subtype);

  const c1 = variant === 0 ? pick(colors, 0) : pick(colors, colors.length - 1);
  const c2 = variant === 0 ? pick(colors, 1) : pick(colors, 0);
  const c3 = variant === 0 ? pick(colors, 2) : pick(colors, 1);

  const uidBodice = `bodice-${variant}`;
  const uidSkirt = `skirtfill-${variant}`;
  const uidTrim = `trim-${variant}`;
  const defs = `<defs>
    ${materialDefs(material, [c1, c2, c3], uidBodice)}
    ${materialDefs(material, [c2, c3, c1], uidSkirt)}
    ${materialDefs(material, [c3, c1, c2], uidTrim)}
  </defs>`;

  const hemY = long ? 660 : 480;
  const bodiceBottom = 300;

  let markup = "";

  if (isGown) {
    const hemWidth = isCaribbean ? 260 : 150;
    markup = `
      <path d="M230 60 Q300 30 370 60 L390 ${bodiceBottom} L210 ${bodiceBottom} Z" fill="url(#mat-${uidBodice})"/>
      <path d="M210 ${bodiceBottom} L${300-hemWidth} ${hemY} L${300+hemWidth} ${hemY} L390 ${bodiceBottom} Z" fill="url(#mat-${uidSkirt})"/>
      ${isCaribbean ? `<path d="M${300-hemWidth} ${hemY} Q300 ${hemY+40} ${300+hemWidth} ${hemY}" stroke="url(#mat-${uidTrim})" stroke-width="14" fill="none"/>` : ""}
      <path d="M230 60 Q300 90 370 60" stroke="url(#mat-${uidTrim})" stroke-width="10" fill="none"/>
      ${isCaribbean ? `<circle cx="300" cy="170" r="10" fill="url(#mat-${uidTrim})"/>` : ""}
    `;
  } else if (isSkirt) {
    const topW = 130;
    const hemW = flare ? 260 : pleated ? 170 : 140;
    markup = `
      <rect x="200" y="60" width="200" height="150" rx="18" fill="url(#mat-${uidBodice})"/>
      <path d="M${300-topW} 210 L${300-hemW} ${hemY} L${300+hemW} ${hemY} L${300+topW} 210 Z" fill="url(#mat-${uidSkirt})"/>
      ${pleated ? Array.from({length:7}).map((_,i)=>{
          const x = 300-hemW+ (i*(2*hemW/6));
          return `<line x1="${x}" y1="210" x2="${x}" y2="${hemY}" stroke="url(#mat-${uidTrim})" stroke-width="4" opacity="0.7"/>`;
        }).join("") : `<path d="M${300-hemW+20} ${hemY} Q300 ${hemY+25} ${300+hemW-20} ${hemY}" stroke="url(#mat-${uidTrim})" stroke-width="10" fill="none"/>`}
    `;
  } else if (isTop) {
    markup = `
      <path d="M230 60 L370 60 L390 250 Q300 290 210 250 Z" fill="url(#mat-${uidBodice})"/>
      <path d="M180 90 L230 60 L250 110 Z" fill="url(#mat-${uidTrim})"/>
      <path d="M420 90 L370 60 L350 110 Z" fill="url(#mat-${uidTrim})"/>
      <path d="M230 60 Q300 100 370 60" stroke="url(#mat-${uidSkirt})" stroke-width="8" fill="none"/>
    `;
  } else if (isSuit) {
    const bottomW = isPant ? 60 : 150;
    markup = `
      <path d="M230 60 L370 60 L385 220 Q300 250 215 220 Z" fill="url(#mat-${uidBodice})"/>
      <path d="M180 85 L230 60 L245 105 Z" fill="url(#mat-${uidTrim})"/>
      <path d="M420 85 L370 60 L355 105 Z" fill="url(#mat-${uidTrim})"/>
      ${isPant ? `
        <rect x="230" y="220" width="55" height="260" rx="10" fill="url(#mat-${uidSkirt})"/>
        <rect x="315" y="220" width="55" height="260" rx="10" fill="url(#mat-${uidSkirt})"/>
      ` : `
        <path d="M215 220 L${300-bottomW} ${hemY} L${300+bottomW} ${hemY} L385 220 Z" fill="url(#mat-${uidSkirt})"/>
      `}
    `;
  }

  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
    ${defs}
    <rect width="${W}" height="${H}" fill="#ffffff"/>
    ${markup}
  </svg>`;
}

/**
 * Generates two distinct design variants for the given selection.
 * @returns {{svg: string, label: string}[]} length 2
 */
export function generateDesigns({ category, subtype, colors, material }) {
  const gen = category === "shoe" ? shoeSvg : clothSvg;
  return [
    { svg: gen(subtype, colors, material, 0), label: "Design A — bold color-first arrangement" },
    { svg: gen(subtype, colors, material, 1), label: "Design B — inverted color-first arrangement" },
  ];
}

/**
 * Rasterizes an SVG string to PNG and triggers a browser download.
 */
export function downloadSvgAsPng(svgString, filename) {
  const svgBlob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(svgBlob);
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = W * 2; // 2x for crisper download
    canvas.height = H * 2;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    canvas.toBlob((blob) => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = filename.endsWith(".png") ? filename : `${filename}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    }, "image/png");
  };
  img.src = url;
}
