'use strict';
(() => {
  const canvas = document.querySelector('#game');
  const ctx = canvas.getContext('2d');
  const result = document.querySelector('#result');
  const W = 360, H = 640;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 3);
  canvas.width = W * pixelRatio; canvas.height = H * pixelRatio;
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  const arena = { left: 18, right: 342, top: 120, bottom: 591 };
  const walls = [ { x: 18, y: 416, w: 211, h: 7 }, { x: 135, y: 280, w: 207, h: 7 } ];
  const sparkPositions = [ [64, 535], [293, 466], [290, 335], [65, 265], [180, 193] ];
  let state, player, sparks, enemies, particles, aim, dash, time, collected, notice, noticeTime, flash;
  let lastFrame = 0;
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

  function reset() {
    state = 'playing';
    player = { x: 180, y: 552, r: 9, health: 3, immune: 0 };
    sparks = sparkPositions.map(([x, y]) => ({ x, y, taken: false }));
    enemies = [ { x: 80, y: 489, r: 12 }, { x: 280, y: 363, r: 12 } ];
    particles = []; aim = null; dash = null; time = 0; collected = 0; flash = 0;
    notice = 'Gather all five sparks'; noticeTime = 3;
    result.hidden = true;
  }

  function blocked(x, y) {
    const r = player.r;
    if (x < arena.left + r || x > arena.right - r || y < arena.top + r || y > arena.bottom - r) return true;
    return walls.some(w => {
      const nearestX = clamp(x, w.x, w.x + w.w);
      const nearestY = clamp(y, w.y, w.y + w.h);
      return Math.hypot(x - nearestX, y - nearestY) < r;
    });
  }

  function vector() {
    if (!aim) return null;
    const dx = aim.x - player.x, dy = aim.y - player.y;
    const length = Math.hypot(dx, dy);
    if (length < 10) return null;
    const charge = clamp(aim.age / .32, 0, 1);
    return { x: dx / length, y: dy / length, length: Math.min(length, 78 + 34 * charge), charge };
  }

  // Both the preview and live dash use the same subpixel sweep. Thin walls cannot be skipped.
  function sweep(x, y, dx, dy) {
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy)));
    for (let i = 1; i <= steps; i++) {
      const nx = x + dx / steps, ny = y + dy / steps;
      if (blocked(nx, ny)) return { x, y, hit: true };
      x = nx; y = ny;
    }
    return { x, y, hit: false };
  }

  function burst(x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2, speed = 25 + Math.random() * 85;
      particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: .45, color });
    }
  }

  function finish(won) {
    state = won ? 'won' : 'lost'; aim = null; dash = null;
    document.querySelector('#result-eyebrow').textContent = won ? 'SIGNAL RESTORED' : 'SIGNAL LOST';
    document.querySelector('#result-title').textContent = won ? 'Harbor alight.' : 'Out of pulse.';
    document.querySelector('#result-detail').textContent = won ? 'Five sparks delivered. You brought the beacon home.' : `${collected} of 5 sparks gathered. Watch the sentries and dash through their gaps.`;
    document.querySelector('#retry').textContent = won ? 'Play again' : 'Try again';
    result.hidden = false;
  }

  function update(dt) {
    particles.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; });
    particles = particles.filter(p => p.life > 0);
    if (state !== 'playing') return;
    time += dt; flash = Math.max(0, flash - dt); noticeTime -= dt;
    player.immune = Math.max(0, player.immune - dt);
    enemies[0].x = 180 + Math.sin(time * 1.12 - 1.1) * 112;
    enemies[1].x = 180 + Math.sin(time * 1.3 + 1.4) * 109;
    enemies[1].y = 357 + Math.sin(time * .82) * 17;
    if (aim) aim.age += dt;
    if (dash) {
      const distance = Math.min(dash.remaining, 760 * dt);
      const next = sweep(player.x, player.y, dash.x * distance, dash.y * distance);
      particles.push({ x: player.x, y: player.y, vx: 0, vy: 0, life: .18, color: '#78f6df' });
      player.x = next.x; player.y = next.y;
      dash.remaining -= distance;
      if (next.hit || dash.remaining <= .01) {
        if (next.hit) { burst(player.x, player.y, '#6d9db3', 5); notice = 'Wall blocked the dash'; noticeTime = 1.2; }
        dash = null;
      }
    }
    for (const spark of sparks) {
      if (!spark.taken && dist(player, spark) < 20) {
        spark.taken = true; collected++; burst(spark.x, spark.y, '#ffd488');
        notice = collected === 5 ? 'EXIT OPEN — reach the beacon ↑' : `Spark found · ${collected} / 5`;
        noticeTime = 2.2;
      }
    }
    for (const enemy of enemies) {
      if (player.immune <= 0 && dist(player, enemy) < player.r + enemy.r) {
        player.health--; player.immune = 1.45; flash = .2;
        burst(player.x, player.y, '#fa8ca8', 16);
        notice = 'Hit! Keep moving'; noticeTime = 1.8;
        if (player.health === 0) { finish(false); return; }
      }
    }
    if (collected === 5 && dist(player, { x: 180, y: 143 }) < 25) finish(true);
  }

  function text(str, x, y, size, color, align = 'left', weight = 500) {
    ctx.fillStyle = color; ctx.font = `${weight} ${size}px system-ui, sans-serif`; ctx.textAlign = align; ctx.fillText(str, x, y);
  }
  function circle(x, y, r, color) { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
  function diamond(x, y, r, color, angle = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle + Math.PI / 4); ctx.fillStyle = color; ctx.fillRect(-r / 1.414, -r / 1.414, r * 1.414, r * 1.414); ctx.restore();
  }
  function draw() {
    ctx.clearRect(0, 0, W, H); ctx.fillStyle = '#09141f'; ctx.fillRect(0, 0, W, H);
    text('PULSE HARBOR', 20, 39, 18, '#e7f3fa', 'left', 750);
    text('BRING THE BEACON HOME', 20, 57, 8, '#769bab', 'left', 650);
    text('SPARKS', 20, 91, 9, '#7896a8'); text(`${collected} / 5`, 70, 93, 18, '#ffd488', 'left', 700);
    text('HULL', 224, 91, 9, '#7896a8');
    for (let i = 0; i < 3; i++) diamond(273 + i * 22, 87, 7, i < player.health ? '#ef92aa' : '#273845');
    ctx.strokeStyle = '#213745'; ctx.lineWidth = 1; ctx.strokeRect(18.5, 120.5, 323, 470);
    ctx.fillStyle = '#152632';
    for (let x = 33; x < 340; x += 22) for (let y = 133; y < 590; y += 22) ctx.fillRect(x, y, 1, 1);

    // Visible exit is present from the start, then pulses once unlocked.
    const unlocked = collected === 5;
    ctx.fillStyle = unlocked ? '#214f48' : '#172a36'; ctx.fillRect(151, 121, 58, 38);
    ctx.strokeStyle = unlocked ? '#89f5d6' : '#486474'; ctx.lineWidth = 2; ctx.strokeRect(151, 121, 58, 38);
    text(unlocked ? 'EXIT ↑' : 'EXIT ◇', 180, 145, 11, unlocked ? '#b9ffe8' : '#7898aa', 'center', 750);
    if (unlocked) { ctx.strokeStyle = `rgba(137,245,214,${.25 + .2 * Math.sin(time * 4)})`; ctx.strokeRect(146, 117, 68, 46); }
    for (const w of walls) {
      ctx.fillStyle = '#345063'; ctx.fillRect(w.x, w.y, w.w, w.h);
      ctx.fillStyle = '#6f91a4'; ctx.fillRect(w.x, w.y, w.w, 1);
    }
    for (let i = 0; i < sparks.length; i++) {
      const spark = sparks[i]; if (spark.taken) continue;
      circle(spark.x, spark.y, 13 + Math.sin(time * 3 + i) * 2, '#ffd4880b');
      diamond(spark.x, spark.y, 7, '#ffd488', time * .5);
      circle(spark.x, spark.y, 2, '#fff3d4');
    }
    // Faint patrol guides show the sentries' lanes.
    ctx.strokeStyle = '#e8779a14'; ctx.setLineDash([3, 6]); ctx.beginPath(); ctx.moveTo(68, 489); ctx.lineTo(292, 489); ctx.moveTo(71, 357); ctx.lineTo(289, 357); ctx.stroke(); ctx.setLineDash([]);
    for (const enemy of enemies) {
      circle(enemy.x, enemy.y, 19, '#f9799d0b');
      diamond(enemy.x, enemy.y, 12, '#ed7799');
      diamond(enemy.x, enemy.y, 5, '#46243d');
    }
    for (const p of particles) { ctx.globalAlpha = Math.min(1, p.life / .25); circle(p.x, p.y, 2.3, p.color); }
    ctx.globalAlpha = 1;

    const v = vector();
    if (aim) {
      ctx.strokeStyle = v && v.charge >= 1 ? '#c1ffe9' : '#60c6bc'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(player.x, player.y, 16, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(aim.age / .32, 0, 1)); ctx.stroke();
      if (v) {
        const end = sweep(player.x, player.y, v.x * v.length, v.y * v.length);
        ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(player.x, player.y); ctx.lineTo(end.x, end.y); ctx.stroke(); ctx.setLineDash([]);
        ctx.beginPath(); ctx.arc(end.x, end.y, 7, 0, Math.PI * 2); ctx.stroke();
        text(v.charge >= 1 ? 'CHARGED' : 'AIMING', player.x, player.y + 32, 8, '#99e8d8', 'center', 700);
      }
    }
    const visible = player.immune <= 0 || Math.floor(time * 12) % 2 === 0;
    if (visible) { circle(player.x, player.y, 15, '#78f6df12'); diamond(player.x, player.y, player.r + 1, '#82f4db'); diamond(player.x, player.y, 4, '#e5fff7'); }
    text(noticeTime > 0 ? notice : 'Avoid pink sentries · walls stop dashes', 180, 611, 10, noticeTime > 0 ? '#d9e8ef' : '#7896a8', 'center');
    text('HOLD + DRAG TO AIM  ·  RELEASE TO DASH', 180, 631, 9, '#99b7c8', 'center', 650);
    if (flash > 0) { ctx.fillStyle = `rgba(248,92,129,${flash * .8})`; ctx.fillRect(0, 0, W, H); }
  }

  function point(event) {
    const box = canvas.getBoundingClientRect();
    return { x: (event.clientX - box.left) * W / box.width, y: (event.clientY - box.top) * H / box.height };
  }
  canvas.addEventListener('pointerdown', event => {
    if (state !== 'playing' || dash || aim || (event.pointerType === 'mouse' && event.button !== 0)) return;
    event.preventDefault(); canvas.setPointerCapture(event.pointerId);
    aim = { ...point(event), age: 0, pointerId: event.pointerId };
  });
  canvas.addEventListener('pointermove', event => {
    if (aim && event.pointerId === aim.pointerId) Object.assign(aim, point(event));
  });
  canvas.addEventListener('pointerup', event => {
    if (!aim || event.pointerId !== aim.pointerId) return;
    Object.assign(aim, point(event)); const v = vector();
    if (v) dash = { x: v.x, y: v.y, remaining: v.length };
    aim = null;
  });
  canvas.addEventListener('pointercancel', () => { aim = null; });
  canvas.addEventListener('lostpointercapture', () => { aim = null; });
  document.querySelector('#restart').addEventListener('click', reset);
  document.querySelector('#retry').addEventListener('click', reset);
  document.addEventListener('visibilitychange', () => { aim = null; lastFrame = 0; });
  function frame(timestamp) {
    const dt = lastFrame ? Math.min((timestamp - lastFrame) / 1000, .025) : 0;
    lastFrame = timestamp; update(dt); draw(); requestAnimationFrame(frame);
  }
  reset(); requestAnimationFrame(frame);
})();
