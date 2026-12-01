(() => {
  "use strict";

  // ---------- Settings ----------
   const PHRASES = [
      "I love you", "Seni seviyorum", "Te amo", "Je t'aime", "Ich liebe dich",
"Ti amo", "사랑해", "愛してる", "我爱你", "मैं तुमसे प्यार करता हूँ",
"ฉันรักเธอ", "Σ' αγαπώ", "Ik hou van jou", "Jag älskar dig", "Kocham cię",
"Anh yêu em", "Aku cinta kamu", "Я тебе кохаю", "Я тебя люблю", "Eu te amo",
"مجھے تم سے محبت ہے", "أحبك", "دوستت دارم", "אני אוהב אותך", "Nakupenda"
    ];

  // song lyrics.
  // t = second of lyrics
  // Lines t ke order mein honi chahiye.
    const LYRICS = [
    // { t: 0,   text: "first line" },
    // { t: 4.5, text: "second line" },
  ];

  const LYRIC_COLOR = "#d62727";
  const LYRIC_ALPHA = 0.5; // kam = zyada halka
  
    // Lyrics ka font
  const LYRIC_FONT = '"Pacifico", cursive'; // font family
  const LYRIC_WEIGHT = 400;   // 400 = normal, 700 = bold
  const LYRIC_SIZE = 0.05;    // screen width ka hissa (bada = bade akshar)
  const LYRIC_MAX_PX = 50;    // lyrics size

  // Lyrics ki position (0 se 1 tak: 0 = kinara, 0.5 = beech, 1 = doosra kinara)
  const LYRIC_X = 0.05;        // left-right
  const LYRIC_Y = 0.92;        // upar-neeche (0.9 = neeche)
  const LYRIC_ALIGN = "left"; // "left", "center" ya "right"
  const LYRIC_MAX_WIDTH = 0.8;  // line kitni chaudi ho sakti hai (screen ka hissa)

  // Lyrics animation: "word" (ek ek word), "letter" (ek ek akshar), "fade" (poori line fade-in)
  const LYRIC_ANIM = "letter";
  const LYRIC_TYPE_SPEED = 0.82; // line ke time ka kitna hissa likhne mein lage (0.7 = 70%)
  const LYRIC_LAST_DURATION = 5; // aakhri line ke liye kitne second

  
  // Udte hue chote hearts (balloons)
  const BALLOONS = true;          // false karo to band
  const BALLOON_COUNT = 40;       // ek waqt mein kitne hearts (bari screen par)
  const BALLOON_SIZE = [10, 30];  // chota aur bada size (px)
  const BALLOON_SPEED = [45, 110]; // upar jaane ki speed (px per second)
  const BALLOON_ALPHA = [0.15, 0.65]; // kitne halke / gehre
  const BALLOON_STRING = true;    // heart ke neeche dhaaga
  const BALLOON_COLORS = ["#ff4d6d", "#ff758f", "#ff9eb5", "#e63946", "#ffb3c6", "#ff2d55"];

  const RED_SHADES = [
    [255, 59, 59], [255, 77, 77], [232, 48, 48],
    [255, 98, 98], [217, 43, 43], [255, 42, 42]
  ];
  const FLASH = [255, 240, 240];

  const FONT =
    '"Segoe UI","Noto Sans","Noto Sans CJK JP","Malgun Gothic","Yu Gothic",' +
    '"Microsoft YaHei","Nirmala UI","Leelawadee UI",Arial,sans-serif';

  const SIZE_FACTORS = [0.42, 0.42, 0.5, 0.5, 0.6]; // row height ka hissa
  const OUTLINE_TIME = 8.3; // outline banne ka time (seconds)
  const FILL_START = 8.9;   // andar ka fill kab shuru ho
  const FILL_END = 15.0;     // andar ka fill kab tak chale
  const OPEN_TIME = 0.9;    // har andar wale word ke khulne ka time

  // ---------- Setup ----------
  const canvas = document.getElementById("heart");
  const ctx = canvas.getContext("2d");
  const audio = document.getElementById("song");
  
  // custom font (Google Fonts / @font-face) canvas mein use karne se pehle load karo
  if (document.fonts && document.fonts.load) {
    document.fonts.load(`${LYRIC_WEIGHT} 40px ${LYRIC_FONT}`).catch(() => {});
  }

  let words = [];
  let W = 0, H = 0, t0 = 0, lastTwinkle = 0, lastNow = 0, started = false;
  let balloons = [];

  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const mix = (a, b, m) => [
    a[0] + (b[0] - a[0]) * m,
    a[1] + (b[1] - a[1]) * m,
    a[2] + (b[2] - a[2]) * m
  ];
  const easeOutBack = (x) => {
    const c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  };
  const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);

  // Wohi heart formula jo video ke code mein tha
  function heartXY(t) {
    return {
      x: 16 * Math.pow(Math.sin(t), 3),
      y: 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)
    };
  }

  // Ek horizontal line heart ko kahan kahan kaatti hai
  function intervalsAt(poly, y) {
    const xs = [];
    const n = poly.length;
    for (let i = 0; i < n; i++) {
      const a = poly[i], b = poly[(i + 1) % n];
      if ((a.y <= y && b.y > y) || (b.y <= y && a.y > y)) {
        xs.push(a.x + ((y - a.y) / (b.y - a.y)) * (b.x - a.x));
      }
    }
    xs.sort((p, q) => p - q);
    const out = [];
    for (let i = 0; i + 1 < xs.length; i += 2) out.push([xs[i], xs[i + 1]]);
    return out;
  }

  function intersect(A, B) {
    const out = [];
    for (const a of A) {
      for (const b of B) {
        const l = Math.max(a[0], b[0]), r = Math.min(a[1], b[1]);
        if (r > l) out.push([l, r]);
      }
    }
    return out;
  }

  function nearestT(poly, ax, ay) {
    let best = 0, bd = Infinity;
    for (const p of poly) {
      const d = (p.x - ax) * (p.x - ax) + (p.y - ay) * (p.y - ay);
      if (d < bd) { bd = d; best = p.t; }
    }
    return best;
  }

  // Ek row mein words fit karo
  function packRow(avail, rowH) {
    const items = [];
    let total = 0;
    const minGap = rowH * 0.55;
    for (let k = 0; k < 50; k++) {
      const text = pick(PHRASES);
      if (items.length && items[items.length - 1].text === text) continue;
      const size = Math.max(11, rowH * pick(SIZE_FACTORS));
      ctx.font = `700 ${size}px ${FONT}`;
      const w = ctx.measureText(text).width;
      if (total + w + items.length * minGap <= avail) {
        items.push({ text, size, w });
        total += w;
      }
    }
    return items;
  }

  // ---------- Layout ----------
  function layout() {
    const dpr = window.devicePixelRatio || 1;
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const S = Math.min((W * 0.94) / 32, (H * 0.94) / 29);
    const cx = W / 2, cy = H / 2, yc = -2.5;

    const N = 1440;
    const poly = [];
    let minY = Infinity, maxY = -Infinity;
    for (let i = 0; i < N; i++) {
      const t = (i / N) * Math.PI * 2;
      const p = heartXY(t);
      const pt = { x: cx + p.x * S, y: cy - (p.y - yc) * S, t };
      poly.push(pt);
      if (pt.y < minY) minY = pt.y;
      if (pt.y > maxY) maxY = pt.y;
    }

    const rows = Math.max(12, Math.min(25, Math.round((maxY - minY) / 26)));
    const rowH = (maxY - minY) / rows;
    const pad = rowH * 0.14;

    words = [];
    let prev = [];

    for (let r = 0; r < rows; r++) {
      const y = minY + rowH * (r + 0.5);
      let iv = intervalsAt(poly, y - rowH * 0.38);
      iv = intersect(iv, intervalsAt(poly, y));
      iv = intersect(iv, intervalsAt(poly, y + rowH * 0.38));

      for (const [l0, r0] of iv) {
        const L = l0 + pad, R = r0 - pad, avail = R - L;
        if (avail < rowH * 0.9) continue;

        const items = packRow(avail, rowH);
        const n = items.length;
        if (!n) continue;

        const total = items.reduce((s, it) => s + it.w, 0);
        const gap = n > 1 ? Math.min((avail - total) / (n - 1), rowH * 1.5) : 0;
        let x = L + (avail - (total + gap * (n - 1))) / 2;

        // lobe ki sabse upar wali row poori outline ka hissa hai
        const topRow = !prev.some((p) => p[0] < r0 && p[1] > l0);

        items.forEach((it, i) => {
          const cxw = x + it.w / 2;
          const isEdge = topRow || i === 0 || i === n - 1;
          let delay = 0, ord = null;
          if (isEdge) {
            const ax = topRow ? cxw : i === 0 ? L : R;
            ord = nearestT(poly, ax, y); // outline mein position
          } else {
            // upar se neeche: y jitna neeche, delay utna zyada
            const frac = (y - minY) / (maxY - minY);
            delay = FILL_START + frac * (FILL_END - FILL_START) + rand(0, 0.2);
          }
          words.push({
            text: it.text, size: it.size, x: cxw, y, w: it.w,
            base: pick(RED_SHADES), delay, ord, fill: !isEdge, glowAt: -1
          });
          x += it.w + gap;
        });
      }
      prev = iv;
    }

    // outline ke words ko barabar gap se time do (koi pause nahi)
    const edge = words.filter((w) => w.ord !== null).sort((a, b) => a.ord - b.ord);
    edge.forEach((w, i) => {
      w.delay = (i / Math.max(1, edge.length - 1)) * OUTLINE_TIME;
    });
  }

  // ---------- Lyrics ----------
  function wrapLines(text, maxW) {
    const lines = [];
    let line = "";
    for (const word of text.split(" ")) {
      const test = line ? line + " " + word : word;
      if (ctx.measureText(test).width > maxW && line) {
        lines.push(line);
        line = word;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

    function drawLyrics(time) {
    let cur = -1;
    for (let i = 0; i < LYRICS.length; i++) {
      if (LYRICS[i].t <= time) cur = i; else break;
    }
    if (cur < 0) return;

    const line = LYRICS[cur];
    const next = LYRICS[cur + 1];
    const dur = next ? next.t - line.t : LYRIC_LAST_DURATION;
    const elapsed = time - line.t;
    const prog = clamp01(elapsed / Math.max(0.1, dur * LYRIC_TYPE_SPEED));

    const size = Math.min(W * LYRIC_SIZE, LYRIC_MAX_PX);
    ctx.save();
    ctx.font = `${LYRIC_WEIGHT} ${size}px ${LYRIC_FONT}`;
    ctx.textBaseline = "middle";
    ctx.textAlign = "left"; // x hum khud nikalte hain taake likhte waqt text hile nahi
    ctx.fillStyle = LYRIC_COLOR;
    ctx.globalAlpha = LYRIC_ALPHA * (LYRIC_ANIM === "fade" ? clamp01(elapsed / 0.8) : 1);

    const lines = wrapLines(line.text, W * LYRIC_MAX_WIDTH);
    const lh = size * 1.25;
    const px = W * LYRIC_X, py = H * LYRIC_Y;
    const y0 = py - ((lines.length - 1) * lh) / 2;

    // kitne words / akshar abhi dikhane hain
    let left = Infinity;
    if (LYRIC_ANIM === "word" || LYRIC_ANIM === "letter") {
      const total = lines.reduce(
        (s, l) => s + (LYRIC_ANIM === "letter" ? l.length : l.split(" ").length), 0);
      left = Math.max(1, Math.ceil(prog * total));
    }

    lines.forEach((ln, i) => {
      if (left <= 0) return;
      let shown;
      if (LYRIC_ANIM === "letter") {
        shown = ln.slice(0, left);
        left -= ln.length;
      } else if (LYRIC_ANIM === "word") {
        const ws = ln.split(" ");
        shown = ws.slice(0, left).join(" ");
        left -= ws.length;
      } else {
        shown = ln;
      }
      const fullW = ctx.measureText(ln).width; // poori line ki width se x tay hota hai
      const x = LYRIC_ALIGN === "left" ? px
              : LYRIC_ALIGN === "right" ? px - fullW
              : px - fullW / 2;
      ctx.fillText(shown, x, y0 + i * lh);
    });
    ctx.restore();
  }

  // ---------- Start screen ----------
  function drawPrompt(now) {
    ctx.save();
    ctx.globalAlpha = 0.45 + 0.35 * Math.sin(now / 400);
    ctx.fillStyle = "#ff4d4d";
    ctx.font = `700 ${Math.min(W * 0.05, 26)}px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(255,50,50,0.6)";
    ctx.shadowBlur = 10;
    ctx.fillText("♥  Tap to start  ♥", W / 2, H / 2);
    ctx.restore();
  }
    // ---------- Balloon hearts ----------
  function heartPath(size) {
    const k = size / 32;
    ctx.beginPath();
    for (let i = 0; i <= 48; i++) {
      const p = heartXY((i / 48) * Math.PI * 2);
      const x = p.x * k, y = -(p.y + 2.5) * k;
      if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    }
    ctx.closePath();
  }

  function makeBalloon() {
    const r = Math.pow(Math.random(), 1.6); // zyada tar chote, kuch bade
    const size = BALLOON_SIZE[0] + r * (BALLOON_SIZE[1] - BALLOON_SIZE[0]);
    const near = 0.3 * Math.random() + 0.7 * r; // bade = kareeb = tez aur gehre
    return {
      x0: rand(0, W),
      y: H + size * 2 + rand(0, H * 0.5), // screen ke neeche se aate hain
      size,
      speed: BALLOON_SPEED[0] + (BALLOON_SPEED[1] - BALLOON_SPEED[0]) * near,
      alpha: BALLOON_ALPHA[0] + (BALLOON_ALPHA[1] - BALLOON_ALPHA[0]) * near,
      amp: rand(8, 28), freq: rand(0.6, 1.4), phase: rand(0, Math.PI * 2),
      color: pick(BALLOON_COLORS)
    };
  }

  function initBalloons() {
    const scale = Math.min(1, (W * H) / (1280 * 720));
    const n = Math.max(12, Math.round(BALLOON_COUNT * scale));
    balloons = [];
    for (let i = 0; i < n; i++) balloons.push(makeBalloon());
  }

  function drawBalloons(t, dt) {
    for (let i = 0; i < balloons.length; i++) {
      let b = balloons[i];
      b.y -= b.speed * dt;
      if (b.y < -b.size * 3) b = balloons[i] = makeBalloon(); // upar nikla to neeche se dobara

      const sway = Math.sin(t * b.freq + b.phase);
      ctx.save();
      ctx.translate(b.x0 + sway * b.amp, b.y);
      ctx.rotate(sway * 0.15);
      ctx.globalAlpha = b.alpha;

      if (BALLOON_STRING) {
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 1;
        ctx.globalAlpha = b.alpha * 0.5;
        ctx.beginPath();
        ctx.moveTo(0, b.size * 0.5);
        ctx.quadraticCurveTo(b.size * 0.35, b.size * 1.2, -b.size * 0.1, b.size * 2.1);
        ctx.stroke();
        ctx.globalAlpha = b.alpha;
      }

      ctx.shadowColor = b.color;
      ctx.shadowBlur = b.size * 0.6;
      ctx.fillStyle = b.color;
      heartPath(b.size);
      ctx.fill();

      // halki si chamak
      ctx.shadowBlur = 0;
      ctx.globalAlpha = b.alpha * 0.45;
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.ellipse(-b.size * 0.2, -b.size * 0.18, b.size * 0.09, b.size * 0.05, -0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // ---------- Animation ----------
  function frame(now) {
    requestAnimationFrame(frame);
     ctx.clearRect(0, 0, W, H);
    const dt = Math.min(0.05, (now - lastNow) / 1000);
    lastNow = now;

    if (!started) {
      drawPrompt(now);
      return;
    }

    const t = (now - t0) / 1000;
    const songTime =
      audio && !audio.paused && audio.readyState > 0 ? audio.currentTime : t;

       if (BALLOONS) drawBalloons(t, dt); // sabse peeche
    drawLyrics(songTime);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (const w of words) {
      const age = t - w.delay;
      if (age < 0) continue;

      const a = clamp01(age / 0.45);
      let col = mix(FLASH, w.base, clamp01(age / 1.0)); // white se red

      let glow = 0;
      if (w.glowAt >= 0) {
        glow = 1 - (t - w.glowAt) / 0.9;
        if (glow <= 0) { w.glowAt = -1; glow = 0; }
      }
      if (glow > 0) col = mix(col, [255, 255, 255], glow);

      ctx.save();
      ctx.translate(w.x, w.y);

      if (w.fill) {
        // andar wale words: pop nahi, upar se neeche khulte hain
        const p = easeOutCubic(clamp01(age / OPEN_TIME));
        if (p < 1) {
          ctx.beginPath();
          ctx.rect(-w.w / 2 - 8, -w.size * 0.8, w.w + 16, w.size * 1.6 * p);
          ctx.clip();
        }
      } else {
        // outline wale words: halka pop
        const sc = 0.5 + 0.5 * easeOutBack(a);
        ctx.scale(sc, sc);
      }

      ctx.globalAlpha = a;
      ctx.font = `700 ${w.size}px ${FONT}`;
      ctx.shadowColor = `rgba(255,50,50,${0.35 + 0.5 * glow})`;
      ctx.shadowBlur = 4 + 12 * glow;
      ctx.fillStyle = `rgb(${col[0] | 0},${col[1] | 0},${col[2] | 0})`;
      ctx.fillText(w.text, 0, 0);
      ctx.restore();
    }

    // random words ko white chamkao
    if (t > 1.5 && t - lastTwinkle > 0.12 && words.length) {
      lastTwinkle = t;
      const w = pick(words);
      if (t - w.delay > 1) w.glowAt = t;
    }
  }

    function restart() {
    layout();
    initBalloons();
    t0 = performance.now();
    lastTwinkle = 0;
  }

  function playSong() {
    if (!audio) return;
    try {
      audio.currentTime = 0;
      const p = audio.play();
      if (p && p.catch) p.catch(() => {}); // song file na mile to bhi animation chalegi
    } catch (e) {}
  }

  // pehla tap: heart + song dono shuru. Baad ke tap / R: dono dobara.
  function start() {
    started = true;
    restart();
    playSong();
  }

  canvas.addEventListener("click", start);
  window.addEventListener("keydown", (e) => {
    if (started && (e.key === "r" || e.key === "R")) start();
  });

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(restart, 250);
  });

  layout();
  requestAnimationFrame(frame);
})();