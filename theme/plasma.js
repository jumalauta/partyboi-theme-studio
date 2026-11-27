// Classic sine-sum plasma background. Drawn at 1/8 resolution and upscaled
// by CSS with image-rendering: pixelated (see #plasma in screen.css), which
// keeps the chunky retro look and the per-pixel loop cheap. The canvas is
// screen-blended over the background image, so the palette stays dark enough
// for slide text to remain readable on top.

// Scales the whole palette; 1 peaks at about 19/255 in the blue channel.
const BRIGHTNESS = 2.2;

const canvas = document.querySelector("#plasma");

if (canvas) {
  const W = 160;
  const H = 100;
  canvas.width = W;
  canvas.height = H;

  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(W, H);
  const pixels = new Uint32Array(image.data.buffer);

  const palette = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    const a = (i / 256) * Math.PI * 2;
    const c1 = 10 + 9 * Math.sin(a * 8);
    const c2 = Math.sin(a / 2);
    const c = Math.round(c1 * c2 * BRIGHTNESS);
    const r = c * 0.5;
    const g = c * 0.75;
    const b = c;
    palette[i] = 0xff000000 | (b << 16) | (g << 8) | r;
  }

  // Distance from screen center, precomputed per pixel for the radial term.
  const dist = new Float32Array(W * H);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      dist[y * W + x] = Math.hypot(x - W / 2, y - H / 2);
    }
  }

  const render = (now) => {
    const t = now * 0.001;
    let i = 0;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const v =
          Math.sin(x * 0.08 + t) +
          Math.sin(y * 0.11 - t * 0.7) +
          Math.sin((x + y) * 0.06 + t * 0.4) +
          Math.sin(dist[i] * 0.09 - t * 0.8);
        // v is in [-4, 4]; map onto the cyclic palette.
        pixels[i++] = palette[((v + 4) * 32) & 255];
      }
    }
    ctx.putImageData(image, 0, 0);
    requestAnimationFrame(render);
  };

  requestAnimationFrame(render);
}
