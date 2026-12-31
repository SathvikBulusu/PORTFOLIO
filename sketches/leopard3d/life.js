/* The small things a snow leopard does while it seems to do nothing.
   Everything is a spring chasing a target, so no movement starts or stops with a snap. */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ramp = (v, a, b) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const spring = (o, to, k, c, dt) => { const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n; for (let i = 0; i < n; i++) { o.v += ((to - o.x) * k - o.v * c) * h; o.x += o.v * h; } return o.x; };
const S = (x = 0) => ({ x, v: 0 }), R = (a, b) => a + Math.random() * (b - a);
export function makeLife() {
  const ear = [S(), S()], flat = [S(), S()], eyeX = S(), eyeY = S(), lid = S(), shift = S(), flick = S(), jaw = S(), tilt = S(); let breathPh = 0, rate = 0.38, shakeT = 9, lapPh = 0;
  const next = { ear: 1.5, ear2: 3, gaze: 0.8, blink: 2.5, slow: 24, shift: 5, flick: 2, sniff: 6 }, to = { ear: [0, 0], gx: 0, gy: 0, shift: 0, flick: 0 }; let blinkT = 9, slowT = 99, sniffT = 9;
  const out = { ears: [[0, 0], [0, 0]], jaw: 0, breath: 0, shift: 0, flick: 0, shake: 0, eyeX: 0, eyeY: 0, lid: 0, nod: 0, lap: 0, sniff: 0, shakeNow: () => { shakeT = 0; } };
  let aimT = 1.2, aimI = 0; out.aim = 'you';
  /* m: moving 0..1, look: where attention is [side, strength], pet 0..1, drink 0..1, wake 0..1 (dusk and dawn), wind */
  out.step = (t, dt, { moving = 0, look = 0, heed = 0, pet = 0, drink = 0, effort = 0, leap = 0 }) => {
    if (!dt) return out; const still = 1 - moving;
    /* Ears: each one turns on its own, and gets to a sound before the head does */
    if (t > next.ear) { const k = Math.random() < 0.5 ? 0 : 1; to.ear[k] = R(-0.75, 0.55); next.ear = t + R(0.9, 3.4); } if (t > next.ear2) { to.ear = [R(-0.15, 0.15), R(-0.15, 0.15)]; next.ear2 = t + R(3, 7); }
    if (Math.random() < dt * 0.10 * still) ear[Math.random() < 0.5 ? 0 : 1].v += R(9, 15); /* a quick twitch */
    for (let k = 0; k < 2; k++) { const z = k ? -1 : 1, want = to.ear[k] * (1 - heed * 0.8) + heed * clamp(look * z * 0.9, -0.8, 0.5); out.ears[k][0] = spring(ear[k], want, 260, 24, dt); out.ears[k][1] = spring(flat[k], 0.10 * moving + pet * 0.42 + leap * 0.75, 120, 20, dt); }
    /* What has its attention: you, the words beside it, the way ahead, something far off. The eyes go first, the head follows */
    if (t > aimT) { const L = moving > 0.5 ? ['ahead', 'ahead', 'words', 'ahead', 'you'] : ['you', 'words', 'ahead', 'you', 'far', 'words']; aimI = (aimI + 1 + Math.floor(Math.random() * 2)) % L.length; out.aim = L[aimI]; aimT = t + (out.aim === 'you' ? R(1.8, 3.6) : R(1.1, 2.6)); if (Math.random() < 0.35) next.blink = Math.min(next.blink, t); }
    /* Eyes: hold still, then jump. Never drift */
    if (t > next.gaze) { to.gx = R(-0.13, 0.13) * (1 - heed * 0.7); to.gy = R(-0.07, 0.06); next.gaze = t + (Math.random() < 0.3 ? R(0.18, 0.4) : R(0.7, 2.8)); if (Math.random() < 0.22) next.blink = Math.min(next.blink, t); }
    out.eyeX = spring(eyeX, to.gx, 2600, 92, dt); out.eyeY = spring(eyeY, to.gy, 2600, 92, dt);
    if (t > next.blink) { blinkT = 0; next.blink = t + (Math.random() < 0.16 ? 0.34 : R(3, 8.5)); } if (t > next.slow) { slowT = 0; next.slow = t + R(24, 42); } blinkT += dt; slowT += dt;
    const quick = ramp(blinkT, 0, 0.07) * (1 - ramp(blinkT, 0.10, 0.27)), slow = ramp(slowT, 0, 0.5) * (1 - ramp(slowT, 0.85, 1.7)) * 0.6 * still * (1 - heed); out.lid = Math.max(quick, slow, spring(lid, Math.max(pet * 0.34, drink * 0.08), 40, 13, dt));
    /* Breath: in a little faster than out, quicker after effort */
    rate += (0.36 + moving * 0.22 + effort * 0.7 - rate) * (1 - Math.exp(-dt * 0.8)); breathPh = (breathPh + dt * rate) % 1; const b = breathPh < 0.42 ? ramp(breathPh, 0, 0.42) : 1 - ramp(breathPh, 0.42, 1); out.breath = (b - 0.4) * (0.021 + effort * 0.014);
    /* Weight moves from side to side, the end of the tail thinks for itself */
    if (t > next.shift) { to.shift = R(-0.030, 0.030); next.shift = t + R(4, 9); } out.shift = spring(shift, to.shift * still * (1 - drink * 0.6), 5, 4, dt);
    if (t > next.flick) { to.flick = Math.random() < 0.55 ? 0 : R(-1, 1); next.flick = t + R(0.5, 2.6); } out.flick = spring(flick, to.flick * (0.35 + 0.65 * still), 46, 7.5, dt);
    /* Scenting the air */
    if (t > next.sniff) { sniffT = 0; next.sniff = t + R(8, 17); } sniffT += dt; const sn = sniffT < 1.1 ? Math.sin(sniffT * 26) * Math.sin(sniffT / 1.1 * Math.PI) : 0; out.sniff = sn * still * (1 - drink);
    /* Lapping: tongue tip touches, pulls a column of water up, jaw closes on it. A house cat laps about 3.5 times a second, a cat this size more slowly */
    const spell = drink * ramp(Math.sin(t * 0.55), -0.55, -0.15); lapPh = (lapPh + dt * 2.3) % 1; out.lap = spell * (lapPh < 0.45 ? ramp(lapPh, 0, 0.3) : 1 - ramp(lapPh, 0.45, 0.68)); out.jaw = spring(jaw, out.lap * 0.13 + spell * 0.05, 900, 52, dt);
    out.nod = out.sniff * 0.014 - out.lap * 0.012;
    /* The shake that throws snow off the coat: starts at the head, ends at the tail */
    shakeT += dt; out.shake = 0.20 * ramp(shakeT, 0, 0.22) * (1 - ramp(shakeT, 0.7, 1.25)); return out;
  };
  return out;
}
