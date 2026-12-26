/* הדמות בפתיחה נשארת במקום. מה שזז הוא העניבה: היא נגללת מקצה השולחן כשהדף נפתח, ואז מתנדנדת קלות,
   ומגיבה לעכבר ולגלילה. מי שביקש להפחית תנועה, או בלי סקריפט, רואה את האיור השלם. */
(() => {
  const fig = document.querySelector('[data-hero-fig]');
  if (!fig || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // מידות בפיקסלים של hero-tie.webp ו־hero-desk.webp: העניבה תלויה מקצה השולחן ועד החוד
  const W = 480, H = 746, LEN = 700, AXIS = 237, STEP = 2;
  const widthAt = (y) => 183 + Math.min(y, 556) * .1;

  const load = (src) => { const i = new Image(); i.src = src; return i.decode().then(() => i); };
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.className = 'heroc__tie';

  Promise.all([load('assets/art/hero-tie.webp'), load('assets/art/hero-desk.webp'), fig.querySelector('img').decode()]).then(([tie, desk]) => {
    let scale = 1, raf = 0, last = 0, clock = 0;
    let a = 0, va = 0, b = 0, vb = 0; // החלק העליון של הבד, והחוד שמגיע אחריו
    const push = (v) => { va += Math.max(-.5, Math.min(.5, v)); };

    const paint = () => {
      const t = Math.min(1, clock / 1250), out = LEN * (1 - Math.pow(1 - t, 3)) + (H - LEN) * t;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.drawImage(desk, 0, 0);
      for (let y = 0; y < out; y += STEP) {
        const u = y / LEN, sy = y + H - out;
        if (sy > H - STEP) break;
        // בזמן הגלילה הבד יוצא מהקצה ברוחב של הקצה, ומתרחב כלפי מטה
        const free = Math.min(1, y / 260), k = 1 + (widthAt(y) / widthAt(sy) - 1) * (1 - free) * (t < 1 ? 1 : 0);
        const x = LEN * (a * .55 * Math.pow(u, 1.5) + b * .45 * u * u * u);
        ctx.drawImage(tie, 0, sy, W, STEP, AXIS + x - AXIS * k, y, W * k, STEP + .6);
      }
    };
    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(.034, (now - last) / 1000 || 0); last = now;
      const before = clock; clock += dt * 1000;
      if (before < 950 && clock >= 950) push(.34);
      const breeze = Math.sin(clock / 1900) * .1 + Math.sin(clock / 1130) * .05;
      va += (-15 * a - 1.5 * va + breeze) * dt; a += va * dt;
      vb += (34 * (a - b) - 2.6 * vb) * dt; b += vb * dt;
      paint();
    };
    const size = () => {
      const w = Math.min(W, Math.round(canvas.clientWidth * Math.min(3, devicePixelRatio || 1)));
      if (w && canvas.width !== w) { canvas.width = w; canvas.height = Math.round(w * H / W); scale = w / W; paint(); }
    };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };

    fig.append(canvas); size();
    addEventListener('resize', size);
    new IntersectionObserver(([e]) => { if (!e.isIntersecting) stop(); else if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }).observe(canvas);

    let scroll = scrollY;
    addEventListener('scroll', () => { const d = scrollY - scroll; scroll = scrollY; if (raf && clock > 1300) push(d * .0009); }, { passive: true });
    if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', (e) => {
      if (!raf || clock < 1300) return;
      const r = canvas.getBoundingClientRect();
      if (e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) push(e.movementX * .006);
    }, { passive: true });
  }).catch(() => {});
})();
