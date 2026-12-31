/* StudyPaws: Animated Aesthetic Wallpapers + SVG Cat & Dog Focus Buddies */

window.SP_WALLPAPERS = [
  { id: 'sakura', name: 'Midnight Sakura', sub: 'Moonlit drifting petals', bg: '#110d1e', preview: 'linear-gradient(155deg,#1d1136,#3b1d52,#7a3e65)' },
  { id: 'rain', name: 'Tokyo Rain', sub: 'Window drops & warm glow', bg: '#0b1420', preview: 'linear-gradient(155deg,#0f2033,#1e3b52,#3c5d72)' },
  { id: 'fireplace', name: 'Cozy Fireplace', sub: 'Warm embers & snow', bg: '#1a100c', preview: 'linear-gradient(155deg,#2d140e,#5e2a17,#a85224)' },
  { id: 'matcha', name: 'Matcha Cafe', sub: 'Sunlit calm & dust motes', bg: '#101b16', preview: 'linear-gradient(155deg,#173026,#28523f,#52796f)' },
  { id: 'starry', name: 'Starry Observatory', sub: 'Twinkling constellations', bg: '#090b1d', preview: 'linear-gradient(155deg,#090b24,#1d1f4f,#432e73)' },
  { id: 'sunset', name: 'Pastel Sunset', sub: 'Rose clouds & dusk glow', bg: '#1f1120', preview: 'linear-gradient(155deg,#2d193d,#7c3e66,#e08b82)' },
];

window.SP_COATS = {
  cat: [
    { id: 'mochi', name: 'Cream Mochi', body: '#fff1e1', ear: '#f4c7a1', accent: '#f7a8b8', patch: '#e6c2a2', eye: '#2b1e2f', nose: '#f28ca8' },
    { id: 'calico', name: 'Calico Latte', body: '#fff7ee', ear: '#d97b43', accent: '#3d3345', patch: '#e68c4c', eye: '#261d2e', nose: '#f094a8' },
    { id: 'tuxedo', name: 'Tuxedo', body: '#2c2c3c', ear: '#3f3f54', accent: '#f6f6fb', patch: '#ffffff', eye: '#fde68a', nose: '#f5a3b7' },
    { id: 'shadow', name: 'Midnight', body: '#1f1d2e', ear: '#2d2842', accent: '#c4b5fd', patch: '#3b3257', eye: '#a7f3d0', nose: '#d8b4fe' },
  ],
  dog: [
    { id: 'shiba', name: 'Shiba Inu', body: '#eab06a', ear: '#c87f3c', accent: '#fff2df', patch: '#fff4e4', eye: '#2a1c19', nose: '#2d1e1e' },
    { id: 'golden', name: 'Golden Pup', body: '#f2c97d', ear: '#d9a452', accent: '#fff5d9', patch: '#fae0a8', eye: '#2b1e16', nose: '#33221c' },
    { id: 'corgi', name: 'Corgi Toast', body: '#e5954d', ear: '#c97232', accent: '#ffffff', patch: '#fffaf2', eye: '#281d1b', nose: '#261918' },
    { id: 'husky', name: 'Snow Husky', body: '#5a6378', ear: '#41495c', accent: '#f4f7fb', patch: '#eef2f7', eye: '#7dd3fc', nose: '#1f2430' },
  ]
};

window.SP_PET_GUIDES = {
  idle: [
    "Ready for a calm 30-minute sprint? Tap me anytime for a boost!",
    "Pick your favorite lo-fi vibe and let's make quiet progress.",
    "Small consistent sessions beat cramming. We've got this!",
    "Fill a glass of water before we start your study block."
  ],
  focus: [
    "Deep focus mode! I've got my headphones on right beside you.",
    "Unclench your jaw and drop your shoulders. Keep flowing!",
    "Group text stays locked until our break — stay in the zone.",
    "One paragraph, one problem, one step at a time. Proud of you!"
  ],
  break: [
    "Break time! Stretch your arms, blink 20 times, and sip water.",
    "Yay! Break group chat is unlocked — say hi to your study crew!",
    "Look at something 20 feet away for 20 seconds to rest your eyes.",
    "Great focus sprint! Enjoy this guilt-free recharge."
  ],
  petted: [
    "Purrr~ Thanks for the pets! Extra focus luck unlocked!",
    "Boop! I believe in you so much!",
    "Hehe, cozy head pats make studying way better!",
    "Wag wag! Let's crush the next goal together!"
  ]
};

window.renderPetSvg = function (species, coatId, mood, showHeadphones) {
  const list = window.SP_COATS[species] || window.SP_COATS.cat;
  const c = list.find(x => x.id === coatId) || list[0];
  const hp = showHeadphones !== false;
  const happy = mood === 'break' || mood === 'petted';
  const focused = mood === 'focus';

  const eyes = happy
    ? `<path d="M34 54 Q39 48 44 54" stroke="${c.eye}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
       <path d="M56 54 Q61 48 66 54" stroke="${c.eye}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`
    : focused
    ? `<circle cx="39" cy="53" r="3.4" fill="${c.eye}"/><circle cx="40.2" cy="51.8" r="1.1" fill="#fff"/>
       <circle cx="61" cy="53" r="3.4" fill="${c.eye}"/><circle cx="62.2" cy="51.8" r="1.1" fill="#fff"/>
       <path d="M35 46 L43 48" stroke="${c.eye}" stroke-width="1.6" stroke-linecap="round" opacity="0.5"/>
       <path d="M65 46 L57 48" stroke="${c.eye}" stroke-width="1.6" stroke-linecap="round" opacity="0.5"/>`
    : `<circle cx="39" cy="53" r="3.8" fill="${c.eye}"/><circle cx="40.4" cy="51.5" r="1.3" fill="#fff"/>
       <circle cx="61" cy="53" r="3.8" fill="${c.eye}"/><circle cx="62.4" cy="51.5" r="1.3" fill="#fff"/>`;

  const headphones = hp ? `
    <path d="M22 49 C22 22, 78 22, 78 49" fill="none" stroke="#c4b5fd" stroke-width="5.2" stroke-linecap="round"/>
    <rect x="14" y="45" width="11" height="19" rx="5.5" fill="#f9a8d4" stroke="#2d2040" stroke-width="1.8"/>
    <rect x="75" y="45" width="11" height="19" rx="5.5" fill="#f9a8d4" stroke="#2d2040" stroke-width="1.8"/>
  ` : '';

  const accessory = happy
    ? `<g transform="translate(69,69)">
         <rect x="0" y="6" width="14" height="12" rx="3" fill="#fff7ed" stroke="#6ee7b7" stroke-width="1.8"/>
         <rect x="2" y="8" width="10" height="5" rx="1.5" fill="#86efac"/>
         <path d="M4 3 Q5 0 4 -2 M9 3 Q10 0 9 -2" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round" opacity="0.8"/>
       </g>`
    : focused
    ? `<g transform="translate(26,76)">
         <rect x="0" y="0" width="48" height="12" rx="3" fill="#a78bfa" opacity="0.9"/>
         <line x1="24" y1="0" x2="24" y2="12" stroke="#1e1b33" stroke-width="1.5"/>
         <rect x="5" y="3" width="14" height="2" rx="1" fill="#fff" opacity="0.7"/>
         <rect x="29" y="3" width="14" height="2" rx="1" fill="#fff" opacity="0.7"/>
       </g>`
    : '';

  if (species === 'dog') {
    return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <!-- Tail -->
      <path d="M74 74 Q88 64 85 52" fill="none" stroke="${c.body}" stroke-width="8" stroke-linecap="round"/>
      <!-- Body -->
      <ellipse cx="50" cy="79" rx="24" ry="16" fill="${c.body}"/>
      <ellipse cx="50" cy="81" rx="13" ry="10" fill="${c.patch}"/>
      <!-- Floppy/Pointed Dog Ears -->
      <path d="M26 38 L22 18 L40 29 Z" fill="${c.ear}" stroke="#231924" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M74 38 L78 18 L60 29 Z" fill="${c.ear}" stroke="#231924" stroke-width="1.4" stroke-linejoin="round"/>
      <!-- Head -->
      <ellipse cx="50" cy="52" rx="27" ry="23" fill="${c.body}"/>
      <!-- Cream muzzle & brows -->
      <ellipse cx="50" cy="60" rx="15" ry="10" fill="${c.patch}"/>
      <circle cx="40" cy="45" r="2.6" fill="${c.patch}" opacity="0.9"/>
      <circle cx="60" cy="45" r="2.6" fill="${c.patch}" opacity="0.9"/>
      <!-- Cheeks -->
      <ellipse cx="32" cy="58" rx="4.2" ry="2.6" fill="#f9a8d4" opacity="0.55"/>
      <ellipse cx="68" cy="58" rx="4.2" ry="2.6" fill="#f9a8d4" opacity="0.55"/>
      ${eyes}
      <!-- Nose & smile -->
      <ellipse cx="50" cy="58" rx="4" ry="2.8" fill="${c.nose}"/>
      <path d="M44 63 Q50 67.5 56 63" stroke="#2d1e24" stroke-width="2" fill="none" stroke-linecap="round"/>
      <!-- Paws -->
      <ellipse cx="37" cy="90" rx="7" ry="4.5" fill="${c.patch}"/>
      <ellipse cx="63" cy="90" rx="7" ry="4.5" fill="${c.patch}"/>
      ${headphones}
      ${accessory}
    </svg>`;
  }

  // Cat SVG
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <!-- Tail -->
    <path d="M72 78 C89 76 92 56 80 48" fill="none" stroke="${c.body}" stroke-width="7.5" stroke-linecap="round"/>
    <!-- Body -->
    <ellipse cx="50" cy="79" rx="23" ry="16" fill="${c.body}"/>
    <ellipse cx="50" cy="81" rx="12" ry="10" fill="${c.accent}" opacity="0.35"/>
    <!-- Cat Ears -->
    <path d="M25 40 L24 15 L44 30 Z" fill="${c.body}"/>
    <path d="M28 36 L27 21 L39 30 Z" fill="${c.ear}" opacity="0.75"/>
    <path d="M75 40 L76 15 L56 30 Z" fill="${c.body}"/>
    <path d="M72 36 L73 21 L61 30 Z" fill="${c.ear}" opacity="0.75"/>
    <!-- Head -->
    <ellipse cx="50" cy="52" rx="26.5" ry="22.5" fill="${c.body}"/>
    <!-- Cute forehead patch -->
    <path d="M42 31 Q50 28 58 31 Q55 39 50 40 Q45 39 42 31 Z" fill="${c.patch}" opacity="0.65"/>
    <!-- Cheeks -->
    <ellipse cx="32" cy="58" rx="4.5" ry="2.7" fill="#f9a8d4" opacity="0.6"/>
    <ellipse cx="68" cy="58" rx="4.5" ry="2.7" fill="#f9a8d4" opacity="0.6"/>
    ${eyes}
    <!-- Nose & mouth -->
    <path d="M47 58 L53 58 L50 61 Z" fill="${c.nose}"/>
    <path d="M44 63 Q47 66 50 62 Q53 66 56 63" stroke="#2d1e2e" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <!-- Whiskers -->
    <path d="M24 57 L33 58 M24 62 L33 61 M76 57 L67 58 M76 62 L67 61" stroke="${c.eye}" stroke-width="1.3" stroke-linecap="round" opacity="0.45"/>
    <!-- Paws -->
    <ellipse cx="38" cy="90" rx="6.5" ry="4.5" fill="${c.accent}" opacity="0.8"/>
    <ellipse cx="62" cy="90" rx="6.5" ry="4.5" fill="${c.accent}" opacity="0.8"/>
    ${headphones}
    ${accessory}
  </svg>`;
};

/* Animated Canvas Wallpaper Engine */
window.WallpaperEngine = (function () {
  let canvas, ctx, w = 0, h = 0, raf = null;
  let theme = 'sakura';
  let particles = [];
  let t = 0;

  function resize() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function seed() {
    particles = [];
    const count = theme === 'rain' ? 75 : theme === 'starry' ? 95 : 42;
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * (w || 400),
        y: Math.random() * (h || 800),
        r: 1.5 + Math.random() * 4.5,
        vx: (Math.random() - 0.5) * 0.6,
        vy: 0.4 + Math.random() * 1.4,
        a: 0.25 + Math.random() * 0.65,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.04,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  function drawBg() {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    if (theme === 'sakura') {
      g.addColorStop(0, '#140f2d'); g.addColorStop(0.55, '#2b1b47'); g.addColorStop(1, '#4b2a54');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      // Soft Moon
      const mg = ctx.createRadialGradient(w * 0.78, h * 0.16, 10, w * 0.78, h * 0.16, 110);
      mg.addColorStop(0, 'rgba(255,235,245,0.9)'); mg.addColorStop(0.32, 'rgba(249,168,212,0.3)'); mg.addColorStop(1, 'rgba(249,168,212,0)');
      ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(w * 0.78, h * 0.16, 110, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,241,246,0.9)'; ctx.beginPath(); ctx.arc(w * 0.78, h * 0.16, 26, 0, Math.PI * 2); ctx.fill();
    } else if (theme === 'rain') {
      g.addColorStop(0, '#0a1424'); g.addColorStop(0.6, '#142b42'); g.addColorStop(1, '#1e3a52');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      // Warm distant Tokyo bokeh
      [[0.2,0.72,90,'rgba(251,191,36,0.16)'],[0.72,0.65,120,'rgba(125,211,252,0.16)'],[0.5,0.85,140,'rgba(244,114,182,0.11)']].forEach(b => {
        const bg = ctx.createRadialGradient(w*b[0],h*b[1],5,w*b[0],h*b[1],b[2]);
        bg.addColorStop(0,b[3]); bg.addColorStop(1,'transparent');
        ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(w*b[0],h*b[1],b[2],0,Math.PI*2); ctx.fill();
      });
    } else if (theme === 'fireplace') {
      g.addColorStop(0, '#180e0c'); g.addColorStop(0.55, '#3b1c12'); g.addColorStop(1, '#6b2f16');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      const pulse = 1 + Math.sin(t * 2.4) * 0.08;
      const fg = ctx.createRadialGradient(w*0.5, h*0.92, 10, w*0.5, h*0.92, 260*pulse);
      fg.addColorStop(0,'rgba(253,186,116,0.45)'); fg.addColorStop(0.5,'rgba(251,146,60,0.18)'); fg.addColorStop(1,'transparent');
      ctx.fillStyle = fg; ctx.fillRect(0,0,w,h);
    } else if (theme === 'matcha') {
      g.addColorStop(0, '#12221c'); g.addColorStop(0.55, '#1f3f33'); g.addColorStop(1, '#345e4b');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      // Sunbeam
      const sg = ctx.createLinearGradient(0, 0, w * 0.85, h * 0.7);
      sg.addColorStop(0, 'rgba(217,249,157,0.18)'); sg.addColorStop(1, 'transparent');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(w*0.65,0); ctx.lineTo(w,h*0.75); ctx.lineTo(w*0.2,h*0.75); ctx.closePath(); ctx.fill();
    } else if (theme === 'starry') {
      g.addColorStop(0, '#07091b'); g.addColorStop(0.6, '#14173e'); g.addColorStop(1, '#2b2058');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      const ng = ctx.createRadialGradient(w*0.32,h*0.35,20,w*0.32,h*0.35,220);
      ng.addColorStop(0,'rgba(192,132,252,0.22)'); ng.addColorStop(1,'transparent');
      ctx.fillStyle = ng; ctx.fillRect(0,0,w,h);
    } else {
      g.addColorStop(0, '#2a1638'); g.addColorStop(0.5, '#6a345a'); g.addColorStop(0.82, '#c86c79'); g.addColorStop(1, '#efaa84');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      const sun = ctx.createRadialGradient(w*0.5,h*0.68,12,w*0.5,h*0.68,180);
      sun.addColorStop(0,'rgba(255,237,213,0.75)'); sun.addColorStop(0.45,'rgba(253,186,116,0.28)'); sun.addColorStop(1,'transparent');
      ctx.fillStyle = sun; ctx.fillRect(0,0,w,h);
    }
  }

  function frame() {
    t += 0.016;
    drawBg();

    for (const p of particles) {
      if (theme === 'sakura') {
        p.x += Math.sin(t + p.phase) * 0.55 - 0.35;
        p.y += p.vy * 0.72;
        p.rot += p.vrot;
        if (p.y > h + 15) { p.y = -15; p.x = Math.random() * w; }
        if (p.x < -15) p.x = w + 15;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = `rgba(251, 182, 206, ${p.a})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r * 1.4, p.r * 0.78, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (theme === 'rain') {
        p.x -= 0.45;
        p.y += p.vy * 5.8 + 3;
        if (p.y > h + 20) { p.y = -20; p.x = Math.random() * (w + 60); }
        ctx.strokeStyle = `rgba(186, 230, 253, ${p.a * 0.55})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - 3, p.y + 16 + p.r * 2);
        ctx.stroke();
      } else if (theme === 'fireplace') {
        p.x += Math.sin(t * 2 + p.phase) * 0.6;
        p.y -= p.vy * 0.9 + 0.25;
        if (p.y < -15) { p.y = h + 15; p.x = w * 0.15 + Math.random() * w * 0.7; }
        ctx.fillStyle = `rgba(253, 186, 116, ${p.a * 0.75})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.68, 0, Math.PI * 2); ctx.fill();
      } else if (theme === 'starry') {
        const tw = 0.3 + 0.7 * Math.abs(Math.sin(t * 1.1 + p.phase));
        ctx.fillStyle = `rgba(224, 231, 255, ${p.a * tw})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.45, 0, Math.PI * 2); ctx.fill();
      } else {
        // Matcha dust motes / Sunset shimmer
        p.x += Math.sin(t * 0.5 + p.phase) * 0.3;
        p.y -= p.vy * 0.22;
        if (p.y < -15) { p.y = h + 15; p.x = Math.random() * w; }
        const col = theme === 'matcha' ? '217, 249, 157' : '255, 224, 200';
        ctx.fillStyle = `rgba(${col}, ${p.a * 0.45})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.85, 0, Math.PI * 2); ctx.fill();
      }
    }
    raf = requestAnimationFrame(frame);
  }

  return {
    init(canvasEl, initialTheme) {
      canvas = canvasEl;
      ctx = canvas.getContext('2d');
      theme = initialTheme || 'sakura';
      resize();
      seed();
      window.addEventListener('resize', resize);
      if (raf) cancelAnimationFrame(raf);
      frame();
    },
    setTheme(next) {
      theme = next || 'sakura';
      seed();
    }
  };
})();
