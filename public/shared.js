// Sdílené pomůcky pro stránky e-shopu
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const BADGES = { "novinka": "Novinka", "rucni-vyroba": "Ruční výroba", "tip-na-darek": "Tip na dárek", "doprodej": "Doprodej" };

const ICONS = {
  hat: '<svg viewBox="0 0 64 64"><path d="M14 46 Q24 10 46 14 L50 30 Q40 22 34 46 Z" fill="#fff"/><circle cx="50" cy="14" r="6" fill="#fff"/><rect x="10" y="44" width="34" height="9" rx="4.5" fill="#fff"/></svg>',
  tree: '<svg viewBox="0 0 64 64"><path d="M32 6 L18 28 L26 28 L14 46 L50 46 L38 28 L46 28 Z" fill="#fff"/><rect x="28" y="46" width="8" height="10" fill="#fff"/></svg>',
  cup: '<svg viewBox="0 0 64 64"><rect x="14" y="20" width="28" height="32" rx="6" fill="#fff"/><path d="M42 28 h6 a8 8 0 0 1 0 16 h-6" stroke="#fff" stroke-width="5" fill="none"/></svg>',
  heart: '<svg viewBox="0 0 64 64"><path d="M32 54 L12 34 a10 10 0 0 1 20 -14 a10 10 0 0 1 20 14 Z" fill="#fff"/></svg>',
};

const ILLUSTRATIONS = {
  tee: (c) => `<svg viewBox="0 0 120 120"><path d="M40 18 L20 30 L8 52 L26 60 L30 50 L30 104 L90 104 L90 50 L94 60 L112 52 L100 30 L80 18 Q60 34 40 18 Z" fill="${c}"/><circle cx="60" cy="66" r="14" fill="#fff"/><circle cx="60" cy="48" r="9" fill="#fff"/><circle cx="57" cy="46" r="1.6" fill="#1F3A24"/><circle cx="63" cy="46" r="1.6" fill="#1F3A24"/><path d="M58 51 l6 1 -6 1z" fill="#FF8A3D"/></svg>`,
  scarf: (c) => `<svg viewBox="0 0 120 120"><path d="M28 22 Q60 44 92 22 L94 38 Q60 60 26 38 Z" fill="${c}"/><path d="M70 44 L80 104 L62 104 L56 48 Z" fill="${c}"/><path d="M34 30 Q60 46 88 30" stroke="#fff" stroke-width="3" stroke-dasharray="4 5" fill="none"/><path d="M62 104 v8 M67 104 v8 M72 104 v8 M77 104 v8" stroke="${c}" stroke-width="3"/></svg>`,
  mug: () => `<svg viewBox="0 0 120 120"><rect x="26" y="34" width="56" height="64" rx="10" fill="#fff"/><path d="M82 48 h10 a13 13 0 0 1 0 26 h-10" fill="none" stroke="#fff" stroke-width="7"/><path d="M40 64 l14 -18 14 18z" fill="#2E7D3A"/><rect x="51" y="64" width="6" height="8" fill="#6B4226"/><path d="M44 26 q5 -9 0 -16 M60 26 q5 -9 0 -16" stroke="#fff" stroke-width="3" fill="none"/></svg>`,
  devil: (c) => `<svg viewBox="0 0 120 120"><circle cx="60" cy="64" r="34" fill="${c}"/><path d="M34 40 L28 14 L46 34 Z M86 40 L92 14 L74 34 Z" fill="${c}"/><circle cx="48" cy="60" r="5" fill="#fff"/><circle cx="72" cy="60" r="5" fill="#fff"/><circle cx="49" cy="61" r="2.5" fill="#1F3A24"/><circle cx="73" cy="61" r="2.5" fill="#1F3A24"/><path d="M46 78 Q60 90 74 78" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`,
};

