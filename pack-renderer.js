"use strict";

(() => {
  // A cross-section of the pouch at different heights. The zipper and sealed
  // top compress the depth, while the folded base supports the wider belly.
  const profile = [
    [-.99, .51, .106], [-.96, .56, .142], [-.89, .59, .182], [-.76, .6, .206],
    [-.47, .6, .219], [-.14, .582, .209], [.25, .569, .191], [.57, .555, .145],
    [.71, .565, .084], [.77, .573, .041], [.805, .573, .044], [.823, .571, .025],
    [.89, .577, .025], [.965, .574, .021], [.98, .558, .010],
  ];

  function dimensionsAt(y) {
    const high = profile.findIndex(([height]) => height > y);
    if (high < 1) return profile[high < 0 ? profile.length - 1 : 0].slice(1);
    const [start, wide, thick] = profile[high - 1];
    const [end, nextWide, nextThick] = profile[high];
    const t = (y - start) / (end - start);
    return [wide + (nextWide - wide) * t, thick + (nextThick - thick) * t];
  }

  function point(y, theta) {
    const [width, depth] = dimensionsAt(y);
    const s = Math.sin(theta);
    const c = Math.cos(theta);
    const edges = Math.pow(Math.abs(s), 7);
    const pinch = (Math.sin(y * 25 + s * 12) * .009 + Math.sin(y * 48 - s * 18) * .004) * edges;
    const bottomFold = Math.exp(-Math.pow((y + .86) * 8, 2)) * Math.sin(s * 8) * .018;
    const x = width * (s + pinch);
    const z = Math.sign(c) * Math.pow(Math.abs(c), .58) * (depth + bottomFold + pinch);
    return [x, y, z];
  }

  function unitCross(a, b) {
    const x = a[1] * b[2] - a[2] * b[1];
    const y = a[2] * b[0] - a[0] * b[2];
    const z = a[0] * b[1] - a[1] * b[0];
    const length = Math.hypot(x, y, z);
    return [x / length, y / length, z / length];
  }

  function subtract(a, b) {
    return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  }

  function pouchMesh() {
    const data = [];
    const rows = Array.from({ length: 55 }, (_, i) => -.99 + i * 1.97 / 54);
    rows.push(...profile.map(([y]) => y).slice(1, -1));
    rows.sort((a, b) => a - b);
    const steps = 36;

    for (let face = 0; face < 2; face++) {
      const vertex = (y, col) => {
        const theta = -Math.PI / 2 + (face + col / steps) * Math.PI;
        const p = point(y, theta);
        const longitude = subtract(point(y, theta + .012), point(y, theta - .012));
        const vertical = subtract(point(Math.min(.98, y + .008), theta), point(Math.max(-.99, y - .008), theta));
        const normal = unitCross(longitude, vertical);
        const horizontal = Math.sin(theta) * (face ? -.5 : .5) + .5;
        const u = (face + horizontal * .994 + .003) * .5;
        const v = Math.min(.997, Math.max(.003, (y + .99) / 1.97));
        return [...p, ...normal, u, v];
      };

      for (let row = 0; row < rows.length - 1; row++) {
        for (let col = 0; col < steps; col++) {
          const a = vertex(rows[row], col);
          const b = vertex(rows[row], col + 1);
          const c = vertex(rows[row + 1], col + 1);
          const d = vertex(rows[row + 1], col);
          data.push(...a, ...b, ...c, ...a, ...c, ...d);
        }
      }
    }

    const cap = (y, normal, v) => {
      for (let index = 0; index < 72; index++) {
        const a = index * Math.PI / 36;
        const b = (index + 1) * Math.PI / 36;
        data.push(0, y, 0, 0, normal, 0, .21, v,
          ...point(y, a), 0, normal, 0, .21, v,
          ...point(y, b), 0, normal, 0, .21, v);
      }
    };
    cap(-.99, -1, .003);
    cap(.98, 1, .997);
    return new Float32Array(data);
  }

  const packColors = {
    arabica: { material: "#c6a177", bright: "#d4b58b", dark: "#856548", band: "#9a512f", label: "#f4e5c5" },
    robusta: { material: "#3c2521", bright: "#64443a", dark: "#231310", band: "#7f3b2f", label: "#ead4b1" },
    blend: { material: "#8d442e", bright: "#ae6247", dark: "#632d20", band: "#6d3327", label: "#f1dabb" },
    decaf: { material: "#4f5031", bright: "#777552", dark: "#33331d", band: "#565d33", label: "#ebe0bc" },
  };

  function beanMark(ctx, x, y, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-.58);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 20, 0, 0, Math.PI * 2);
    ctx.moveTo(-1, -18);
    ctx.bezierCurveTo(-10, -8, 10, 4, 1, 18);
    ctx.stroke();
    ctx.restore();
  }

  function packTexture(id, product) {
    const art = typeof document === "undefined" ? new OffscreenCanvas(1024, 1024) : document.createElement("canvas");
    art.width = art.height = 1024;
    const ctx = art.getContext("2d");
    const tone = packColors[id];
    const dots = typeof document === "undefined" ? new OffscreenCanvas(128, 128) : document.createElement("canvas");
    dots.width = dots.height = 128;
    const grain = dots.getContext("2d");
    const pixels = grain.createImageData(128, 128);
    let seed = 26727;
    for (let i = 0; i < pixels.data.length; i += 4) {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      const tint = (seed >>> 24) & 1 ? 255 : 30;
      pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = tint;
      pixels.data[i + 3] = (seed >>> 27) & 22;
    }
    grain.putImageData(pixels, 0, 0);
    const paper = ctx.createPattern(dots, "repeat");

    function text(line, size, y, options = {}) {
      const { weight = 600, serif = false, color = "#302018", max = 330 } = options;
      ctx.font = `${weight} ${size}px ${serif ? '"Playfair Display", Georgia, serif' : 'Inter, sans-serif'}`;
      ctx.fillStyle = color;
      ctx.textAlign = "center";
      ctx.fillText(line, 256, y, max);
    }

    function line(y, color) {
      ctx.fillStyle = color;
      ctx.fillRect(111, y, 290, 2);
    }

    for (let face = 0; face < 2; face++) {
      ctx.save();
      ctx.translate(face * 512, 0);
      ctx.beginPath();
      ctx.rect(0, 0, 512, 1024);
      ctx.clip();

      const gradient = ctx.createLinearGradient(0, 0, 512, 0);
      gradient.addColorStop(0, tone.dark);
      gradient.addColorStop(.13, tone.material);
      gradient.addColorStop(.38, tone.bright);
      gradient.addColorStop(.72, tone.material);
      gradient.addColorStop(1, tone.dark);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 512, 1024);

      // Sealed top, a pair of zipper creases and the folded lower seam.
      ctx.fillStyle = "rgba(0,0,0,.16)";
      ctx.fillRect(0, 0, 512, 70);
      ctx.fillRect(0, 103, 512, 6);
      ctx.fillRect(0, 946, 512, 78);
      ctx.fillStyle = "rgba(255,238,208,.16)";
      ctx.fillRect(0, 66, 512, 4);
      ctx.fillRect(0, 111, 512, 4);
      ctx.fillRect(14, 964, 484, 2);
      for (let y = 12; y <= 52; y += 8) ctx.fillRect(12, y, 488, 1);

      ctx.fillStyle = "rgba(27,15,10,.19)";
      ctx.fillRect(75, 239, 363, 558);
      ctx.fillStyle = tone.label;
      ctx.fillRect(75, 233, 362, 555);
      ctx.strokeStyle = "rgba(59,37,26,.33)";
      ctx.lineWidth = 2;
      ctx.strokeRect(86, 244, 340, 532);
      beanMark(ctx, 256, 292, tone.band);

      text("MỘC RANG", face ? 38 : 53, 376, { serif: true, weight: 700 });
      text("PHÁT TÀI", face ? 34 : 44, 429, { serif: true, weight: 700 });
      line(457, tone.band);
      if (face === 0) {
        text(product.name.toLocaleUpperCase("vi"), 37, 527, { color: tone.band, weight: 800 });
        text(product.notes, 24, 580, { weight: 500 });
        ctx.fillStyle = tone.band;
        ctx.fillRect(76, 641, 360, 85);
        text("CÀ PHÊ RANG VIỆT NAM", 21, 691, { weight: 700, color: "#fff4e0" });
        text("250 g", 23, 761, { weight: 600 });
      } else {
        text("GỢI Ý CÁCH PHA", 25, 514, { color: tone.band, weight: 800 });
        text(product.notes, 23, 560);
        text("Giữ túi kín sau khi mở.", 22, 617, { weight: 500 });
        text("Để nơi khô ráo, thoáng mát.", 20, 658, { weight: 500 });
        line(700, tone.band);
        text("Khối lượng tịnh 250 g", 22, 754);
      }

      ctx.fillStyle = paper;
      ctx.fillRect(0, 0, 512, 1024);
      ctx.restore();
    }
    return art;
  }

  globalThis.createPackRenderer = function createPackRenderer(canvas) {
    const {
      AmbientLight, BufferAttribute, BufferGeometry, CanvasTexture, CylinderGeometry,
      DirectionalLight, Mesh, MeshStandardMaterial, PerspectiveCamera, Scene,
      SRGBColorSpace, WebGLRenderer,
    } = globalThis.THREE;
    const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
    if (!context) throw new Error("WebGL 2 không khả dụng.");
    const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
    const scene = new Scene();
    const camera = new PerspectiveCamera(32, 1, .1, 20);

    const data = pouchMesh();
    const position = new Float32Array(data.length / 8 * 3);
    const normal = new Float32Array(position.length);
    const uv = new Float32Array(data.length / 8 * 2);
    for (let offset = 0, vertex = 0; offset < data.length; offset += 8, vertex++) {
      position.set(data.subarray(offset, offset + 3), vertex * 3);
      normal.set(data.subarray(offset + 3, offset + 6), vertex * 3);
      uv.set(data.subarray(offset + 6, offset + 8), vertex * 2);
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(position, 3));
    geometry.setAttribute("normal", new BufferAttribute(normal, 3));
    geometry.setAttribute("uv", new BufferAttribute(uv, 2));

    const material = new MeshStandardMaterial({ roughness: .66, metalness: .025 });
    const pouch = new Mesh(geometry, material);
    pouch.position.set(.63, 0, -.09);
    scene.add(pouch);

    const pedestal = new Mesh(
      new CylinderGeometry(1.24, 1.28, .105, 64),
      new MeshStandardMaterial({ color: "#3e291e", roughness: .89 }),
    );
    pedestal.position.set(.025, -1.046, 0);
    pedestal.scale.z = .58;
    scene.add(pedestal, new AmbientLight("#ffe7ce", 1.18));
    const coaster = new Mesh(
      new CylinderGeometry(.362, .35, .046, 48),
      new MeshStandardMaterial({ color: "#37281e", roughness: .88 }),
    );
    coaster.position.set(-.68, -.968, .14);
    scene.add(coaster);
    const phin = globalThis.createPhinScene(scene);
    const lights = [
      ["#ffdfad", 2.25, -2, 3, 4],
      ["#e6eafd", .62, 2, .2, 3],
      ["#ffc986", 2.65, 1, 2, -4],
    ];
    for (const [color, strength, x, y, z] of lights) {
      const light = new DirectionalLight(color, strength);
      light.position.set(x, y, z);
      scene.add(light);
    }

    const prints = new Map();
    let previousWidth;
    let previousHeight;
    let previousScale;
    return {
      setProduct(id, product) {
        if (!prints.has(id)) {
          const print = new CanvasTexture(packTexture(id, product));
          print.colorSpace = SRGBColorSpace;
          print.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
          prints.set(id, print);
        }
        material.map = prints.get(id);
        material.needsUpdate = true;
      },
      render(angle, sceneTime, width, height, pixelRatio) {
        if (width < 1 || height < 1 || context.isContextLost()) return;
        const resolutionLimit = width < 560 ? 1.25 : 1.5;
        const scale = Math.min(pixelRatio, resolutionLimit, 960 / Math.max(width, height));
        if (width !== previousWidth || height !== previousHeight || scale !== previousScale) {
          renderer.setPixelRatio(scale);
          renderer.setSize(width, height, false);
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
          previousWidth = width;
          previousHeight = height;
          previousScale = scale;
        }
        pouch.rotation.y = angle * Math.PI / 180;
        phin.update(sceneTime, camera);
        renderer.render(scene, camera);
      },
    };
  };
})();
