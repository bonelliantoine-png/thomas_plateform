/* Direction C · Luminescence. Le peintre est celui de kit.js (direction retenue). */
window.DA = {
  letter: 'C', name: 'Luminescence', fogStep: 125, fogLabelSize: 44,
  sound: { pad: [98, 146.8, 196], wave: 'sine', scale: [659.3, 784, 987.8, 1174.7, 1318.5, 1568], cutoff: 700, delay: 0.33, feedback: 0.42 },
  css: ':root{--z-known:#7df3ff;--z-brume:#8ea6dc;--z-brume-ink:#c3d2f5;--z-fog:#2b3a62;--z-fog-ink:#5a6e9e;--ui-accent-text:#7df3ff;--ui-chip-on:rgba(125,243,255,.08);' +
    '--stage-bg:radial-gradient(90% 70% at 50% 85%,#0f2c4d 0%,#071730 55%,#030a18 100%)}' +
    '.gauge-l b{color:#fff}.g-fog{background:repeating-linear-gradient(135deg,#2b3a62 0 6px,#24335a 6px 12px)}' +
    '.g-brume{background:repeating-linear-gradient(90deg,#8ea6dc 0 4px,#6f88c2 4px 6px)}.g-known{box-shadow:0 0 10px #7df3ff}' +
    '.btn-p{text-shadow:none}',
  mark: function () {
    return '<svg class="brand-mark" viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="14" fill="#071a33"/>' +
      '<path d="M5 19C7 12 11 9 15 9s8 3 10 10" fill="none" stroke="#5ff0b8" stroke-width="1.4"/><path d="M8.5 19C10 14.5 12.5 12.5 15 12.5s5 2 6.5 6.5" fill="none" stroke="#b29bff" stroke-width="1.4"/>' +
      '<circle cx="15" cy="16" r="2.2" fill="#fff3b0"/><circle cx="15" cy="16" r="5" fill="#fff3b0" fill-opacity=".18"/><path d="M4 22H26" stroke="#7df3ff" stroke-width="1.2" stroke-opacity=".6"/></svg>';
  },
  pedestal: function () {
    var R = MondeKit.util.rng(4), st = '';
    for (var i = 0; i < 60; i++) st += '<circle cx="' + (R() * 400).toFixed(1) + '" cy="' + (R() * 230).toFixed(1) + '" r="' + (0.5 + R() * 1.2).toFixed(1) + '" fill="#bfe9ff" fill-opacity="' + (0.2 + R() * 0.5).toFixed(2) + '"' + (i % 7 ? '' : ' class="mk-twinkle" style="animation-delay:' + (R() * 4).toFixed(1) + 's"') + '/>';
    return '<svg class="pedestal" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' + st +
      '<ellipse cx="200" cy="278" rx="190" ry="30" fill="url(#' + MondeKit.util.glowId('#7df3ff') + ')"/>' +
      '<ellipse cx="200" cy="279" rx="132" ry="22" fill="#0b2232" stroke="#d9f7ff" stroke-opacity=".8" stroke-width="1.4"/>' +
      '<ellipse cx="200" cy="277" rx="100" ry="15" fill="none" stroke="#5ff0b8" stroke-opacity=".6"/>' +
      '<ellipse cx="200" cy="276" rx="68" ry="10" fill="none" stroke="#b29bff" stroke-opacity=".6"/>' +
      '<ellipse cx="200" cy="279" rx="150" ry="28" fill="none" stroke="#5ee7ff" stroke-opacity=".12" stroke-width="14"/></svg>';
  }
};
