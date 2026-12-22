type Ink = string | CanvasGradient;
export type Bounds = { x: number; y: number; width: number; height: number };
const GRAIN = 28;

// The grain, skyline and stars are seeded so changing theme keeps the composition fixed.
export function drawOverpass(ctx: CanvasRenderingContext2D, w: number, h: number, night: boolean, frameWidth: number) {
  const { canvas } = ctx;
  // The skyline and bridge fill the viewport. Keep the subjects in the same
  // centered frame as the lettering and return their bounds in canvas CSS pixels.
  const at = (fraction: number) => (w - frameWidth) / 2 + fraction * frameWidth;
  const narrow = w <= 560,
    day = !night,
    u = h / 570;
  const sky = night ? '#0c1b2b' : '#87b8cc',
    air = night ? '#26374b' : '#d6e0d3',
    haze = night ? '#af5646' : '#fff0cc',
    light = night ? '#ffdda0' : '#fffde7',
    far = night ? '#674951' : '#adc0b8',
    middle = night ? '#443c4c' : '#889e9d',
    near = night ? '#263340' : '#516c71',
    tower = night ? '#101e2a' : '#294649',
    shine = night ? '#ffbb6a' : '#f6db9f',
    post = night ? '#14222f' : '#556a6d',
    red = night ? '#e53821' : '#d33822',
    iron = night ? '#611d21' : '#852e23',
    gold = night ? '#f77d46' : '#e5c596',
    orange = night ? '#fa4824' : '#edd8b5',
    verm = night ? '#b72815' : '#f9f4e8',
    shade = night ? '#151821' : '#303c3d',
    black = night ? '#090f18' : '#19292f',
    rim = night ? '#ffd09b' : '#fff0cf';
  // Budget the grain pass on ultrawide and high-density screens.
  const d = Math.min(3, Math.max(2, window.devicePixelRatio || 1), Math.sqrt(6_400_000 / (w * h)), 8192 / w);
  canvas.width = Math.round(w * d);
  canvas.height = Math.round(h * d);
  ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);

  let seed = 657549;
  function rand() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const r = (low: number, high: number) => low + (high - low) * rand();
  function path(points: number[]) {
    ctx.beginPath();
    ctx.moveTo(points[0], points[1]);
    for (let k = 2; k < points.length; k += 2) ctx.lineTo(points[k], points[k + 1]);
  }
  function fill(color: Ink, ...points: number[]) {
    path(points);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
  function line(color: Ink, weight: number, ...points: number[]) {
    path(points);
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.stroke();
  }
  function rect(color: Ink, x: number, y: number, a: number, b: number) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, a, b);
  }
  function circle(color: Ink, x: number, y: number, rad: number) {
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function curve(color: Ink, weight: number, x: number, y: number, cx: number, cy: number, ex: number, ey: number) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(cx, cy, ex, ey);
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.stroke();
  }
  function fade(y0: number, y1: number, ...colors: string[]) {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }
  function halo(x: number, y: number, rad: number, color: string) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + '00');
    rect(g, x - rad, y - rad, rad * 2, rad * 2);
  }

  // Sky, sun or moon, and clouds.
  const sx = at(narrow ? 0.744 : 0.735),
    sy = h * (day ? 0.332 : 0.31);
  rect(fade(0, h * 0.59, sky, air, haze), 0, 0, w, h);
  halo(sx, sy, h * (night ? 0.16 : 0.49), night ? '#ffda8a39' : '#ffefb992');
  circle(light, sx, sy, h * (night ? 0.026 : 0.046));
  for (let k = 0; k < 38; k++) {
    const x = r(-0.28, 1) * w,
      y = r(0.17, 0.55) * h,
      a = r(0.09, 0.34) * w,
      b = r(0.4, 3.8) * u;
    ctx.globalAlpha = r(0.035, 0.24) * (night ? 0.48 : 1);
    for (let n = 0; n < 7; n++) {
      const p = r(-0.2, 0.15) * a,
        v = r(-2, 2) * b;
      fill(
        light,
        x + p,
        y + v,
        x + a * 0.49 + p,
        y + v - b * r(0.2, 1.4),
        x + a + p,
        y + v - b * 0.7,
        x + a * 0.17 + p,
        y + v + b * 0.22,
      );
    }
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 140; i++) {
    const x = rand() * w,
      y = rand() * h * 0.52,
      size = r(0.12, 0.9) * u;
    if (night) circle(i % 3 ? '#ffdda388' : '#fffbe6ba', x, y, size);
  }

  // Distant rooftops through to the foreground radio mast and streetlight.
  const ax = at(narrow ? 0.203 : 0.471),
    ay = h * (narrow ? 0.412 : 0.245),
    base = h * 0.622;
  for (let k = 0; k < 3; k++) {
    const col = [far, middle, near][k];
    let x = -22 * u;
    while (x < w) {
      const a = r(10, 36 + k * 16) * u,
        y = h * r(0.46 + 0.025 * k, 0.568 + 0.021 * k),
        f = r(0.13, 0.37) * a;
      rect(col, x, y, a, h * 0.68 - y);
      rect((night ? black : shine) + (k === 0 ? '32' : '4a'), x, y, f, h * 0.68 - y);
      rect(col, x + a * 0.26, y - 6 * u, a * 0.39, 7 * u);
      if (rand() > 0.42) line(col, 0.86 * u, x + a * 0.5, y, x + a * 0.5, y - r(8, 36) * u);
      if (k > 0) {
        for (let y1 = y + 5 * u; y1 < h * 0.64; y1 += 8 * u) {
          for (let x1 = x + f + 3 * u; x1 < x + a - 4 * u; x1 += 6 * u) {
            const illuminated = rand() < (day ? 0.05 : 0.41);
            rect(illuminated ? shine + 'ca' : black + '56', x1, y1, 2.8 * u, 3 * u);
          }
        }
      }
      x += a + r(-2, 6) * u;
    }
  }
  function antenna(x: number, y: number, b: number) {
    const a = (b - y) * 0.106;
    for (let i = 0; i < 12; i++) {
      const t = i / 12,
        t2 = (i + 1) / 12,
        yy = y + t * (b - y),
        y2 = y + t2 * (b - y),
        a1 = a * (0.15 + t * t),
        a2 = a * (0.15 + t2 * t2);
      const col = i % 4 < 2 ? iron : post;
      for (const dir of [-1, 1]) {
        line(col, 1.7 * u, x + a1 * dir, yy, x + a2 * dir, y2);
        line(col, 0.85 * u, x - a1 * dir, yy, x + a2 * dir, y2);
      }
      line(col, 0.8 * u, x - a1, yy, x + a1, yy);
      if (i === 1 || i === 4 || i === 8) {
        rect(post, x - a1 - 5 * u, yy, 2 * a1 + 10 * u, 3 * u);
        rect(iron, x - a1 - 3 * u, yy - 4 * u, 2 * a1 + 6 * u, 1 * u);
        for (let t = -1; t <= 1; t++) rect(post, x + t * (a1 + 3 * u), yy - 6 * u, 1.5 * u, 8 * u);
      }
    }
    line(post, 1.7 * u, x, y, x, y - 22 * u);
    circle(red, x, y - 21 * u, 2 * u);
    if (!day) halo(x, y - 21 * u, 10 * u, '#ff4729ce');
  }
  antenna(ax, ay, base);
  const bx = at(narrow ? 0.026 : 0.113),
    by = h * 0.445,
    bw = Math.min(0.12 * w, 94 * u);
  rect(tower, bx, by, bw, base - by);
  rect(tower, bx + bw * 0.31, by - 9 * u, bw * 0.59, 10 * u);
  rect(near, bx + bw * 0.33, by - 7 * u, bw * 0.32, 7 * u);
  rect(shine + '72', bx, by, bw * 0.18, base - by);
  for (let k = 0; k < 10; k++) {
    const yy = by + u * (k * 10 + 2);
    rect(black + '82', bx + bw * 0.24, yy, bw * 0.71, 6 * u);
    for (let j = 0; j < 6; j++) {
      rect(
        rand() < (day ? 0.15 : 0.51) ? shine : near,
        bx + bw * (0.255 + 0.118 * j),
        yy + bw * 0.012,
        bw * 0.081,
        4 * u,
      );
    }
    line(shine + '6e', 0.74 * u, bx, yy - 2 * u, bx + bw, yy - 2 * u);
  }
  for (let i = 0; i < 4; i++) {
    const x = at(0.25 + i * 0.068),
      y = r(0.455, 0.535) * h;
    if (narrow && i > 0) continue;
    line(tower, 1.1 * u, x, y, x, base);
    for (let j = 0; j < 3; j++) line(tower, 0.7 * u, x - 8 * u, y + 4 * u * j, x + 6 * u, y + 4 * u * j);
  }
  const pole = at(narrow ? 0.966 : 0.937),
    py = h * 0.212;
  for (let i = 0; i < 3; i++) {
    const yy = py + u * (15 + i * 8);
    curve(
      post,
      (i === 1 ? 1.1 : 0.65) * u,
      pole,
      yy,
      at(narrow ? 0.838 : 0.812),
      h * (0.335 + i * 0.025),
      // On phones, let the wires exit between the navigation and search.
      narrow ? w * 0.9 - 64 : at(0.664),
      -h * 0.018,
    );
    line(post, 0.9 * u, pole, yy, w, yy - 28 * u - (w - frameWidth) * 0.18);
    rect(tower, pole - 7 * u, yy - 1 * u, 15 * u, 2.1 * u);
  }
  fill(post, pole - 4 * u, base, pole - 1.9 * u, py, pole + 2 * u, py, pole + 4 * u, base);
  line(shine, 0.8 * u, pole - 3.5 * u, base, pole - 1.6 * u, py);
  line(tower, 2.5 * u, pole, py + 37 * u, pole - 11 * u, py, pole - 50 * u, py - 3 * u);
  fill(
    post,
    pole - 74 * u,
    py - 3 * u,
    pole - 68 * u,
    py - 7 * u,
    pole - 44 * u,
    py - 6 * u,
    pole - 34 * u,
    py,
    pole - 70 * u,
    py,
  );
  rect(night ? light : shine, pole - 71 * u, py - 2 * u, 29 * u, 2.6 * u);
  if (night) halo(pole - 58 * u, py, 58 * u, '#ffd793a3');
  for (let y = py + 75 * u; y < base; y += 17 * u) rect(black, pole - 5 * u, y, 10 * u, 1.6 * u);
  for (let k = 0; k < 7; k++) {
    const x = at(r(0.535, 0.656)),
      y = r(0.233, 0.29) * h;
    if (!narrow && k < 4) {
      const a = r(1.6, 4.5) * u;
      curve(tower, u, x - a, y - a * 0.6, x - a * 0.3, y - a * 0.4, x, y);
      curve(tower, u, x, y, x + a * 0.4, y - a * 0.9, x + a, y - a * 0.88);
    }
  }

  // Project the deck and railing into the same vanishing point.
  function floor(x: number) {
    return h * (0.682 - (0.057 * x) / w);
  }
  function railHeight(x: number) {
    return h * (0.157 - (0.076 * x) / w);
  }
  const depth = fade(0.62 * h, h, gold, orange, verm);
  fill(depth, 0, floor(0), w, floor(w), w, h, 0, h);
  for (let j = 0; j < 15; j++) {
    const x = w * (1 - j * 0.123);
    line(iron + '7a', 0.9 * u, x, floor(x), x - 0.31 * w - 0.12 * j * w, h);
  }
  for (let j = 1; j < 8; j++) {
    const a = j * j * 0.009 * h;
    line(iron + '59', 0.78 * u, 0, floor(0) + a, w, floor(w) + 0.52 * a);
    line(shine + '37', 0.86 * u, 0, floor(0) + a + u, w, floor(w) + 0.52 * a + u);
  }
  function beam(t: number, b: number, color: string) {
    fill(
      color,
      0,
      floor(0) - t * railHeight(0),
      w,
      floor(w) - t * railHeight(w),
      w,
      floor(w) - (t - b) * railHeight(w),
      0,
      floor(0) - (t - b) * railHeight(0),
    );
  }
  let i = 0;
  for (let x = -3 * u; x < w + 3 * u;) {
    const a = railHeight(x),
      y = floor(x),
      p = i % 7 === 0,
      b = a * (p ? 0.086 : 0.029);
    const dx = (x / w - 0.74) * h * 0.78,
      dy = a * 0.84;
    fill((day ? near : iron) + '90', x, y, x + b, y, x + dx + b * 1.6, y + dy, x + dx, y + dy);
    rect(iron, x, y - a, b, a);
    rect(red, x, y - a, b * 0.69, a);
    rect(shine, x, y - a, b * 0.14, a);
    x += a * 0.167;
    i++;
  }
  beam(-0.83, 0.1, (day ? near : iron) + 'ab');
  beam(-0.188, 0.05, (day ? near : iron) + '8c');
  beam(0.09, 0.09, iron);
  beam(0.115, 0.064, red);
  beam(0.8, 0.033, iron);
  beam(1, 0.098, iron);
  beam(1.024, 0.074, red);
  beam(1.028, 0.014, shine);
  rect(fade(h * 0.705, h * 0.865, verm + '00', verm + '94', verm + 'ff'), 0, h * 0.705, w, h * 0.295);

  // Both figures use a 220-unit local coordinate system. Return the frame in CSS pixels.
  function runner(x: number, y: number, size: number, alt: boolean): Bounds {
    const k = size / 220;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    const jacket = alt ? (night ? '#542f35' : tower) : night ? '#465659' : '#f9efd6';
    const skin = night ? '#854336' : '#cb8a61';
    function shape(color: Ink, str: string) {
      ctx.fillStyle = color;
      ctx.fill(new Path2D(str));
    }
    ctx.save();
    ctx.transform(1, 0, 1.04, -0.132, 0, 0);
    ctx.globalAlpha = night ? 0.55 : 0.42;
    const shadow = fade(0, -226, shade, shade + 'cc', shade + '0e');
    shape(
      shadow,
      alt
        ? 'M78 -1 H36 L0 -59 -51 -21 -71 -36 -22 -78 -26 -111 -52 -135 -21 -169 24 -209 49 -202 31 -147 9 -96 52 -14Z'
        : 'M55 -1 H10 L14 -65 -24 -56 -76 -63 -95 -43 -87 -79 -39 -77 -39 -129 -76 -126 -23 -164 15 -180 21 -215 54 -208 41 -174 29 -148 63 -158 41 -123 14 -129 8 -111 43 -83 30 -12Z',
    );
    ctx.restore();
    if (alt) {
      shape(black, 'M-7 -110 L14 -106 Q12 -71 -10 -58 L-49 -32 -61 -43 -25 -74 Z');
      shape(black, 'M-58 -44 L-45 -35 -56 -26 Q-57 -17 -64 -14 L-75 -34 Q-74 -42 -67 -45 Z');
      shape(shade, 'M-24 -111 L10 -114 29 -68 52 -13 37 -5 3 -52 -12 -70 Z');
      shape(black, 'M34 -10 L50 -15 61 -11 Q79 -12 78 -5 L48 -1 37 -1 Z');
      line(rim, 2, 40, -1, 58, -1, 78, -5);
    } else {
      shape(black, 'M-23 -111 Q-2 -114 5 -100 L-15 -57 Q-20 -50 -35 -52 L-78 -63 -73 -77 -42 -76 -32 -78 Z');
      shape(black, 'M-72 -75 L-83 -82 Q-90 -83 -90 -72 L-92 -55 -97 -49 Q-100 -42 -90 -42 L-75 -62 -69 -64 Z');
      line(rim, 2, -86, -82, -92, -59, -99, -46);
      shape(shade, 'M-25 -116 L4 -114 37 -91 Q49 -83 43 -69 L28 -11 13 -12 16 -68 -12 -78 Q-33 -87 -25 -116');
      shape(black, 'M-28 -96 L16 -77 31 -75 21 -64 17 -12 11 -12 13 -67 -22 -77 Z');
      shape(black, 'M13 -18 L29 -15 33 -10 46 -7 Q55 -6 53 -2 L11 -1 Z');
      line(rim, 2, 11, -1, 54, -2);
      line(skin, 1.5, 5, -112, 39, -88, 44, -82);
    }
    shape(
      skin,
      'M11 -165 L28 -166 45 -146 64 -162 68 -171 77 -172 81 -161 76 -155 69 -153 51 -130 Q44 -125 37 -130 L15 -145Z',
    );
    shape(black, 'M22 -163 L46 -139 66 -158 70 -153 51 -130 Q46 -125 39 -129 L12 -144Z');
    shape(black, 'M-22 -183 Q-44 -185 -48 -160 L-61 -135 Q-64 -120 -51 -119 L-23 -114 -3 -148Z');
    // Follow the silhouette only to the nose tip. A return stroke across the
    // cheek reads as a mouth at this scale, especially on the smaller runner.
    const nose = 'M49.4 -196 Q49.6 -194 48.9 -192.5 Q48.6 -191.3 51.7 -187.2';
    shape(
      skin,
      nose + ' Q52.4 -186.1 51.2 -185.5 L49.9 -185 Q49.3 -184.5 49.9 -183.2 ' +
      'Q50.6 -181.9 49.3 -181.5 Q50.1 -180.4 49 -179.4 Q48.3 -178.6 48.5 -177.1 ' +
      'Q48.6 -173.5 45.2 -173.9 L38 -175 31 -165 9 -169 17 -187 12 -203 Q31 -219 45 -205 Z',
    );
    shape(rim, nose + ' Q48.3 -190.2 48.2 -192 Q48.8 -193.2 49.4 -196Z');
    shape(
      black,
      'M9 -193 L5 -202 10 -199 5 -208 12 -207 7 -216 19 -212 Q33 -227 50 -212 L57 -211 52 -207 56 -201 49 -202 50 -194 41 -200 37 -188 34 -193 29 -191 29 -184 19 -179 15 -183 6 -183 11 -188 2 -190Z',
    );
    if (alt) shape(black, 'M11 -206 Q-1 -215 -16 -201 Q-27 -192 -41 -202 Q-27 -179 -5 -192Z');
    shape(
      jacket,
      'M15 -184 L34 -173 42 -158 32 -145 Q12 -139 6 -116 L17 -104 -4 -103 -31 -97 -45 -108 -35 -129 -21 -162 Q-9 -180 15 -184',
    );
    shape(alt ? shade : night ? post : '#c38b5a', 'M29 -153 L-2 -126 -30 -112 -6 -118 9 -112 7 -126Z');
    shape(
      black,
      'M14 -184 Q-12 -187 -29 -165 L-32 -175 Q-46 -177 -51 -168 L-57 -146 -54 -127 Q-43 -121 -27 -130 L-21 -148 Q-3 -185 14 -178Z',
    );
    line(tower, 2.8, -24, -163, -44, -164, -51, -143, -45, -137, -30, -140);
    shape(
      skin,
      'M-2 -161 L-39 -150 -77 -129 -89 -129 -96 -125 -91 -123 -97 -117 -91 -116 -81 -119 -72 -122 -37 -134 -2 -141Z',
    );
    shape(black, 'M-7 -151 L-31 -145 -69 -124 -83 -120 -92 -116 -75 -118 -33 -132 -3 -140Z');
    shape(jacket, 'M15 -174 Q1 -179 -10 -167 L-31 -157 -20 -134 7 -148 16 -155Z');
    if (!alt) line(black, 2, 7, -148, -21, -134);
    ctx.restore();
    return {
      x: Math.round(x - k * 106),
      y: Math.round(y - size - 5 * u),
      width: Math.round(k * 195),
      height: Math.round(size + 12 * u),
    };
  }
  const people = {
    far: runner(at(narrow ? 0.838 : 0.841), h * 0.695, Math.min(h * 0.25, frameWidth * 0.272), true),
    near: runner(at(narrow ? 0.472 : 0.622), h * 0.745, Math.min(h * 0.372, frameWidth * 0.38), false),
  };

  // Keep paper grain off the type and the controls above the canvas.
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height),
    data = image.data;
  for (let k = 0; k < data.length; k += 4) {
    const noise = (rand() + rand() + rand() - 1.5) * GRAIN;
    data[k] += noise;
    data[k + 1] += noise;
    data[k + 2] += noise;
  }
  ctx.putImageData(image, 0, 0);

  return people;
}
