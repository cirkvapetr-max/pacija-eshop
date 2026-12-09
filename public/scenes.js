// Obrázek v horní části úvodní stránky podle sezóny aktivní kolekce (SVG, bez fotek).
// Barva oblohy: SKY[season][0] se použije i jako pozadí sekce, aby na sebe navazovaly.
const SKY = { zima: ["#173D24", "#3E7A4C"], jaro: ["#1F5A3A", "#6DAE6E"], leto: ["#11545E", "#3E9C9A"], podzim: ["#3D2A17", "#9A5A26"] };
let rnd = 7;
const r = () => ((rnd = (rnd * 9301 + 49297) % 233280) / 233280);
const skip = (x, y) => x < 660 && y > 60 && y < 440;
const sky = (a, b) => `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="1280" height="470" fill="url(#sky)"/>`;
const ground = (c1, c2) => `<path d="M560 360 Q760 250 960 330 T1280 300 L1280 470 L560 470 Z" fill="${c1}"/><path d="M0 452 Q300 420 620 425 T1280 380 L1280 470 L0 470 Z" fill="${c2}"/>`;
const firTree = (x, y, s, c) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M0 0 L-22 34 L-10 34 L-28 62 L-12 62 L-34 92 L34 92 L12 62 L28 62 L10 34 L22 34 Z" fill="${c}"/><path d="M-16 40 L0 36 L16 40 M-22 68 L0 63 L22 68" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/><rect x="-5" y="92" width="10" height="12" fill="#6B4226"/></g>`;
const roundTree = (x, y, s, c, dots) => `<g transform="translate(${x},${y}) scale(${s})"><rect x="-6" y="40" width="12" height="52" fill="#6B4226"/><circle cx="0" cy="20" r="40" fill="${c}"/><circle cx="-26" cy="40" r="24" fill="${c}"/><circle cx="26" cy="40" r="24" fill="${c}"/>${dots || ""}</g>`;
const house = (x, y, c, roof) => `<g transform="translate(${x},${y})"><rect x="0" y="30" width="70" height="56" rx="4" fill="${c}"/><path d="M-8 34 L35 0 L78 34 Z" fill="${roof}"/><rect x="12" y="44" width="16" height="16" rx="2" fill="#FFD36B"/><rect x="42" y="44" width="16" height="16" rx="2" fill="#FFD36B"/><rect x="28" y="64" width="14" height="22" rx="2" fill="#2E3B2A"/></g>`;

const SCENES = {
  zima() {
    rnd = 7;
    let snow = "";
    for (let i = 0; i < 90; i++) { const x = Math.round(r() * 1280), y = Math.round(r() * 470); if (skip(x, y)) continue; snow += `<circle cx="${x}" cy="${y}" r="${(1.5 + r() * 1.5).toFixed(1)}" fill="#fff" opacity="${(0.5 + r() * 0.4).toFixed(2)}"/>`; }
    return sky("#173D24", "#3E7A4C") + `<circle cx="1120" cy="95" r="46" fill="#FFF6DA"/>` + ground("#EEF6EA", "#FBF7F0") +
      house(820, 262, "#E58B6B", "#fff") + house(930, 282, "#BFE9B2", "#fff") +
      firTree(760, 270, 1, "#2E7D3A") + firTree(1060, 240, 1.25, "#24622F") + firTree(1190, 280, 0.9, "#2E7D3A") + firTree(700, 310, 0.7, "#24622F") + snow;
  },
  jaro() {
    rnd = 7;
    let fl = "";
    for (let i = 0; i < 70; i++) { const x = 560 + Math.round(r() * 720), y = 340 + Math.round(r() * 100); const c = ["#F4A7B9", "#F2CF6B", "#fff", "#E58B6B"][i % 4]; fl += `<circle cx="${x}" cy="${y}" r="${(3 + r() * 3).toFixed(1)}" fill="${c}"/>`; }
    let petals = "";
    for (let i = 0; i < 30; i++) { const x = Math.round(r() * 1280), y = Math.round(r() * 330); if (skip(x, y)) continue; petals += `<ellipse cx="${x}" cy="${y}" rx="4" ry="2.4" fill="#F9C9D4" opacity=".8" transform="rotate(${Math.round(r() * 180)} ${x} ${y})"/>`; }
    const blossom = Array.from({ length: 14 }, () => `<circle cx="${Math.round(r() * 80 - 40)}" cy="${Math.round(r() * 60)}" r="5" fill="#fff" opacity=".9"/>`).join("");
    const egg = (x, y, c) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="14" fill="${c}"/><path d="M${x - 10} ${y} h20" stroke="#fff" stroke-width="3"/>`;
    const butterfly = (x, y) => `<g transform="translate(${x},${y})"><ellipse cx="-7" cy="0" rx="8" ry="11" fill="#F2CF6B"/><ellipse cx="7" cy="0" rx="8" ry="11" fill="#F2CF6B"/><rect x="-1.5" y="-9" width="3" height="18" rx="1.5" fill="#1F3A24"/></g>`;
    return sky("#1F5A3A", "#6DAE6E") + `<circle cx="1120" cy="95" r="46" fill="#FFF1B8"/><g fill="#fff" opacity=".85"><ellipse cx="880" cy="110" rx="60" ry="20"/><ellipse cx="920" cy="96" rx="40" ry="22"/></g>` +
      ground("#BFE3A6", "#FBF7F0") + house(860, 268, "#F7E6DB", "#E58B6B") +
      roundTree(770, 250, 1, "#F4A7B9", blossom) + roundTree(1080, 230, 1.2, "#9CCB8A", blossom) + roundTree(1210, 290, 0.8, "#F4A7B9", blossom) +
      fl + egg(700, 420, "#F2CF6B") + egg(735, 428, "#E58FA6") + egg(1000, 400, "#5E9CC2") + butterfly(980, 190) + butterfly(1180, 180) + petals;
  },
  leto() {
    const wave = (y, c) => `<path d="M560 ${y} q20 -10 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    const gull = (x, y) => `<path d="M${x - 14} ${y} q7 -8 14 0 q7 -8 14 0" stroke="#fff" stroke-width="3" fill="none"/>`;
    const umbrella = (x, y) => `<g transform="translate(${x},${y})"><path d="M0 0 V90" stroke="#fff" stroke-width="5"/><path d="M-60 0 Q0 -50 60 0 Z" fill="#E58B6B"/><path d="M-20 0 Q0 -50 20 0 Z" fill="#fff"/></g>`;
    return sky("#11545E", "#3E9C9A") + `<circle cx="1110" cy="105" r="56" fill="#FFD36B"/><circle cx="1110" cy="105" r="74" fill="#FFE79A" opacity=".3"/>` +
      `<path d="M560 330 H1280 V470 H560 Z" fill="#2F8FA0"/>` + wave(350, "#7FC8CF") + wave(378, "#7FC8CF") +
      `<g transform="translate(900,250)"><path d="M-50 70 H60 L44 92 H-34 Z" fill="#fff"/><path d="M4 0 V70" stroke="#fff" stroke-width="4"/><path d="M8 6 L50 62 H8 Z" fill="#F2CF6B"/><path d="M0 14 L-30 62 H0 Z" fill="#fff"/></g>` +
      `<path d="M0 452 Q300 400 640 400 T1280 410 L1280 470 L0 470 Z" fill="#F6E3B4"/><path d="M0 460 Q300 440 640 445 T1280 440 L1280 470 L0 470 Z" fill="#FBF7F0"/>` +
      umbrella(700, 330) + gull(780, 150) + gull(820, 175) + gull(1000, 130);
  },
  podzim() {
    rnd = 7;
    let leaves = "";
    for (let i = 0; i < 45; i++) { const x = Math.round(r() * 1280), y = Math.round(r() * 460); if (skip(x, y)) continue; const c = ["#E07B2E", "#F2CF6B", "#C8553D"][i % 3]; leaves += `<path d="M${x} ${y} q8 -8 14 0 q-8 8 -14 0z" fill="${c}" opacity=".9" transform="rotate(${Math.round(r() * 360)} ${x} ${y})"/>`; }
    const pumpkin = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="0" cy="0" rx="26" ry="20" fill="#E07B2E"/><ellipse cx="0" cy="0" rx="10" ry="20" fill="#F0913F"/><path d="M0 -20 q2 -10 9 -12" stroke="#4E6B2E" stroke-width="5" fill="none"/></g>`;
    return sky("#3D2A17", "#9A5A26") + `<circle cx="1120" cy="95" r="46" fill="#FFE2A8"/>` +
      `<g transform="translate(860,120) rotate(-12)"><path d="M0 -40 L30 0 L0 50 L-30 0 Z" fill="#5E9CC2"/><path d="M0 -40 V50 M-30 0 H30" stroke="#fff" stroke-width="3"/><path d="M0 50 q-20 30 10 50 q30 20 -10 60" stroke="#fff" stroke-width="2.5" fill="none"/><path d="M-4 80 l8 4 -8 4z M2 110 l8 4 -8 4z" fill="#F2CF6B"/></g>` +
      ground("#E9C9A0", "#FBF7F0") + house(940, 272, "#F7E6DB", "#C8553D") +
      roundTree(760, 260, 1, "#E07B2E") + roundTree(1090, 230, 1.2, "#C8553D") + roundTree(1210, 290, 0.8, "#F2CF6B") + roundTree(690, 310, 0.6, "#C8553D") +
      pumpkin(820, 410, 1) + pumpkin(870, 420, 0.7) + pumpkin(1150, 395, 0.9) + leaves;
  },
};

