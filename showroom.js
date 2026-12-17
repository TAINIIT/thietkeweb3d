"use strict";

(() => {
  const showroom = document.querySelector("#pack-showroom");
  const stage = document.querySelector("#pack-stage");
  let canvas = document.querySelector("#pack-canvas");
  const startButton = document.querySelector("#pack-start");
  const rotation = document.querySelector("#pack-rotation");
  const forward = document.querySelector("#pack-forward");
  const backward = document.querySelector("#pack-backward");
  const reset = document.querySelector("#pack-reset");
  const buy = document.querySelector("#pack-buy");
  const status = document.querySelector("#pack-status");
  const name = document.querySelector("#pack-name");
  const notes = document.querySelector("#pack-notes");
  const price = document.querySelector("#pack-price");
  const picture = document.querySelector("#pack-fallback");
  const preview = stage.querySelector(".pack-preview img");
  const image = picture.querySelector("img");
  const source = picture.querySelector("source");
  const choices = [...document.querySelectorAll("[data-pack]")];
  const cardLinks = [...document.querySelectorAll("[data-show-pack]")];
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const demoPhin = new URLSearchParams(window.location.search).get("pha-phin") === "1";
  const startingAngle = -19;
  const timeline = window.phinTimeline;
  let renderer;
  let active = "arabica";
  let angle = startingAngle;
  let target = startingAngle;
  let frame = 0;
  let turn;
  let loopStarted;
  let inView = false;
  let lastDraw = -Infinity;
  let lastShot;
  let forceDraw = true;
  let width = 0;
  let height = 0;
  let pointer;
  let returnFocus = false;
  let engineLoad;
  let queuedStart = false;

  function renderFrame(now) {
    frame = 0;
    if (!renderer || !inView || document.hidden) return;

    const rotating = Boolean(turn);
    if (turn) {
      turn.started ??= now;
      const progress = Math.min(1, (now - turn.started) / 190);
      angle = turn.from + (target - turn.from) * (1 - (1 - progress) ** 3);
      if (progress === 1) turn = undefined;
    }

    const playPhin = demoPhin || !still.matches;
    loopStarted ??= now;
    const elapsed = playPhin ? (now - loopStarted) % timeline.duration : timeline.duration;
    const shot = elapsed < timeline.impact ? "drip" : elapsed < timeline.rippleEnd ? "ripple" : "rest";
    if (stage.dataset.shot !== shot) stage.dataset.shot = shot;
    if (forceDraw || rotating || (shot !== "rest" && now - lastDraw >= 31) || shot !== lastShot) {
      renderer.render(angle, elapsed, width, height, devicePixelRatio || 1);
      lastDraw = now;
      lastShot = shot;
      forceDraw = false;
    }
    if (playPhin) scheduleDraw();
  }

  function scheduleDraw() {
    if (!frame && renderer && inView && !document.hidden) frame = requestAnimationFrame(renderFrame);
  }

  function stopClock() {
    cancelAnimationFrame(frame);
    frame = 0;
    loopStarted = undefined;
  }

  function syncVisibility() {
    if (!inView || document.hidden) {
      stopClock();
    } else if (stage.dataset.mode === "photo") {
      if (queuedStart) return;
      queuedStart = true;
      preview.decode().catch(() => {}).then(() => {
        requestAnimationFrame(() => requestAnimationFrame(() => {
          queuedStart = false;
          if (inView && !document.hidden) start();
        }));
      });
    } else {
      scheduleDraw();
    }
  }

  function loadEngine() {
    if (!engineLoad) {
      engineLoad = Promise.all([
        window.THREE || loadScript("vendor/three.runtime.js"),
        window.createPackRenderer || loadScript("pack-renderer.js"),
      ]).catch(error => {
        engineLoad = undefined;
        throw error;
      });
    }
    return engineLoad;
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.onload = resolve;
      script.onerror = () => {
        script.remove();
        reject(new Error("Không tải được " + src));
      };
      document.head.append(script);
    });
  }

  function workerRenderer() {
    return new Promise((resolve, reject) => {
      const worker = new Worker("pack-worker.js");
      let pending = true;
      let initial = true;
      let nextFrame;
      let request;
      const timer = setTimeout(fail, 12000);
      const dispose = () => {
        clearTimeout(timer);
        worker.terminate();
      };
      const bridge = {
        dispose,
        setProduct(id, product) {
          request = { id, product };
        },
        render(nextAngle, elapsed, nextWidth, nextHeight, pixelRatio) {
          nextFrame = { ...request, angle: nextAngle, elapsed, width: nextWidth, height: nextHeight, pixelRatio };
          flush();
        },
      };
      function flush() {
        if (!nextFrame || pending) return;
        pending = true;
        worker.postMessage(nextFrame);
        nextFrame = undefined;
      }
      function fail() {
        dispose();
        if (initial) reject(new Error("Không khởi tạo được WebGL trên luồng dựng hình."));
        else {
          replaceCanvas();
          fallBack();
        }
      }
      worker.onerror = fail;
      worker.onmessage = ({ data }) => {
        if (data.error) {
          fail();
        } else if (data.rendered) {
          pending = false;
          if (initial) {
            initial = false;
            clearTimeout(timer);
            resolve(bridge);
          }
          flush();
        }
      };
      try {
        const offscreen = canvas.transferControlToOffscreen();
        bridge.setProduct(active, products.get(active));
        worker.postMessage({
          ...request, canvas: offscreen, angle, elapsed: timeline.duration, width, height,
          pixelRatio: devicePixelRatio || 1,
        }, [offscreen]);
      } catch {
        fail();
      }
    });
  }

  function watchCanvas() {
    canvas.addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
      fallBack();
    });
  }

  function replaceCanvas() {
    const replacement = canvas.cloneNode();
    canvas.replaceWith(replacement);
    canvas = replacement;
    watchCanvas();
  }

  function measureStage() {
    ({ width, height } = stage.getBoundingClientRect());
    forceDraw = true;
    scheduleDraw();
  }

  function setAngle(next, animate = false) {
    target = next;
    stage.dataset.angle = String(Math.round(((next % 360) + 360) % 360) % 360);
    if (animate && !still.matches) {
      turn = { from: angle };
    } else {
      turn = undefined;
      angle = next;
    }
    forceDraw = true;
    scheduleDraw();
  }

  function showProductPhoto() {
    const root = "assets/images/" + active + "-512";
    source.srcset = root + ".webp";
    image.removeAttribute("srcset");
    image.src = root + ".jpg";
    image.alt = "Bao bì " + products.get(active).name;
  }

  function fallBack() {
    stopClock();
    turn = undefined;
    pointer = undefined;
    renderer?.dispose?.();
    renderer = undefined;
    const controlsHadFocus = rotation.contains(document.activeElement) || document.activeElement === stage;
    stage.removeAttribute("tabindex");
    stage.removeAttribute("aria-label");
    delete stage.dataset.shot;
    showProductPhoto();
    stage.dataset.mode = "fallback";
    picture.hidden = false;
    canvas.hidden = true;
    rotation.hidden = true;
    startButton.hidden = false;
    startButton.disabled = false;
    startButton.textContent = "Thử lại cảnh 3D";
    if (controlsHadFocus || returnFocus) startButton.focus({ preventScroll: true });
    returnFocus = false;
    status.textContent = "Đang hiển thị ảnh bao bì. Bạn vẫn có thể chọn và thêm sản phẩm vào giỏ.";
  }

  function showRoom() {
    stage.dataset.mode = "ready";
    stage.tabIndex = 0;
    stage.setAttribute("role", "group");
    stage.setAttribute("aria-label", "Phin và túi cà phê 3D. Dùng phím trái, phải để xoay túi.");
    rotation.hidden = false;
    if (document.activeElement === startButton) {
      stage.focus({ preventScroll: true });
    }
    startButton.hidden = true;
    status.textContent = "";
    returnFocus = false;
    setAngle(startingAngle);
  }

  async function start(requested = false) {
    if (stage.dataset.mode !== "photo" && stage.dataset.mode !== "fallback") return;
    returnFocus = requested && document.activeElement === startButton;
    stage.dataset.mode = "loading";
    picture.hidden = true;
    startButton.textContent = "Đang tải cảnh…";
    status.textContent = "Đang tải cảnh pha phin.";
    try {
      measureStage();
      if (/^https?:$/.test(location.protocol) && window.Worker && canvas.transferControlToOffscreen) {
        try {
          renderer = await workerRenderer();
          stage.dataset.engine = "worker";
        } catch {
          replaceCanvas();
        }
      }
      if (!renderer) {
        await Promise.all([
          loadEngine(),
          Promise.allSettled([
            document.fonts.load('700 48px "Playfair Display"', "MỘC RANG PHÁT TÀI"),
            document.fonts.load("600 24px Inter", "CÀ PHÊ RANG VIỆT NAM"),
          ]),
        ]);
        renderer = window.createPackRenderer(canvas);
        stage.dataset.engine = "main";
      }
      renderer.setProduct(active, products.get(active));
      canvas.hidden = false;
      showRoom();
    } catch {
      fallBack();
    }
  }

  function choose(id) {
    const product = products.get(id);
    if (!product) return;
    const changed = active !== id;
    active = id;
    stage.dataset.product = id;
    name.textContent = product.name;
    notes.textContent = product.notes;
    price.value = product.price;
    price.textContent = currency.format(product.price);
    buy.setAttribute("aria-label", "Thêm vào giỏ · " + product.name);
    for (const button of choices) button.setAttribute("aria-pressed", String(button.dataset.pack === id));
    if (renderer && changed) {
      renderer.setProduct(id, product);
      forceDraw = true;
      scheduleDraw();
    } else if (stage.dataset.mode === "fallback") {
      showProductPhoto();
    }
  }

  startButton.addEventListener("click", () => start(true));
  backward.addEventListener("click", () => setAngle(target - 45, true));
  forward.addEventListener("click", () => setAngle(target + 45, true));
  const resetAngle = () => setAngle(Math.round(target / 360) * 360, true);
  reset.addEventListener("click", resetAngle);
  stage.addEventListener("keydown", (event) => {
    if (event.target !== stage || stage.dataset.mode !== "ready") return;
    if (event.key === "ArrowLeft") setAngle(target - 45, true);
    else if (event.key === "ArrowRight") setAngle(target + 45, true);
    else if (event.key === "Home") resetAngle();
    else return;
    event.preventDefault();
  });

  stage.addEventListener("pointerdown", (event) => {
    if (stage.dataset.mode !== "ready" || !event.isPrimary || event.button !== 0 || event.target.closest("button")) return;
    if (turn) setAngle(angle);
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, angle, horizontal: false };
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener("pointermove", (event) => {
    if (!pointer || pointer.id !== event.pointerId) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    if (!pointer.horizontal) {
      if (Math.abs(dx) < 5 || Math.abs(dx) <= Math.abs(dy)) return;
      pointer.horizontal = true;
    }
    setAngle(pointer.angle + dx * 1.12);
  });
  for (const eventType of ["pointerup", "pointercancel", "lostpointercapture"]) {
    stage.addEventListener(eventType, ({ pointerId }) => {
      if (pointer?.id === pointerId) pointer = undefined;
    });
  }

  for (const choice of choices) {
    choice.addEventListener("click", () => choose(choice.dataset.pack));
  }
  for (const link of cardLinks) {
    link.hidden = false;
    link.addEventListener("click", () => {
      choose(link.dataset.showPack);
      const focusTarget = stage.dataset.mode === "fallback" ? startButton : showroom;
      focusTarget.focus({ preventScroll: true });
      showroom.scrollIntoView({ block: "start", behavior: still.matches ? "instant" : "smooth" });
    });
  }
  buy.addEventListener("click", () => addProduct(active, buy));
  watchCanvas();
  new ResizeObserver(measureStage).observe(stage);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    syncVisibility();
  }).observe(stage);
  document.addEventListener("visibilitychange", syncVisibility);
  still.addEventListener("change", () => {
    stopClock();
    turn = undefined;
    angle = target;
    forceDraw = true;
    scheduleDraw();
  });

  choose(active);
  stage.dataset.angle = String(360 + startingAngle);
  buy.hidden = false;
})();
