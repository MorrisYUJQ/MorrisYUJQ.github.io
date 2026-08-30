(function () {
  "use strict";

  var root = document.querySelector("[data-galgame-root]");
  var dataNode = document.getElementById("galgame-data");
  if (!root || !dataNode) return;

  var data;
  try {
    data = JSON.parse(dataNode.textContent);
  } catch (error) {
    console.error("Unable to read Sora dialogue data.", error);
    return;
  }

  var elements = {
    assistant: root.querySelector("[data-assistant]"),
    assistantToggle: root.querySelector("[data-assistant-toggle]"),
    assistantOpen: root.querySelectorAll("[data-assistant-open]"),
    assistantClose: root.querySelector("[data-assistant-close]"),
    assistantJapanese: root.querySelector("[data-assistant-japanese]"),
    assistantSubtitle: root.querySelector("[data-assistant-subtitle]"),
    assistantQuestions: root.querySelector("[data-assistant-questions]"),
    assistantSprite: root.querySelector("[data-assistant-sprite]"),
    soraNyan: root.querySelector("[data-sora-nyan]"),
    heroSprite: root.querySelector("[data-hero-sprite]"),
    pageSnow: root.querySelector("[data-snow-page]"),
    storySnow: root.querySelector("[data-snow-story]"),
    story: root.querySelector("[data-story]"),
    storyOpen: root.querySelectorAll("[data-story-open]"),
    storyClose: root.querySelector("[data-story-close]"),
    storySpriteSets: root.querySelectorAll("[data-story-sprite-set]"),
    storyBlinkOverlay: root.querySelector("[data-story-blink-overlay]"),
    storyCharacter: root.querySelector("[data-story-character]"),
    storyDialogue: root.querySelector(".sora-story-dialogue"),
    storyJapanese: root.querySelector("[data-story-japanese]"),
    storySubtitle: root.querySelector("[data-story-subtitle]"),
    storyQuestions: root.querySelector("[data-story-questions]"),
    storyChapterNumber: root.querySelector("[data-story-chapter-number]"),
    storyChapterTitle: root.querySelector("[data-story-chapter-title]"),
    storyProgress: root.querySelector("[data-story-progress]"),
    storyTopics: root.querySelectorAll("[data-story-topic]"),
    storyAdvance: root.querySelector("[data-story-advance]"),
    storyBack: root.querySelector("[data-story-back]"),
    storyAuto: root.querySelector("[data-story-auto]"),
    storySkip: root.querySelector("[data-story-skip]"),
    storyMute: root.querySelector("[data-story-mute]"),
    audio: root.querySelector("[data-voice]"),
    nyanAudio: root.querySelector("[data-nyan-voice]"),
    hero: root.querySelector(".portfolio-hero"),
    menuToggle: root.querySelector("[data-menu-toggle]"),
    pageNav: root.querySelector("[data-page-nav]")
  };

  var state = {
    assistantOpen: false,
    storyOpen: false,
    muted: !data.audioReady,
    auto: false,
    topicIndex: 0,
    questionIndex: -1,
    activeLine: null,
    activeSurface: "assistant",
    activeCue: -1,
    estimatedDuration: 1,
    startedAt: 0,
    frame: 0,
    autoTimer: 0,
    typingTimer: 0,
    storySpriteIndex: 0,
    storySpriteReady: Promise.resolve(false),
    spriteToken: 0,
    blinkToken: 0,
    blinkTimer: 0,
    blinkFrameTimers: [],
    preloaded: {},
    presentationPreloaded: {},
    blinkReady: false,
    dockCatActive: false,
    dockCatTimer: 0,
    currentExpression: "neutral",
    currentPose: data.character.defaultPose || "wave",
    currentOutfit: data.character.defaultOutfit || "casual",
    currentPositionX: 0,
    currentPositionY: 0
  };

  var pageSnowEngine;
  var storySnowEngine;

  function createSnowEngine(canvas, options) {
    if (!canvas || !canvas.getContext) return null;
    var context = canvas.getContext("2d");
    if (!context) return null;
    var particles = [];
    var frame = 0;
    var running = false;
    var lastTime = 0;
    var width = 0;
    var height = 0;
    var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    function makeParticle(randomY) {
      var depth = 0.32 + Math.random() * 0.68;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -12,
        radius: options.minRadius + Math.random() * (options.maxRadius - options.minRadius) * depth,
        speed: (options.minSpeed + Math.random() * (options.maxSpeed - options.minSpeed)) * depth,
        drift: (Math.random() - 0.42) * options.wind,
        phase: Math.random() * Math.PI * 2,
        twirl: 0.0007 + Math.random() * 0.0012,
        alpha: options.minAlpha + Math.random() * (options.maxAlpha - options.minAlpha) * depth
      };
    }

    function particleCount() {
      var mobileFactor = width < 760 ? 0.66 : 1;
      return Math.max(options.minCount, Math.min(options.maxCount, Math.round((width * height / options.areaPerParticle) * mobileFactor)));
    }

    function draw() {
      context.clearRect(0, 0, width, height);
      particles.forEach(function (particle) {
        context.beginPath();
        context.fillStyle = "rgba(239, 250, 255, " + particle.alpha.toFixed(3) + ")";
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        context.fill();
      });
    }

    function resize() {
      width = Math.max(1, canvas.clientWidth || window.innerWidth);
      height = Math.max(1, canvas.clientHeight || window.innerHeight);
      var pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      var target = particleCount();
      while (particles.length < target) particles.push(makeParticle(true));
      if (particles.length > target) particles.length = target;
      draw();
    }

    function tick(time) {
      if (!running) return;
      var delta = lastTime ? Math.min(34, time - lastTime) : 16;
      lastTime = time;
      particles.forEach(function (particle) {
        particle.phase += delta * particle.twirl;
        particle.x += (particle.drift + Math.sin(particle.phase) * options.sway) * delta / 16;
        particle.y += particle.speed * delta / 16;
        if (particle.y > height + 14 || particle.x < -24 || particle.x > width + 24) {
          var replacement = makeParticle(false);
          particle.x = replacement.x;
          particle.y = replacement.y;
          particle.radius = replacement.radius;
          particle.speed = replacement.speed;
          particle.drift = replacement.drift;
          particle.phase = replacement.phase;
          particle.twirl = replacement.twirl;
          particle.alpha = replacement.alpha;
        }
      });
      draw();
      frame = window.requestAnimationFrame(tick);
    }

    function start() {
      if (running || document.hidden) return;
      if (reducedMotion.matches) {
        draw();
        return;
      }
      running = true;
      lastTime = 0;
      frame = window.requestAnimationFrame(tick);
    }

    function stop() {
      running = false;
      window.cancelAnimationFrame(frame);
      frame = 0;
    }

    window.addEventListener("resize", resize, { passive: true });
    resize();
    return { start: start, stop: stop, resize: resize };
  }

  function assetUrl(path) {
    var base = document.querySelector('meta[name="baseurl"]');
    return (base ? base.getAttribute("content") || "" : "") + path;
  }

  function expressionPath(expression, blinkFrame) {
    var suffix = blinkFrame ? "-blink-" + blinkFrame : "";
    var version = data.character.assetVersion ? "?v=" + encodeURIComponent(data.character.assetVersion) : "";
    return assetUrl(data.character.expressionBase + expression + suffix + (data.character.expressionExtension || ".png")) + version;
  }

  function libraryPath(section, name) {
    var version = data.character.assetVersion ? "?v=" + encodeURIComponent(data.character.assetVersion) : "";
    return assetUrl((data.character.libraryBase || "/assets/galgame/character/library/") + section + "/" + name + ".webp") + version;
  }

  function expressionCanBlink(expression) {
    return (data.character.nonBlinkingExpressions || []).indexOf(expression) < 0;
  }

  function poseItem(id) {
    return (data.character.poses || []).find(function (item) { return item.id === id; });
  }

  function preloadExpression(expression) {
    return Promise.all(["", "half", "closed"].map(function (frame) {
      var key = expression + ":" + frame;
      if (state.preloaded[key]) return state.preloaded[key].ready;
      var image = new Image();
      var ready = new Promise(function (resolve) {
        image.onload = function () {
          if (typeof image.decode === "function") {
            image.decode().catch(function () {}).then(resolve);
          } else {
            resolve();
          }
        };
        image.onerror = resolve;
      });
      state.preloaded[key] = { image: image, ready: ready };
      image.src = expressionPath(expression, frame);
      return ready;
    }));
  }

  function preloadExpressions() {
    return preloadExpression("neutral").then(function () {
      state.blinkReady = true;
    });
  }

  function restartStoryMotion(motion) {
    if (!elements.storyCharacter) return;
    elements.storyCharacter.removeAttribute("data-motion");
    void elements.storyCharacter.offsetWidth;
    elements.storyCharacter.dataset.motion = motion || "still";
  }

  function preloadPresentationAsset(path) {
    if (!path) return Promise.resolve("");
    if (state.presentationPreloaded[path]) return state.presentationPreloaded[path];
    state.presentationPreloaded[path] = new Promise(function (resolve) {
      var image = new Image();
      image.onload = function () {
        if (typeof image.decode === "function") image.decode().catch(function () {}).then(function () { resolve(path); });
        else resolve(path);
      };
      image.onerror = function () { resolve(""); };
      image.src = path;
    });
    return state.presentationPreloaded[path];
  }

  function presentationPaths(expression, blinkFrame) {
    var pose = poseItem(state.currentPose);
    var suffix = blinkFrame ? "-blink-" + blinkFrame : "";
    return {
      body: libraryPath("bodies", state.currentPose + "-" + state.currentOutfit),
      face: pose && pose.faceGroup ? libraryPath("faces/" + pose.faceGroup, expression + suffix) : "",
      hair: pose && pose.faceGroup ? libraryPath("hair", pose.faceGroup) : ""
    };
  }

  function prepareStorySet(set, paths) {
    ["face", "hair"].forEach(function (layer) {
      if (paths[layer]) return;
      var node = set.querySelector('[data-story-layer="' + layer + '"]');
      node.hidden = true;
      node.removeAttribute("src");
    });
    return Promise.all([
      preloadPresentationAsset(paths.body),
      preloadPresentationAsset(paths.face),
      preloadPresentationAsset(paths.hair)
    ]).then(function (loaded) {
      if (!loaded[0]) return false;
      ["body", "face", "hair"].forEach(function (layer, index) {
        var node = set.querySelector('[data-story-layer="' + layer + '"]');
        node.hidden = !loaded[index];
        if (loaded[index] && node.getAttribute("src") !== loaded[index]) node.src = loaded[index];
        if (!loaded[index]) node.removeAttribute("src");
      });
      return true;
    });
  }

  function clearStoryBlinkOverlay() {
    if (elements.storyBlinkOverlay) elements.storyBlinkOverlay.classList.remove("is-visible");
  }

  function displayStoryBlinkOverlay(expression, blinkFrame) {
    if (!elements.storyBlinkOverlay) return;
    if (!(poseItem(state.currentPose) || {}).faceGroup) return;
    var blinkToken = state.blinkToken;
    prepareStorySet(elements.storyBlinkOverlay, presentationPaths(expression, blinkFrame)).then(function (ready) {
      if (!ready || blinkToken !== state.blinkToken) return;
      elements.storyBlinkOverlay.classList.add("is-visible");
    });
  }

  function displayStorySprite(expression) {
    if (!elements.storySpriteSets.length) return Promise.resolve(false);
    clearStoryBlinkOverlay();
    var nextIndex = state.storySpriteIndex === 0 ? 1 : 0;
    var next = elements.storySpriteSets[nextIndex];
    var token = ++state.spriteToken;
    state.storySpriteReady = prepareStorySet(next, presentationPaths(expression, "")).then(function (ready) {
      if (!ready || token !== state.spriteToken) return false;
      return new Promise(function (resolve) {
        window.requestAnimationFrame(function () {
          if (token !== state.spriteToken) {
            resolve(false);
            return;
          }
          next.classList.add("is-incoming");
          next.classList.remove("is-active");
          void next.offsetWidth;
          window.requestAnimationFrame(function () {
            if (token !== state.spriteToken) {
              resolve(false);
              return;
            }
            next.classList.add("is-active");
            state.storySpriteIndex = nextIndex;
            window.setTimeout(function () {
              if (token !== state.spriteToken) {
                resolve(false);
                return;
              }
              elements.storySpriteSets.forEach(function (set, index) {
                set.classList.remove("is-incoming");
                if (index !== state.storySpriteIndex) set.classList.remove("is-active");
              });
              resolve(true);
            }, 128);
          });
        });
      });
    });
    return state.storySpriteReady;
  }

  function displayExpressionFrame(expression, blinkFrame) {
    var path = expressionPath(expression, blinkFrame);
    if (elements.heroSprite) elements.heroSprite.src = path;
    if (elements.assistantSprite && !state.dockCatActive) elements.assistantSprite.src = path;
    if (blinkFrame) {
      displayStoryBlinkOverlay(expression, blinkFrame);
    } else {
      displayStorySprite(expression);
    }
  }

  function cancelBlinkFrames() {
    state.blinkToken += 1;
    window.clearTimeout(state.blinkTimer);
    state.blinkTimer = 0;
    state.blinkFrameTimers.forEach(window.clearTimeout);
    state.blinkFrameTimers = [];
    clearStoryBlinkOverlay();
  }

  function setDockCat(active) {
    window.clearTimeout(state.dockCatTimer);
    state.dockCatTimer = 0;
    state.dockCatActive = active;
    if (elements.assistantSprite) {
      elements.assistantSprite.src = expressionPath(active ? "cat-mouth" : state.currentExpression, "");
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
    if (!state.blinkReady || state.blinkTimer || !expressionCanBlink(state.currentExpression) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var testing = new URLSearchParams(window.location.search).has("blink-test");
    state.blinkTimer = window.setTimeout(runBlink, testing ? 700 : 7000 + Math.random() * 5000);
  }

  function runBlink() {
    state.blinkTimer = 0;
    if (!expressionCanBlink(state.currentExpression)) {
      clearStoryBlinkOverlay();
      return;
    }
    var token = ++state.blinkToken;
    var expression = state.currentExpression;
    var half = state.preloaded[expression + ":half"];
    var closed = state.preloaded[expression + ":closed"];
    if (!half || !closed || !half.image.complete || !half.image.naturalWidth || !closed.image.complete || !closed.image.naturalWidth) {
      scheduleNextBlink();
      return;
    }
    var testing = new URLSearchParams(window.location.search).has("blink-test");
    var frames = testing
      ? [{ at: 0, name: "half" }, { at: 140, name: "closed" }, { at: 360, name: "half" }, { at: 500, name: "" }]
      : [{ at: 0, name: "half" }, { at: 55, name: "closed" }, { at: 120, name: "half" }, { at: 180, name: "" }];

    state.blinkFrameTimers = frames.map(function (frame) {
      return window.setTimeout(function () {
        if (token !== state.blinkToken || expression !== state.currentExpression) return;
        displayExpressionFrame(expression, frame.name);
        if (!frame.name) {
          state.blinkFrameTimers = [];
          scheduleNextBlink();
        }
      }, frame.at);
    });
  }

  function setExpression(expression, motion, pose, outfit, positionX, positionY) {
    if (!expression) return;
    cancelBlinkFrames();
    state.currentExpression = expression;
    state.currentPose = pose || state.currentPose || data.character.defaultPose || "wave";
    state.currentOutfit = outfit || state.currentOutfit || data.character.defaultOutfit || "casual";
    var selectedPose = poseItem(state.currentPose);
    if (selectedPose && (selectedPose.unavailableOutfits || []).indexOf(state.currentOutfit) >= 0) {
      state.currentOutfit = data.character.defaultOutfit || "casual";
    }
    state.currentPositionX = positionX == null ? state.currentPositionX : Number(positionX);
    state.currentPositionY = positionY == null ? state.currentPositionY : Number(positionY);
    if (elements.storyCharacter) {
      elements.storyCharacter.style.setProperty("--story-character-x", state.currentPositionX + "vw");
      elements.storyCharacter.style.setProperty("--story-character-y", -state.currentPositionY + "vh");
    }
    preloadExpression(expression);
    restartStoryMotion(motion);
    var storyReady = displayExpressionFrame(expression, "");
    if (expressionCanBlink(expression)) scheduleNextBlink();
    return storyReady;
  }

  function clearPlayback() {
    window.cancelAnimationFrame(state.frame);
    window.clearTimeout(state.autoTimer);
    window.clearInterval(state.typingTimer);
    if (elements.audio) {
      elements.audio.pause();
      elements.audio.removeAttribute("src");
      elements.audio.load();
    }
    state.activeLine = null;
    state.activeCue = -1;
    state.frame = 0;
    if (elements.storyProgress) elements.storyProgress.style.width = "0%";
  }

  function typeSubtitle(target, text) {
    window.clearInterval(state.typingTimer);
    if (!target) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || text.length < 42) {
      target.textContent = text;
      return;
    }
    var cursor = 0;
    target.textContent = "";
    state.typingTimer = window.setInterval(function () {
      cursor += 3;
      target.textContent = text.slice(0, cursor);
      if (cursor >= text.length) window.clearInterval(state.typingTimer);
    }, 20);
  }

  function setDialogue(surface, line) {
    var japanese = surface === "story" ? elements.storyJapanese : elements.assistantJapanese;
    var subtitle = surface === "story" ? elements.storySubtitle : elements.assistantSubtitle;
    japanese.textContent = line.ja;
    typeSubtitle(subtitle, line.en);
    if (surface === "story" && elements.storyDialogue) {
      var opacity = Math.max(0.2, Math.min(1, Number(line.dialogueOpacity == null ? 0.9 : line.dialogueOpacity)));
      elements.storyDialogue.style.setProperty("--story-dialogue-opacity", opacity);
    }
  }

  function updateTimeline(seconds, duration) {
    if (!state.activeLine) return;
    var cues = state.activeLine.cues || [];
    for (var index = state.activeCue + 1; index < cues.length; index += 1) {
      if (seconds < cues[index].at) break;
      state.activeCue = index;
      setExpression(cues[index].expression, cues[index].motion, cues[index].pose, cues[index].outfit, cues[index].positionX, cues[index].positionY);
    }
    if (state.activeSurface === "story" && elements.storyProgress) {
      var safeDuration = Math.max(duration || state.estimatedDuration, 0.1);
      elements.storyProgress.style.width = Math.min(100, (seconds / safeDuration) * 100) + "%";
    }
  }

  function finishLine() {
    if (!state.activeLine) return;
    var line = state.activeLine;
    var surface = state.activeSurface;
    var cues = line.cues || [];
    if (cues.length && state.activeCue < cues.length - 1) {
      var finalCue = cues[cues.length - 1];
      setExpression(finalCue.expression, "still", finalCue.pose, finalCue.outfit, finalCue.positionX, finalCue.positionY);
    }
    if (surface === "story" && elements.storyProgress) elements.storyProgress.style.width = "100%";
    state.activeLine = null;
    window.cancelAnimationFrame(state.frame);
    state.frame = 0;
    if (state.auto && state.storyOpen && surface === "story") {
      state.autoTimer = window.setTimeout(advanceStory, 1200);
    }
  }

  function runFallbackTimeline() {
    state.startedAt = performance.now();
    function tick(now) {
      if (!state.activeLine) return;
      var seconds = (now - state.startedAt) / 1000;
      updateTimeline(seconds, state.estimatedDuration);
      if (seconds >= state.estimatedDuration) {
        finishLine();
        return;
      }
      state.frame = window.requestAnimationFrame(tick);
    }
    state.frame = window.requestAnimationFrame(tick);
  }

  function playLine(line, surface) {
    clearPlayback();
    state.activeLine = line;
    state.activeSurface = surface;
    state.activeCue = -1;
    state.currentPose = data.character.defaultPose || "wave";
    state.currentOutfit = data.character.defaultOutfit || "casual";
    state.currentPositionX = 0;
    state.currentPositionY = 0;
    setDialogue(surface, line);
    var cues = line.cues || [];
    var lastCueTime = cues.length ? cues[cues.length - 1].at : 0;
    state.estimatedDuration = Math.max(lastCueTime + 1.7, line.ja.length * 0.085, 3.8);
    updateTimeline(0, state.estimatedDuration);

    if (!state.muted && data.audioReady && line.audio && elements.audio) {
      var voiceVersion = data.character.assetVersion ? "?v=" + encodeURIComponent(data.character.assetVersion) : "";
      elements.audio.src = assetUrl("/assets/galgame/audio/" + line.audio) + voiceVersion;
      var promise = elements.audio.play();
      if (promise && typeof promise.catch === "function") promise.catch(runFallbackTimeline);
      return;
    }
    runFallbackTimeline();
  }

  function renderAssistantQuestions() {
    elements.assistantQuestions.innerHTML = "";
    data.topics.forEach(function (topic, topicIndex) {
      var label = document.createElement("p");
      label.className = "sora-assistant-group";
      label.textContent = topic.number + " · " + topic.label;
      elements.assistantQuestions.appendChild(label);
      topic.questions.forEach(function (question, questionIndex) {
        var button = document.createElement("button");
        button.type = "button";
        button.className = "sora-assistant-question";
        button.textContent = question.prompt;
        button.addEventListener("click", function () {
          elements.assistantQuestions.querySelectorAll(".is-active").forEach(function (active) {
            active.classList.remove("is-active");
          });
          button.classList.add("is-active");
          state.topicIndex = topicIndex;
          state.questionIndex = questionIndex;
          playLine(question.answer, "assistant");
        });
        elements.assistantQuestions.appendChild(button);
      });
    });
  }

  function setAssistant(open) {
    state.assistantOpen = open;
    elements.assistant.classList.toggle("is-open", open);
    elements.assistant.setAttribute("aria-hidden", String(!open));
    elements.assistantToggle.setAttribute("aria-expanded", String(open));
    elements.assistantToggle.setAttribute("aria-label", open ? "Close Sora assistant" : "Open Sora assistant");
    if (open) {
      playLine(data.assistantGreeting || data.intro, "assistant");
      window.setTimeout(function () { elements.assistantClose.focus(); }, 190);
    } else if (state.activeSurface === "assistant") {
      clearPlayback();
      setExpression("neutral", "breathe");
    }
  }

  function renderStoryQuestions(topic) {
    elements.storyQuestions.innerHTML = "";
    topic.questions.forEach(function (question, index) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "sora-story-question";
      button.textContent = question.prompt;
      button.dataset.questionIndex = String(index);
      button.addEventListener("click", function () { chooseStoryQuestion(index); });
      elements.storyQuestions.appendChild(button);
    });
  }

  function chooseStoryQuestion(index) {
    var question = data.topics[state.topicIndex].questions[index];
    if (!question) return;
    state.questionIndex = index;
    elements.storyQuestions.querySelectorAll(".sora-story-question").forEach(function (button) {
      button.classList.toggle("is-active", Number(button.dataset.questionIndex) === index);
    });
    playLine(question.answer, "story");
  }

  function setStoryTopic(topicId, preserveCharacter) {
    var nextIndex = data.topics.findIndex(function (topic) { return topic.id === topicId; });
    if (nextIndex < 0) nextIndex = 0;
    clearPlayback();
    state.topicIndex = nextIndex;
    state.questionIndex = -1;
    var topic = data.topics[nextIndex];
    elements.storyChapterNumber.textContent = topic.number;
    elements.storyChapterTitle.textContent = topic.label;
    elements.storyJapanese.textContent = "気になる質問を選んでね。どこからでも大丈夫！";
    elements.storySubtitle.textContent = "Choose anything you are curious about.";
    elements.storyTopics.forEach(function (button) {
      button.classList.toggle("is-active", button.dataset.storyTopic === topic.id);
    });
    renderStoryQuestions(topic);
    if (!preserveCharacter) setExpression("neutral", "still");
  }

  function openStory() {
    if (state.assistantOpen) setAssistant(false);
    if (elements.storyCharacter) elements.storyCharacter.classList.add("is-preparing");
    state.storyOpen = true;
    if (pageSnowEngine) pageSnowEngine.stop();
    if (storySnowEngine) {
      storySnowEngine.resize();
      storySnowEngine.start();
    }
    document.body.classList.add("sora-story-open");
    elements.story.setAttribute("aria-hidden", "false");
    setStoryTopic(data.topics[0].id, true);
    playLine(data.intro, "story");
    Promise.resolve(state.storySpriteReady).then(function () {
      if (state.storyOpen && elements.storyCharacter) elements.storyCharacter.classList.remove("is-preparing");
    });
    window.setTimeout(function () { elements.storyClose.focus(); }, 280);
  }

  function closeStory() {
    state.storyOpen = false;
    if (storySnowEngine) storySnowEngine.stop();
    if (pageSnowEngine) pageSnowEngine.start();
    state.auto = false;
    elements.storyAuto.setAttribute("aria-pressed", "false");
    clearPlayback();
    document.body.classList.remove("sora-story-open");
    elements.story.setAttribute("aria-hidden", "true");
    if (elements.storyCharacter) elements.storyCharacter.classList.remove("is-preparing");
    setExpression("neutral", "breathe");
    if (elements.storyOpen.length) elements.storyOpen[0].focus();
  }

  function advanceStory() {
    if (state.activeLine) {
      if (elements.audio) elements.audio.pause();
      finishLine();
      return;
    }
    var topic = data.topics[state.topicIndex];
    var nextQuestion = state.questionIndex + 1;
    if (nextQuestion < topic.questions.length) {
      chooseStoryQuestion(nextQuestion);
      return;
    }
    var nextTopicIndex = (state.topicIndex + 1) % data.topics.length;
    setStoryTopic(data.topics[nextTopicIndex].id);
    chooseStoryQuestion(0);
  }

  function updateMuteButton() {
    if (!data.audioReady) {
      elements.storyMute.textContent = "Voice pending";
      elements.storyMute.disabled = true;
      elements.storyMute.setAttribute("aria-pressed", "true");
      return;
    }
    elements.storyMute.disabled = false;
    elements.storyMute.textContent = state.muted ? "Voice off" : "Voice on";
    elements.storyMute.setAttribute("aria-pressed", String(state.muted));
  }

  if (elements.audio) {
    elements.audio.addEventListener("timeupdate", function () {
      if (state.activeLine) updateTimeline(elements.audio.currentTime, elements.audio.duration || state.estimatedDuration);
    });
    elements.audio.addEventListener("ended", finishLine);
    elements.audio.addEventListener("error", function () {
      if (state.activeLine && !state.frame) runFallbackTimeline();
    });
  }

  elements.soraNyan.addEventListener("pointerenter", function () { setDockCat(true); });
  elements.soraNyan.addEventListener("pointerleave", function () {
    if (!state.dockCatTimer) setDockCat(false);
  });
  elements.soraNyan.addEventListener("pointerdown", function () { setDockCat(true); });
  elements.soraNyan.addEventListener("click", playNyan);
  elements.assistantToggle.addEventListener("click", function () { setAssistant(!state.assistantOpen); });
  elements.assistantOpen.forEach(function (button) {
    button.addEventListener("click", function () { setAssistant(true); });
  });
  elements.assistantClose.addEventListener("click", function () { setAssistant(false); });
  elements.storyOpen.forEach(function (button) { button.addEventListener("click", openStory); });
  elements.storyClose.addEventListener("click", closeStory);
  elements.storyTopics.forEach(function (button) {
    button.addEventListener("click", function () { setStoryTopic(button.dataset.storyTopic); });
  });
  elements.storyAdvance.addEventListener("click", advanceStory);
  elements.storySkip.addEventListener("click", advanceStory);
  elements.storyBack.addEventListener("click", function () {
    var previous = (state.topicIndex - 1 + data.topics.length) % data.topics.length;
    setStoryTopic(data.topics[previous].id);
  });
  elements.storyAuto.addEventListener("click", function () {
    state.auto = !state.auto;
    elements.storyAuto.setAttribute("aria-pressed", String(state.auto));
    if (state.auto && !state.activeLine) advanceStory();
  });
  elements.storyMute.addEventListener("click", function () {
    state.muted = !state.muted;
    if (elements.audio) elements.audio.muted = state.muted;
    updateMuteButton();
  });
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
    if (event.key === "Escape") {
      if (state.storyOpen) closeStory();
      else if (state.assistantOpen) setAssistant(false);
      return;
    }
    if (!state.storyOpen || /^(INPUT|TEXTAREA|BUTTON|A)$/.test(event.target.tagName)) return;
    if (event.key === " " || event.key === "Enter" || event.key === "ArrowRight") {
      event.preventDefault();
      advanceStory();
    } else if (event.key === "ArrowLeft") {
      elements.storyBack.click();
    }
  });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      if (pageSnowEngine) pageSnowEngine.stop();
      if (storySnowEngine) storySnowEngine.stop();
      return;
    }
    if (state.storyOpen) {
      if (storySnowEngine) storySnowEngine.start();
    } else if (pageSnowEngine) {
      pageSnowEngine.start();
    }
  });

  renderAssistantQuestions();
  setDialogue("assistant", data.assistantGreeting || data.intro);
  setStoryTopic(data.topics[0].id);
  preloadExpressions().then(scheduleNextBlink);
  if (elements.hero && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      document.body.classList.toggle("hero-past", !entries[0].isIntersecting);
    }, { threshold: 0.14 }).observe(elements.hero);
  }
  pageSnowEngine = createSnowEngine(elements.pageSnow, {
    minCount: 36,
    maxCount: 90,
    areaPerParticle: 18000,
    minRadius: 0.65,
    maxRadius: 2.1,
    minSpeed: 0.28,
    maxSpeed: 0.82,
    wind: 0.18,
    sway: 0.1,
    minAlpha: 0.24,
    maxAlpha: 0.68
  });
  storySnowEngine = createSnowEngine(elements.storySnow, {
    minCount: 68,
    maxCount: 180,
    areaPerParticle: 9000,
    minRadius: 0.8,
    maxRadius: 3.5,
    minSpeed: 0.48,
    maxSpeed: 1.5,
    wind: 0.3,
    sway: 0.16,
    minAlpha: 0.36,
    maxAlpha: 0.9
  });
  if (pageSnowEngine) pageSnowEngine.start();
  updateMuteButton();
}());
