// Slide transition for Winterfärjan 2027.
//
// screen.js swaps slides by moving the .shown class between #screen1 and
// #screen2. Whenever that happens, the screen is cut into tiles. Each tile
// breaks up into static at its own moment and then resolves into the new
// slide, while scraps of the new heading tumble across the screen.
//
// Between transitions nothing runs and the canvas is empty.

(() => {
  if (window.farjanGlitch) return;
  window.farjanGlitch = true;

  // screen.js drops .hiding from the outgoing slide after 1000 ms, so the
  // new slide has to be fully uncovered before that.
  const DURATION = 920;
  const FRAME = 1000 / 24; // Stepped on purpose; smooth motion looks too clean.
  const TILE = 120;
  const STATIC_SPAN = 0.3; // How long a tile stays static, as a share of DURATION.

  const INKS = ["#000", "#000", "#fff", "#fff", "#1f3a2a", "#4a4230"];

  const rand = (min, max) => min + Math.random() * (max - min);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  const makeCanvas = (width, height, draw) => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    draw(canvas.getContext("2d"));
    return canvas;
  };

  // Opaque grain, or grain with holes in it when `holes` is above zero.
  const makeGrain = (dark, holes) =>
    makeCanvas(256, 256, (ctx) => {
      const image = ctx.createImageData(256, 256);
      for (let i = 0; i < image.data.length; i += 4) {
        const v = Math.random() < dark ? rand(0, 90) : rand(190, 255);
        image.data[i] = image.data[i + 1] = image.data[i + 2] = v;
        image.data[i + 3] = Math.random() < holes ? 0 : 255;
      }
      ctx.putImageData(image, 0, 0);
    });

  // Horizontal barcode lines, like a frame buffer read at the wrong stride.
  const makeLines = () =>
    makeCanvas(256, 256, (ctx) => {
      for (let y = 0; y < 256; y += 2) {
        const v = Math.random() < 0.5 ? rand(60, 160) : rand(200, 255);
        ctx.fillStyle = `rgb(${v} ${v} ${v})`;
        ctx.fillRect(0, y, 256, 2);
      }
    });

  const start = () => {
    const screens = [...document.querySelectorAll("#screen1, #screen2")];
    if (screens.length < 2) return;

    const canvas = document.createElement("canvas");
    canvas.id = "glitch";
    document.body.append(canvas);
    const ctx = canvas.getContext("2d");

    const textures = [
      makeGrain(0.3, 0),
      makeGrain(0.5, 0),
      makeGrain(0.75, 0),
      makeLines(),
      makeLines(),
    ];
    const holes = makeGrain(0.5, 0.45);

    // Scraps are drawn here first so the grain only bites into the glyphs.
    const scrap = document.createElement("canvas");
    const scrapCtx = scrap.getContext("2d");

    let request = 0;

    const reset = () => {
      cancelAnimationFrame(request);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const screen of screens) {
        screen.style.clipPath = "";
        screen.style.transform = "";
      }
    };

    const makeTiles = (width, height) => {
      const tiles = [];
      const cols = Math.ceil(width / TILE);
      for (let y = 0; y < height; y += TILE) {
        for (let col = 0; col < cols; ) {
          // Runs of tiles flip together, which reads as torn rows.
          const run = Math.min(pick([1, 1, 1, 2, 3, 5]), cols - col);
          tiles.push({
            x: col * TILE,
            y,
            w: run * TILE,
            h: TILE,
            at: rand(0.12, 0.94 - STATIC_SPAN / 2),
            texture: pick(textures),
            cross: Math.random() < 0.22,
          });
          col += run;
        }
      }
      return tiles;
    };

    const makeScraps = (text, width, height) =>
      Array.from({ length: 4 }, (_, i) => ({
        text,
        from: i * 0.13,
        to: i * 0.13 + 0.5,
        x: width * rand(0.2, 0.8),
        y: height * rand(0.2, 0.8),
        size: height * rand(0.3, 1.1),
        angle: rand(-Math.PI, Math.PI),
        spin: rand(-0.35, 0.35),
        zoom: rand(-0.3, 0.6),
        ink: INKS[(i + Math.floor(rand(0, INKS.length))) % INKS.length],
      }));

    const drawTexture = (texture, tile) => {
      const w = Math.min(256, tile.w / 2);
      const h = tile.h / 2;
      ctx.drawImage(
        texture,
        Math.floor(rand(0, 256 - w)), Math.floor(rand(0, 256 - h)), w, h,
        tile.x, tile.y, tile.w, tile.h,
      );
    };

    const drawScrap = (s, t) => {
      const age = (t - s.from) / (s.to - s.from);
      if (age < 0 || age > 1) return;
      scrapCtx.globalCompositeOperation = "source-over";
      scrapCtx.clearRect(0, 0, scrap.width, scrap.height);
      scrapCtx.save();
      // The scrap buffer is half size, which also doubles the grain.
      scrapCtx.scale(0.5, 0.5);
      scrapCtx.translate(s.x, s.y);
      scrapCtx.rotate(s.angle + s.spin * age);
      scrapCtx.scale(1 + s.zoom * age, 1 + s.zoom * age);
      scrapCtx.font = `300 ${s.size}px "Farjan Garamond", serif`;
      scrapCtx.textAlign = "center";
      scrapCtx.textBaseline = "middle";
      scrapCtx.fillStyle = s.ink;
      scrapCtx.fillText(s.text, 0, 0);
      scrapCtx.restore();
      scrapCtx.globalCompositeOperation = "destination-out";
      const dx = -Math.floor(rand(0, 256));
      const dy = -Math.floor(rand(0, 256));
      for (let y = dy; y < scrap.height; y += 256) {
        for (let x = dx; x < scrap.width; x += 256) {
          scrapCtx.drawImage(holes, x, y);
        }
      }
      ctx.drawImage(scrap, 0, 0, canvas.width, canvas.height);
    };

    const play = (incoming, outgoing) => {
      reset();
      const width = (canvas.width = innerWidth);
      const height = (canvas.height = innerHeight);
      scrap.width = width / 2;
      scrap.height = height / 2;
      ctx.imageSmoothingEnabled = false;

      const heading = incoming.querySelector("h1, .countdown-time");
      const text = heading?.textContent.trim().slice(0, 24) || "Winterfärjan";
      const tiles = makeTiles(width, height);
      const scraps = makeScraps(text, width, height);

      let begin = 0;
      let lastFrame = -1;

      const render = (now) => {
        begin ||= now;
        const t = (now - begin) / DURATION;
        if (t >= 1) return reset();
        request = requestAnimationFrame(render);

        const frame = Math.floor((now - begin) / FRAME);
        if (frame === lastFrame) return;
        lastFrame = frame;

        const open = tiles.filter((tile) => tile.at <= t);
        incoming.style.clipPath = `path("M0 0${open
          .map((r) => `M${r.x} ${r.y}h${r.w}v${r.h}h${-r.w}z`)
          .join("")}")`;

        // Both slides slip sideways; the new one locks into place as it lands.
        const slip = Math.random() < 0.5 ? rand(-1, 1) : 0;
        outgoing.style.transform = `translateX(${Math.round(slip * 90 * t)}px)`;
        incoming.style.transform = `translateX(${Math.round(slip * -90 * (1 - t))}px)`;

        ctx.clearRect(0, 0, width, height);
        for (const tile of tiles) {
          if (Math.abs(t - tile.at) < STATIC_SPAN / 2) drawTexture(tile.texture, tile);
        }
        for (const s of scraps) drawScrap(s, t);

        ctx.font = `400 ${TILE}px "Farjan Garamond", serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        for (const tile of tiles) {
          if (!tile.cross || Math.abs(t - tile.at) > STATIC_SPAN / 2) continue;
          for (let x = tile.x; x < tile.x + tile.w; x += TILE) {
            ctx.fillStyle = "#000";
            ctx.fillRect(x, tile.y, TILE, TILE);
            ctx.fillStyle = "#fff";
            ctx.fillText("x", x + TILE / 2, tile.y + TILE * 0.72);
          }
        }
      };

      // Cover the new slide before the first paint, or it flashes for a frame.
      incoming.style.clipPath = 'path("M0 0")';
      request = requestAnimationFrame(render);
    };

    document.documentElement.classList.add("glitch-ready");

    let current = screens.find((s) => s.classList.contains("shown"));
    new MutationObserver(() => {
      const next = screens.find((s) => s.classList.contains("shown"));
      if (!next || next === current) return;
      current = next;
      play(next, screens.find((s) => s !== next));
    }).observe(document.body, {
      attributes: true,
      attributeFilter: ["class"],
      subtree: true,
    });
  };

  if (document.readyState === "loading") {
    addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
