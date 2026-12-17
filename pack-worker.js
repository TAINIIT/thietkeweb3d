"use strict";

importScripts("vendor/three.runtime.js", "phin-scene.js", "pack-renderer.js");

let renderer;
let active;

async function loadFont(family, path, weight) {
  const font = new FontFace(family, `url(${new URL(path, self.location.href)})`, { weight });
  self.fonts.add(await font.load());
}

self.onmessage = async ({ data }) => {
  try {
    if (data.canvas) {
      const fontsReady = Promise.allSettled([
        loadFont("Playfair Display", "assets/fonts/playfair-display-vi.woff2", "400 900"),
        loadFont("Inter", "assets/fonts/inter-vi.woff2", "100 900"),
      ]);
      renderer = self.createPackRenderer(data.canvas);
      await fontsReady;
      data.canvas.addEventListener("webglcontextlost", event => {
        event.preventDefault();
        self.postMessage({ error: true });
      });
    }
    if (active !== data.id) {
      renderer.setProduct(data.id, data.product);
      active = data.id;
    }
    renderer.render(data.angle, data.elapsed, data.width, data.height, data.pixelRatio);
    self.postMessage({ rendered: true });
  } catch {
    self.postMessage({ error: true });
  }
};
