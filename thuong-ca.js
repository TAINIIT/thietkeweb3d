const taste = document.querySelector('.taste');
const header = document.querySelector('.taste-header');
const sceneEls = [...taste.querySelectorAll('.taste-scene')];
const dripScene = taste.querySelector('.taste-scene--drip');
const milkScene = taste.querySelector('.taste-scene--milk');
const column = taste.querySelector('.taste-wipe--column');
const leaves = taste.querySelector('.taste-wipe--leaves');
const tallViewport = matchMedia('(min-height: 450px)');
const finePointer = matchMedia('(pointer: fine)');
const reducedMotionMedia = matchMedia('(prefers-reduced-motion: reduce)');
const params = new URLSearchParams(location.search);
const forceReducedMotion = params.get('reducedMotion') === '1';
const screenshotMode = params.get('screenshot') === '1';
const clamp = (value) => Math.max(0, Math.min(1, value));

// Continuous one-way transition windows on global scroll progress p in [0..1]
const TRANSITIONS = [
  { start: .150, end: .205 },
  { start: .310, end: .365, wipe: column },
  { start: .475, end: .530 },
  { start: .640, end: .695 },
  { start: .805, end: .870, wipe: leaves },
];
const BEATS = {
  'dau-cau-chuyen': 0,
  'rot-sua': .255,
  'u-ca-phe': .415,
  'pha-phin': .542,
  'them-da': .750,
  'thuong-thuc': .950,
};

let frame = 0;

function updateHeaderVisibility() {
  if (!header) return;
  const scrolled = window.scrollY > 36;
  header.classList.toggle('is-visible', scrolled);
  if (scrolled) {
    header.removeAttribute('inert');
  } else {
    header.setAttribute('inert', '');
  }
}

function getSceneLocalProgress(p, idx) {
  const s = idx === 0 ? 0 : TRANSITIONS[idx - 1].start;
  const e = TRANSITIONS[idx]?.end ?? 1;
  return clamp((p - s) / Math.max(0.001, e - s));
}

function updateStory() {
  frame = 0;
  updateHeaderVisibility();

  const page = document.scrollingElement;
  const maxScroll = Math.max(1, page.scrollHeight - page.clientHeight);
  const p = clamp(window.scrollY / maxScroll);
  const motionOk = tallViewport.matches && !forceReducedMotion && !reducedMotionMedia.matches;

  // Determine active beat for copy visibility & focusability
  const activeIdx = TRANSITIONS.filter(({ start, end }) => p >= (start + end) / 2).length;
  let visibleWipe;

  sceneEls.forEach((scene, idx) => {
    const sp = getSceneLocalProgress(p, idx);
    scene.style.setProperty('--sp', sp.toFixed(3));

    // Scene visibility & strict one-way wipe clip-path (zero pre-wipe boundary flash)
    let visible = false;
    let clip = 'none';

    if (idx === 0) {
      visible = p < TRANSITIONS[0].end;
    } else {
      const tr = TRANSITIONS[idx - 1];
      const nextEnd = TRANSITIONS[idx]?.end ?? 1.01;
      if (p >= tr.start && p < nextEnd) {
        visible = true;
        if (p < tr.end) {
          const t = clamp((p - tr.start) / (tr.end - tr.start));
          const eased = 1 - Math.pow(1 - t, 2.2);
          if (!motionOk) {
            clip = t >= .5 ? 'none' : 'inset(100% 0 0)';
          } else if (tr.wipe === column) {
            const edge = -12 + eased * 124;
            clip = `inset(0 ${100 - clamp(edge / 100) * 100}% 0 0)`;
            column.style.setProperty('--wipe-edge', `${edge}%`);
            visibleWipe = column;
          } else if (tr.wipe === leaves) {
            const inset = (1 - eased) * 50;
            clip = `inset(0 ${inset}% 0 ${inset}%)`;
            leaves.style.setProperty('--wipe-open', eased.toFixed(3));
            leaves.style.setProperty('--wipe-opacity', (clamp(t * 8) * clamp((1 - t) * 4)).toFixed(3));
            visibleWipe = leaves;
          } else {
            clip = `inset(${(1 - eased) * 100}% 0 0)`;
          }
        }
      }
    }

    scene.classList.toggle('is-visible', visible);
    scene.style.clipPath = clip;

    const isActive = idx === activeIdx;
    scene.classList.toggle('is-active', isActive);
    if (isActive) {
      scene.removeAttribute('inert');
    } else {
      scene.setAttribute('inert', '');
    }

    // Selective optical rack-focus on near-lens foliage (reset to "none" when ~0 or reduced motion)
    if (motionOk && (scene === milkScene || scene === dripScene)) {
      const blurPx = scene === milkScene ? sp * 2.2 : 0.8 + sp * 1.5;
      scene.style.setProperty('--near-blur', blurPx < 0.15 ? 'none' : `blur(${blurPx.toFixed(2)}px)`);
    } else if (scene === milkScene || scene === dripScene) {
      scene.style.setProperty('--near-blur', 'none');
    }

    // Coffee drop & ripple inside Scene 3 (active on scroll even under reduced motion)
    if (scene === dripScene) {
      const fall = clamp((sp - 0.10) / 0.44);
      const ripple = clamp((sp - 0.50) / 0.42);
      const dropOpacity = clamp(fall * 5) * clamp((1 - fall) * 6);
      const ringOpacity = clamp(ripple * 12) * (1 - ripple) * 0.92;
      scene.style.setProperty('--fall', fall.toFixed(3));
      scene.style.setProperty('--drop-alpha', dropOpacity.toFixed(3));
      scene.style.setProperty('--ring-alpha', ringOpacity.toFixed(3));
      scene.style.setProperty('--ring-scale', (0.15 + ripple * 1.35).toFixed(3));
    }
  });
  column.hidden = visibleWipe !== column;
  leaves.hidden = visibleWipe !== leaves;
}

function scheduleStory() {
  if (!frame) frame = requestAnimationFrame(updateStory);
}

// Opposing fine-pointer parallax (disabled on touch, reduced motion, and QA screenshot mode)
let targetMx = 0;
let targetMy = 0;
let currentMx = 0;
let currentMy = 0;
let pointerRaf = 0;

function tickPointer() {
  pointerRaf = 0;
  currentMx += (targetMx - currentMx) * 0.12;
  currentMy += (targetMy - currentMy) * 0.12;
  taste.style.setProperty('--mx', currentMx.toFixed(3));
  taste.style.setProperty('--my', currentMy.toFixed(3));
  if (Math.abs(targetMx - currentMx) > 0.002 || Math.abs(targetMy - currentMy) > 0.002) {
    pointerRaf = requestAnimationFrame(tickPointer);
  }
}

function onPointerMove(e) {
  if (!finePointer.matches || forceReducedMotion || reducedMotionMedia.matches || screenshotMode) return;
  targetMx = ((e.clientX / Math.max(1, window.innerWidth)) - 0.5) * 2;
  targetMy = ((e.clientY / Math.max(1, window.innerHeight)) - 0.5) * 2;
  if (!pointerRaf) pointerRaf = requestAnimationFrame(tickPointer);
}

function onPointerLeave() {
  targetMx = 0;
  targetMy = 0;
  if (!pointerRaf) pointerRaf = requestAnimationFrame(tickPointer);
}

function configureMotion() {
  const animationEnabled = tallViewport.matches && !forceReducedMotion;
  taste.classList.toggle('is-animated', animationEnabled);
  addEventListener('scroll', scheduleStory, { passive: true });
  addEventListener('resize', scheduleStory);
  scheduleStory();
}

// Warm-decode offscreen 4K layers after Scene 1 settles
function warmDecodeOffscreen() {
  const offscreenImgs = [...taste.querySelectorAll('.taste-scene:not(.taste-scene--cover) img')];
  setTimeout(() => {
    offscreenImgs.forEach(img => { img.decode().catch(() => {}); });
  }, 400);
}

async function prepareCapture() {
  const images = [...taste.querySelectorAll('img')];
  await Promise.all([document.fonts.ready, ...images.map(img => img.decode().catch(() => {}))]);

  const progress = Number(params.get('p'));
  if (params.has('p') && Number.isFinite(progress)) {
    const page = document.scrollingElement;
    window.scrollTo({ top: (page.scrollHeight - page.clientHeight) * clamp(progress), behavior: 'instant' });
  }

  updateStory();
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const ready = document.createElement('span');
  ready.id = 'screenshot-ready';
  ready.hidden = true;
  taste.append(ready);
}

function goToBeat(id, instant = false) {
  if (!Object.hasOwn(BEATS, id)) return;
  const page = document.scrollingElement;
  const maxScroll = Math.max(1, page.scrollHeight - page.clientHeight);
  window.scrollTo({
    top: maxScroll * BEATS[id],
    behavior: instant || forceReducedMotion || reducedMotionMedia.matches ? 'instant' : 'smooth',
  });
}

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', (event) => {
    const id = link.hash.slice(1);
    if (!Object.hasOwn(BEATS, id)) return;
    event.preventDefault();
    if (link.hash !== location.hash) history.pushState(null, '', link.hash);
    goToBeat(id);
  });
});

tallViewport.addEventListener('change', configureMotion);
addEventListener('pointermove', onPointerMove, { passive: true });
document.addEventListener('mouseleave', onPointerLeave, { passive: true });
configureMotion();
warmDecodeOffscreen();
addEventListener('hashchange', () => goToBeat(location.hash.slice(1), true));
if (params.has('p') || screenshotMode) {
  prepareCapture();
} else if (location.hash) {
  requestAnimationFrame(() => goToBeat(location.hash.slice(1), true));
}
