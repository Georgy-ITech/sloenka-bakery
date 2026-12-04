(() => {
  const root = document.documentElement;
  const entrance = document.querySelector('.entrance');
  const stack = document.querySelector('.entrance__stack');
  const windowElement = document.querySelector('.entrance__window');
  const introCanvas = document.querySelector('#entrance-canvas');
  const heroCanvas = document.querySelector('#hero-canvas');
  const scene = document.querySelector('.hero-scene');
  const hero = document.querySelector('.hero');
  const media = document.querySelector('.hero__media');
  const caption = document.querySelector('.entrance__caption');
  const matchFrame = document.querySelector('.entrance__match');
  const phrases = ['Начинаем с теста', 'Подворачиваем край', 'Сворачиваем слой за слоем', 'Собираем ваш круассан', 'Придаём ему форму', 'Можно начинать утро'];
  const skip = document.querySelector('.entrance__skip');
  const status = document.querySelector('#entrance-status');
  const content = [...document.querySelectorAll('header,main,footer')];
  const introContext = introCanvas.getContext('2d');
  const heroContext = heroCanvas.getContext('2d');
  const systemMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const stillPreference = () => {
    try { return localStorage.getItem('sloenka-motion') === 'reduced'; } catch { return false; }
  };
  const motionButton = document.querySelector('#motion-toggle');
  const clamp = value => Math.max(0, Math.min(1, value));
  const filename = index => `frame-${String(index + 1).padStart(3, '0')}.webp`;
  let manualReduced = stillPreference();
  let reduced = systemMotion.matches || manualReduced;
  let introFrames = [];
  let introPromise;
  let heroFrames = [];
  let heroPromise;
  let heroSet = innerWidth <= 700 ? 'tear-mobile-hq' : 'tear-hq';
  let playing = false;
  let run = 0;
  let frameRequest = 0;
  let startTime = 0;
  let duration = 4200;
  let lastPhrase = -1;
  let lastIntroFrame = -1;
  let lastHeroFrame = -1;
  let lastProgress = -1;
  let renderedIntroFrames = 0;
  let introTicks = 0;
  let loadTimeout;
  let returnFocus;
  let animations = [];

  function drawCover(context, image, width, height) {
    if (!context || !image?.complete || !image.naturalWidth) return;
    const ratio = Math.max(width / image.naturalWidth, height / image.naturalHeight);
    const w = image.naturalWidth * ratio;
    const h = image.naturalHeight * ratio;
    context.clearRect(0, 0, width, height);
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';
    context.drawImage(image, (width - w) / 2, (height - h) / 2, w, h);
  }

  async function loadSequence(folder, count, onFrame) {
    const frames = Array(count);
    let cursor = 0;
    // Bounded requests keep the poster and interface responsive on a slow link.
    await Promise.all(Array.from({ length: 6 }, async () => {
      while (cursor < count) {
        const index = cursor++;
        const image = new Image();
        image.decoding = 'async';
        await new Promise(resolve => {
          image.onload = image.onerror = resolve;
          image.src = `assets/${folder}/${filename(index)}`;
        });
        if (image.naturalWidth) {
          frames[index] = image;
          onFrame?.(frames, index);
        }
      }
    }));
    return frames;
  }

  function requestTick() {
    if (!frameRequest) frameRequest = requestAnimationFrame(tick);
  }

  function drawHero() {
    const bounds = scene.getBoundingClientRect();
    if (bounds.bottom <= 0 || bounds.top >= innerHeight) return;
    const travel = Math.max(1, scene.offsetHeight - innerHeight);
    const progress = reduced ? 0 : clamp(-bounds.top / travel);
    if (Math.abs(progress - lastProgress) > .0001) {
      hero.style.setProperty('--tear-progress', progress.toFixed(4));
      lastProgress = progress;
    }
    const index = Math.round(progress * ((heroSet === 'tear-mobile-hq' ? 36 : 48) - 1));
    const image = heroFrames[index];
    if (image && index !== lastHeroFrame) {
      drawCover(heroContext, image, heroCanvas.width, heroCanvas.height);
      lastHeroFrame = index;
      root.dataset.heroFrame = String(index);
      root.classList.add('hero-frames-ready');
    }
  }

  function tick(now) {
    frameRequest = 0;
    if (playing && !document.hidden) {
      introTicks++;
      const progress = clamp((now - startTime) / duration);
      const phrase = duration > 2000 ? Math.min(5, Math.floor(progress * 6)) : (progress < .5 ? 3 : 5);
      if (phrase !== lastPhrase) {
        caption.textContent = phrases[phrase];
        caption.animate([{ opacity: 0, transform: 'translate(-50%,4px)' }, { opacity: 1, transform: 'translate(-50%,0)' }], { duration: 180 });
        lastPhrase = phrase;
        root.dataset.introPhrase = String(phrase);
      }
      const index = Math.min(71, Math.floor(progress * 71));
      if (index !== lastIntroFrame && introFrames[index]) {
        drawCover(introContext, introFrames[index], introCanvas.width, introCanvas.height);
        lastIntroFrame = index;
        renderedIntroFrames++;
        root.dataset.introFrame = String(index);
      }
      if (progress === 1) {
        root.dataset.introRendered = String(renderedIntroFrames);
        root.dataset.introTicks = String(introTicks);
        root.dataset.introPlaybackMs = String(Math.round(now - startTime));
        playing = false;
        void openHero(run);
      } else requestTick();
    }
    drawHero();
  }

  function resizeHero() {
    // Keep retina detail without allocating a surface larger than the source
    // can fill after cover-cropping. A larger canvas cannot restore video detail.
    const selected = innerWidth <= 700 ? 'tear-mobile-hq' : 'tear-hq';
    const sourceWidth = selected === 'tear-mobile-hq' ? 720 : 1920;
    const nativeRatio = Math.min(sourceWidth / hero.clientWidth, 1080 / hero.clientHeight);
    const ratio = Math.min(devicePixelRatio || 1, 2, nativeRatio);
    heroCanvas.width = Math.round(hero.clientWidth * ratio);
    heroCanvas.height = Math.round(hero.clientHeight * ratio);
    lastHeroFrame = -1;
    requestTick();
    if (selected !== heroSet) {
      heroSet = selected;
      heroPromise = undefined;
      heroFrames = [];
      if (!reduced) void prepareHero();
    }
  }

  function prepareHero() {
    if (heroPromise) return heroPromise;
    const selected = heroSet;
    heroPromise = loadSequence(selected, selected === 'tear-mobile-hq' ? 36 : 48, frames => {
      if (heroSet !== selected || reduced) return;
      heroFrames = frames;
      requestTick();
    });
    return heroPromise;
  }

  function finish(reason = 'complete') {
    run++;
    playing = false;
    clearTimeout(loadTimeout);
    animations.forEach(animation => animation.cancel());
    animations = [];
    media.style.clipPath = '';
    stack.style.visibility = '';
    root.classList.remove('has-motion');
    document.body.classList.remove('entry-locked');
    entrance.setAttribute('aria-hidden', 'true');
    content.forEach(element => { element.inert = false; });
    root.dataset.entryState = reason;
    if (reason === 'fallback' || reason === 'timeout') root.classList.add('static-entry');
    status.textContent = '';
    if (entrance.contains(document.activeElement)) returnFocus?.focus({ preventScroll: true });
    // Drop decoded portrait frames after playback; replay uses the HTTP cache.
    introFrames = [];
    introPromise = undefined;
    try { sessionStorage.setItem('sloenka-entered', 'yes'); } catch { /* Optional visit memory. */ }
    if (!reduced && (reason === 'complete' || reason === 'skipped')) void prepareHero();
    requestTick();
  }

  async function openHero(token) {
    if (token !== run) return;
    root.dataset.entryState = 'opening';
    const rect = windowElement.getBoundingClientRect();
    const bounds = media.getBoundingClientRect();
    const poster = document.querySelector('.hero__photo');
    // The small window shows the exact crop underneath it. Only its aperture opens;
    // neither source image scales, so there is no second competing zoom.
    const ratio = Math.max(bounds.width / 1920, bounds.height / 1080);
    const width = 1920 * ratio;
    const height = 1080 * ratio;
    matchFrame.style.backgroundSize = `${width}px ${height}px`;
    matchFrame.style.backgroundPosition = `${(bounds.width - width) / 2 - rect.left + bounds.left}px ${(bounds.height - height) / 2 - rect.top + bounds.top}px`;
    matchFrame.style.backgroundImage = `url("${poster.getAttribute('src')}")`;
    const inset = `inset(${rect.top - bounds.top}px ${bounds.right - rect.right}px ${bounds.bottom - rect.bottom}px ${rect.left - bounds.left}px)`;
    media.style.clipPath = inset;
    animations = [matchFrame.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, fill: 'forwards' }),
      ...[document.querySelector('.entrance__brand'), caption, skip].map(element => element.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }))];
    await Promise.all(animations.map(animation => animation.finished.catch(() => {})));
    if (token !== run) return;
    stack.style.visibility = 'hidden';
    animations.push(entrance.animate([{ background: 'transparent' }, { background: 'transparent' }], { duration: 900, fill: 'forwards' }));
    const opening = media.animate([{ clipPath: inset }, { clipPath: 'inset(0px)' }], { duration: 900, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'forwards' });
    animations.push(opening);
    await opening.finished.catch(() => {});
    if (token === run) finish();
  }

  async function playIntro(forceFull = false) {
    if (reduced || !introContext || !heroContext || !stack.animate) {
      finish('reduced');
      return;
    }
    const token = ++run;
    playing = false;
    clearTimeout(loadTimeout);
    animations.forEach(animation => animation.cancel());
    animations = [];
    returnFocus = document.querySelector('.menu-link');
    if (forceFull) window.scrollTo({ top: 0, behavior: 'instant' });
    entrance.removeAttribute('aria-hidden');
    root.classList.add('has-motion');
    root.classList.remove('static-entry');
    document.body.classList.add('entry-locked');
    content.forEach(element => { element.inert = true; });
    root.dataset.entryState = 'loading';
    root.dataset.introFrame = '0';
    status.textContent = 'Сворачиваем круассан. Можно пропустить вступление.';
    try {
      duration = !forceFull && sessionStorage.getItem('sloenka-entered') ? 1400 : 4200;
    } catch { duration = 4200; }
    loadTimeout = setTimeout(() => finish('timeout'), 5000);
    introPromise ||= loadSequence('intro', 72);
    const frames = await introPromise;
    if (token !== run) return;
    clearTimeout(loadTimeout);
    if (frames.filter(Boolean).length < 68) {
      finish('fallback');
      return;
    }
    introFrames = frames;
    lastIntroFrame = -1;
    lastPhrase = -1;
    renderedIntroFrames = 0;
    introTicks = 0;
    root.dataset.introDuration = String(duration);
    root.dataset.entryState = 'playing';
    startTime = performance.now();
    playing = true;
    requestTick();
    void prepareHero();
  }

  function applyMotionPreference() {
    reduced = systemMotion.matches || manualReduced;
    root.classList.toggle('reduced-motion', reduced);
    root.dataset.motion = reduced ? 'reduced' : 'full';
    motionButton.setAttribute('aria-pressed', String(reduced));
    motionButton.textContent = reduced ? 'Включить анимацию' : 'Меньше движения';
    if (reduced) {
      finish('reduced');
      heroFrames = [];
      root.classList.remove('hero-frames-ready');
      hero.style.setProperty('--tear-progress', '0');
    } else {
      heroPromise = undefined;
      void prepareHero();
    }
    lastHeroFrame = lastProgress = -1;
    requestTick();
  }

  motionButton.addEventListener('click', () => {
    manualReduced = !reduced;
    try { localStorage.setItem('sloenka-motion', manualReduced ? 'reduced' : 'full'); } catch { /* The in-memory choice still works. */ }
    applyMotionPreference();
  });
  skip.addEventListener('click', () => finish('skipped'));
  systemMotion.addEventListener('change', applyMotionPreference);
  window.addEventListener('scroll', requestTick, { passive: true });
  window.addEventListener('resize', resizeHero, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) requestTick();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && root.classList.contains('has-motion')) finish('skipped');
  });
  resizeHero();
  root.classList.toggle('reduced-motion', reduced);
  root.dataset.motion = reduced ? 'reduced' : 'full';
  motionButton.setAttribute('aria-pressed', String(reduced));
  motionButton.textContent = reduced ? 'Включить анимацию' : 'Меньше движения';
  const fullEntry = new URLSearchParams(location.search).get('intro') === 'full';
  void playIntro(fullEntry).catch(() => finish('fallback'));
})();
