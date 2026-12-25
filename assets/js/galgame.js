(function () {
  "use strict";

  var root = document.querySelector("[data-galgame-root]");
  if (!root) return;

  var elements = {
    dockSprite: root.querySelector("[data-dock-sprite]"),
    soraNyan: root.querySelector("[data-sora-nyan]"),
    heroSprite: root.querySelector("[data-hero-sprite]"),
    pageSnow: root.querySelector("[data-snow-page]"),
    nyanAudio: root.querySelector("[data-nyan-voice]"),
    hero: root.querySelector(".portfolio-hero"),
    menuToggle: root.querySelector("[data-menu-toggle]"),
    pageNav: root.querySelector("[data-page-nav]")
  };

  var state = {
    blinkToken: 0,
    blinkTimer: 0,
    blinkFrameTimers: [],
    imageLoads: new Map(),
    pageBlinkEnabled: false,
    dockCatActive: false,
    dockCatTimer: 0,
    currentExpression: "neutral-home"
  };

  var pageSnowEngine;

  function createSnowEngine(canvas, options) {
    if (!canvas || !canvas.getContext) return null;
    var context = canvas.getContext("2d");
    if (!context) return null;
    var particles = [];
    var frame = 0;
    var active = false;
    var lastTime = 0;
    var width = 0;
    var height = 0;
    var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    function resetParticle(particle, randomY) {
      var depth = 0.32 + Math.random() * 0.68;
      particle.x = Math.random() * width;
      particle.y = randomY ? Math.random() * height : -12;
      particle.radius = options.minRadius + Math.random() * (options.maxRadius - options.minRadius) * depth;
      particle.speed = (options.minSpeed + Math.random() * (options.maxSpeed - options.minSpeed)) * depth;
      particle.drift = (Math.random() - 0.42) * options.wind;
      particle.phase = Math.random() * Math.PI * 2;
      particle.twirl = 0.0007 + Math.random() * 0.0012;
      particle.alpha = options.minAlpha + Math.random() * (options.maxAlpha - options.minAlpha) * depth;
      return particle;
    }

    function particleCount() {
      var mobileFactor = width < 760 ? 0.66 : 1;
      return Math.max(options.minCount, Math.min(options.maxCount, Math.round((width * height / options.areaPerParticle) * mobileFactor)));
    }

    function draw() {
      context.clearRect(0, 0, width, height);
      context.fillStyle = "#effaff";
      particles.forEach(function (particle) {
        context.beginPath();
        context.globalAlpha = particle.alpha;
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        context.fill();
      });
    }

    function resize() {
      if (!active) return;
      width = Math.max(1, canvas.clientWidth || window.innerWidth);
      height = Math.max(1, canvas.clientHeight || window.innerHeight);
      var pixelRatio = Math.min(window.devicePixelRatio || 1, 1, Math.sqrt(1250000 / (width * height)));
      var bufferWidth = Math.max(1, Math.floor(width * pixelRatio));
      var bufferHeight = Math.max(1, Math.floor(height * pixelRatio));
      if (canvas.width !== bufferWidth) canvas.width = bufferWidth;
      if (canvas.height !== bufferHeight) canvas.height = bufferHeight;
      context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
      var target = particleCount();
      while (particles.length < target) particles.push(resetParticle({}, true));
      if (particles.length > target) particles.length = target;
      draw();
    }

    function tick(time) {
      if (!active) return;
      frame = window.requestAnimationFrame(tick);
      if (lastTime && time - lastTime < 30) return;
      var delta = lastTime ? Math.min(50, time - lastTime) : 16;
      lastTime = time;
      particles.forEach(function (particle) {
        particle.phase += delta * particle.twirl;
        particle.x += (particle.drift + Math.sin(particle.phase) * options.sway) * delta / 16;
        particle.y += particle.speed * delta / 16;
        if (particle.y > height + 14 || particle.x < -24 || particle.x > width + 24) {
          resetParticle(particle, false);
        }
      });
      draw();
    }

    function start() {
      if (active || document.hidden) return;
      active = true;
      resize();
      lastTime = 0;
      if (!reducedMotion.matches) frame = window.requestAnimationFrame(tick);
    }

    function stop() {
      if (!active) return;
      active = false;
      window.cancelAnimationFrame(frame);
      frame = 0;
      canvas.width = 0;
      canvas.height = 0;
    }

    window.addEventListener("resize", resize, { passive: true });
    return { start: start, stop: stop };
  }

  // All homepage expressions share the hero image's versioned asset directory.
  var neutral = new URL(elements.heroSprite.src);
  function expressionPath(expression, blinkFrame) {
    var suffix = blinkFrame ? "-blink-" + blinkFrame : "";
    var url = new URL(expression + suffix + ".webp", neutral);
    url.search = neutral.search;
    return url.href;
  }

  function decodeImage(path, priority) {
    if (state.imageLoads.has(path)) return state.imageLoads.get(path);
    var pending = new Promise(function (resolve) {
      var image = new Image();
      image.fetchPriority = priority;
      image.onload = function () {
        if (typeof image.decode === "function") image.decode().then(function () { resolve(image); }, function () { resolve(null); });
        else resolve(image);
      };
      image.onerror = function () { resolve(null); };
      image.src = path;
    }).then(function (image) {
      state.imageLoads.delete(path);
      return image;
    });
    state.imageLoads.set(path, pending);
    return pending;
  }

  function updatePageSprite(expression, blinkFrame) {
    var heroPast = document.body.classList.contains("hero-past");
    var image = heroPast ? elements.dockSprite : elements.heroSprite;
    if (!image || (heroPast && state.dockCatActive)) return;
    var path = expressionPath(expression, blinkFrame);
    if (image.src !== path) image.src = path;
  }

  function cancelBlinkFrames() {
    state.blinkToken += 1;
    window.clearTimeout(state.blinkTimer);
    state.blinkTimer = 0;
    state.blinkFrameTimers.forEach(window.clearTimeout);
    state.blinkFrameTimers = [];
  }

  function setDockCat(active) {
    window.clearTimeout(state.dockCatTimer);
    state.dockCatTimer = 0;
    state.dockCatActive = active;
    if (elements.dockSprite) {
      elements.dockSprite.src = expressionPath(active ? "cat-mouth" : state.currentExpression, "");
    }
  }

  function playNyan() {
    if (!elements.nyanAudio) return;
    elements.nyanAudio.pause();
    elements.nyanAudio.currentTime = 0;
    var promise = elements.nyanAudio.play();
    if (promise && typeof promise.catch === "function") promise.catch(function () {});
    setDockCat(true);
    state.dockCatTimer = window.setTimeout(function () { setDockCat(false); }, 900);
  }

  function scheduleNextBlink() {
    if (document.hidden || state.blinkTimer || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!state.pageBlinkEnabled) return;
    var testing = new URLSearchParams(window.location.search).has("blink-test");
    state.blinkTimer = window.setTimeout(runBlink, testing ? 700 : 7000 + Math.random() * 5000);
  }

  function runBlink() {
    state.blinkTimer = 0;
    if (document.hidden) return;
    var token = ++state.blinkToken;
    var expression = state.currentExpression;
    var paths = ["half", "closed"].map(function (frame) {
      return expressionPath(expression, frame);
    });
    var testing = new URLSearchParams(window.location.search).has("blink-test");
    var frames = testing
      ? [{ at: 0, name: "half" }, { at: 140, name: "closed" }, { at: 360, name: "half" }, { at: 500, name: "" }]
      : [{ at: 0, name: "half" }, { at: 55, name: "closed" }, { at: 120, name: "half" }, { at: 180, name: "" }];

    Promise.all(paths.map(function (path) { return decodeImage(path, "low"); })).then(function (images) {
      if (token !== state.blinkToken || document.hidden) return;
      if (images.some(function (image) { return !image; })) {
        scheduleNextBlink();
        return;
      }
      state.blinkFrameTimers = frames.map(function (frame) {
        return window.setTimeout(function () {
          if (token !== state.blinkToken) return;
          updatePageSprite(expression, frame.name);
          if (!frame.name) {
            state.blinkFrameTimers = [];
            scheduleNextBlink();
          }
        }, frame.at);
      });
    });
  }

  elements.soraNyan.addEventListener("pointerenter", function () { setDockCat(true); });
  elements.soraNyan.addEventListener("pointerleave", function () {
    if (!state.dockCatTimer) setDockCat(false);
  });
  elements.soraNyan.addEventListener("pointerdown", function () { setDockCat(true); });
  elements.soraNyan.addEventListener("click", playNyan);

  elements.menuToggle.addEventListener("click", function () {
    var open = !elements.pageNav.classList.contains("is-open");
    elements.pageNav.classList.toggle("is-open", open);
    elements.menuToggle.setAttribute("aria-expanded", String(open));
  });
  elements.pageNav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      elements.pageNav.classList.remove("is-open");
      elements.menuToggle.setAttribute("aria-expanded", "false");
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && elements.pageNav.classList.contains("is-open")) {
      elements.pageNav.classList.remove("is-open");
      elements.menuToggle.setAttribute("aria-expanded", "false");
      elements.menuToggle.focus();
    }
  });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      if (pageSnowEngine) pageSnowEngine.stop();
      cancelBlinkFrames();
      return;
    }
    if (pageSnowEngine) pageSnowEngine.start();
    updatePageSprite(state.currentExpression, "");
    scheduleNextBlink();
  });

  function enablePageBlink() {
    state.pageBlinkEnabled = true;
    scheduleNextBlink();
  }
  if (document.readyState === "complete") enablePageBlink();
  else window.addEventListener("load", enablePageBlink, { once: true });
  if (elements.hero && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      document.body.classList.toggle("hero-past", !entries[0].isIntersecting);
      cancelBlinkFrames();
      updatePageSprite(state.currentExpression, "");
      scheduleNextBlink();
    }, { threshold: 0.14 }).observe(elements.hero);
  }
  pageSnowEngine = createSnowEngine(elements.pageSnow, {
    minCount: 48,
    maxCount: 115,
    areaPerParticle: 13000,
    minRadius: 0.8,
    maxRadius: 2.8,
    minSpeed: 0.28,
    maxSpeed: 0.82,
    wind: 0.18,
    sway: 0.1,
    minAlpha: 0.32,
    maxAlpha: 0.78
  });
  if (pageSnowEngine) pageSnowEngine.start();
}());
