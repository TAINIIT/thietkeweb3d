"use strict";

(() => {
  const impact = 760;
  const waveSpacing = 120;
  const waveLife = 690;
  const waveExtension = 65;
  const waveCount = 3;
  const rippleEnd = impact + waveLife + (waveCount - 1) * (waveSpacing + waveExtension);
  const duration = 2350;
  const glassX = -.68;
  const coffeeY = -.536;
  const clamp = (value) => Math.max(0, Math.min(1, value));
  const mix = (a, b, amount) => a + (b - a) * amount;

  function steelFinish(CanvasTexture, SRGBColorSpace) {
    const canvas = typeof document === "undefined" ? new OffscreenCanvas(256, 128) : document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 128;
    const ink = canvas.getContext("2d");
    const shine = ink.createLinearGradient(0, 0, 256, 0);
    for (const [position, color] of [
      [0, "#766c63"], [.15, "#a09a91"], [.27, "#d4cec0"], [.34, "#a8a19a"],
      [.43, "#605c59"], [.57, "#8c8580"], [.70, "#c8bfb1"], [.86, "#736c65"], [1, "#766c63"],
    ]) shine.addColorStop(position, color);
    ink.fillStyle = shine;
    ink.fillRect(0, 0, 256, 128);
    for (let row = 0; row < 128; row++) {
      const alpha = .035 + .05 * (1 + Math.sin(row * 8.124)) * .5;
      ink.fillStyle = row % 3 ? `rgba(239,226,206,${alpha})` : `rgba(25,21,17,${alpha})`;
      ink.fillRect(0, row, 256, 1);
    }
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    return texture;
  }

  globalThis.createPhinScene = function createPhinScene(scene) {
    const {
      CanvasTexture, CylinderGeometry, DoubleSide, Group, LatheGeometry, Mesh,
      MeshBasicMaterial, MeshStandardMaterial, RingGeometry, SphereGeometry,
      SRGBColorSpace, TorusGeometry, Vector2,
    } = globalThis.THREE;
    const assembly = new Group();
    assembly.position.set(glassX, 0, .14);
    scene.add(assembly);

    function material(color, roughness, properties = {}) {
      return new MeshStandardMaterial({ color, roughness, ...properties });
    }

    function mesh(geometry, finish, x, y, z) {
      const item = new Mesh(geometry, finish);
      item.position.set(x, y, z);
      assembly.add(item);
      return item;
    }

    function turned(profile, finish, sides = 64, start = 0, length = Math.PI * 2) {
      return mesh(new LatheGeometry(profile.map(([radius, y]) => new Vector2(radius, y)), sides, start, length), finish, 0, 0, 0);
    }

    function cylinder(top, bottom, height, y, finish) {
      return mesh(new CylinderGeometry(top, bottom, height, 64), finish, 0, y, 0);
    }

    function rim(radius, thickness, y, finish) {
      const item = mesh(new TorusGeometry(radius, thickness, 10, 64), finish, 0, y, 0);
      item.rotation.x = -Math.PI / 2;
      return item;
    }

    const steel = material("#f1e3d2", .29, { metalness: .55, map: steelFinish(CanvasTexture, SRGBColorSpace) });
    const polished = material("#b9b3a7", .22, { metalness: .47 });
    const coffee = material("#30130b", .58);
    const glass = material("#ece9df", .19, {
      transparent: true, opacity: .075, depthWrite: false, side: DoubleSide,
    });
    const glassEdge = material("#eed7bd", .22, { transparent: true, opacity: .46, depthWrite: false });
    const reflection = new MeshBasicMaterial({
      color: "#ffd2a2", transparent: true, opacity: .17, depthWrite: false, side: DoubleSide,
    });

    // A thick-bottomed glass with a coffee body, meniscus and narrow reflected light.
    turned([
      [0, -.945], [.23, -.945], [.268, -.931], [.278, -.901], [.282, -.84],
      [.338, -.224], [.339, -.19], [.326, -.188], [.324, -.226],
      [.27, -.84], [.261, -.887], [.235, -.901], [0, -.901],
    ], glass);
    rim(.331, .009, -.19, glassEdge);
    rim(.264, .012, -.916, glassEdge);
    cylinder(.286, .249, coffeeY + .892, (coffeeY - .892) / 2, coffee);
    rim(.282, .004, coffeeY, material("#70411f", .47, { metalness: .06 }));
    turned([[.279, -.865], [.333, -.24]], reflection, 5, .49, .18);
    turned([[.28, -.836], [.331, -.255]], reflection, 4, -1.02, .085);

    // The perforated tray rests on the rim. A tapered chamber and turned lid form the phin.
    cylinder(.374, .352, .026, -.182, polished);
    rim(.353, .008, -.169, polished);
    cylinder(.271, .222, .42, .042, steel);
    rim(.226, .011, -.157, polished);
    rim(.272, .009, .244, polished);
    turned([[0, .272], [.16, .272], [.241, .263], [.29, .249], [.291, .238], [.257, .224], [0, .224]], steel);
    cylinder(.055, .071, .066, .305, polished);
    cylinder(.072, .057, .022, .341, steel);
    const grip = mesh(new SphereGeometry(.09, 20, 10), polished, -.378, -.178, .025);
    grip.scale.set(1.22, .13, .45);

    const droplet = mesh(
      new SphereGeometry(.039, 20, 15),
      material("#bd5d27", .23, { metalness: .23, emissive: "#642707", emissiveIntensity: .72 }),
      0, -.22, 0,
    );
    const waves = Array.from({ length: waveCount }, (_, i) => {
      const wave = mesh(
        new RingGeometry(.91, 1, 56),
        new MeshBasicMaterial({
          color: i === 0 ? "#f3bb82" : "#d4894f", transparent: true, opacity: 0,
          depthWrite: false, side: DoubleSide,
        }),
        0, coffeeY + .003 + i * .001, 0,
      );
      wave.rotation.x = -Math.PI / 2;
      return wave;
    });

    return {
      update(elapsed, camera) {
        const t = elapsed ?? duration;
        const fall = clamp((t - 90) / (impact - 90));
        droplet.visible = t < impact;
        droplet.position.y = mix(-.214, coffeeY + .008, fall * fall);
        const form = clamp((t + 85) / 220);
        droplet.scale.set((.82 - fall * .16) * form, (1.08 + fall * .63) * form, (.82 - fall * .16) * form);

        for (let i = 0; i < waves.length; i++) {
          const wave = waves[i];
          const life = (t - impact - i * waveSpacing) / (waveLife + i * waveExtension);
          wave.visible = life >= 0 && life < 1;
          if (!wave.visible) continue;
          wave.scale.setScalar(.024 + (.246 - i * .014) * Math.pow(life, .67));
          wave.material.opacity = (.78 - i * .14) * Math.pow(1 - life, 1.52);
        }

        const wideDistance = camera.aspect < 1.3 ? 4.65 : 4.52;
        camera.position.set(0, .59, wideDistance);
        camera.lookAt(0, -.10, 0);
      },
    };
  };

  globalThis.phinTimeline = { impact, rippleEnd, duration };
})();
