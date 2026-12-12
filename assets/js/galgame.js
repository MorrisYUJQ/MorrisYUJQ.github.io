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
    subtitleBreak: null,
    estimatedDuration: 1,
    playbackToken: 0,
    cueTimer: 0,
    autoTimer: 0,
    typingTimer: 0,
    storySpriteIndex: 0,
    storySpriteKey: "",
    storyBlendTimer: 0,
    spriteToken: 0,
    blinkToken: 0,
    blinkTimer: 0,
    blinkFrameTimers: [],
    imageLoads: new Map(),
    pageBlinkEnabled: false,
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

  function assetUrl(path) {
    var base = document.querySelector('meta[name="baseurl"]');
    return (base ? base.getAttribute("content") || "" : "") + path;
  }

  function expressionPath(expression, blinkFrame) {
    if (expression === "neutral" && data.character.neutralExpression) expression = data.character.neutralExpression;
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

  function restartStoryMotion(motion) {
    if (!elements.storyCharacter) return;
    elements.storyCharacter.removeAttribute("data-motion");
    void elements.storyCharacter.offsetWidth;
    elements.storyCharacter.dataset.motion = motion || "still";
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

  function presentationPaths(expression, blinkFrame) {
    var pose = poseItem(state.currentPose);
    var suffix = blinkFrame ? "-blink-" + blinkFrame : "";
    return {
      body: libraryPath("bodies", state.currentPose + "-" + state.currentOutfit),
      face: pose && pose.faceGroup ? libraryPath("faces/" + pose.faceGroup, expression + suffix) : "",
      hair: pose && pose.faceGroup ? libraryPath("hair", pose.faceGroup) : ""
    };
  }

  function writeStoryLayers(set, paths) {
    ["body", "face", "hair"].forEach(function (layer) {
      var node = set.querySelector('[data-story-layer="' + layer + '"]');
      var path = paths[layer];
      node.hidden = !path;
      if (!path) node.removeAttribute("src");
      else if (node.getAttribute("src") !== path) node.src = path;
    });
  }

  function clearStoryBlinkOverlay() {
    if (elements.storyBlinkOverlay) elements.storyBlinkOverlay.classList.remove("is-visible");
  }

  function displayStorySprite(expression, motion) {
    if (!elements.storySpriteSets.length) return;
    var paths = presentationPaths(expression, "");
    var key = [paths.body, paths.face, paths.hair].join("|");
    var token = ++state.spriteToken;
    if (key === state.storySpriteKey) {
      elements.storyCharacter.classList.remove("is-preparing");
      restartStoryMotion(motion);
      scheduleNextBlink();
      return;
    }
    var current = elements.storySpriteSets[state.storySpriteIndex];
    var nextIndex = state.storySpriteIndex === 0 ? 1 : 0;
    var next = elements.storySpriteSets[nextIndex];
    var currentLayers = Array.from(current.querySelectorAll("img"));
    var needed = [paths.body, paths.face, paths.hair].filter(function (path) {
      if (!path) return false;
      return !currentLayers.some(function (image) {
        return image.getAttribute("src") === path && image.complete && image.naturalWidth;
      });
    });
    Promise.all(needed.map(function (path) { return decodeImage(path, "auto"); })).then(function (images) {
      if (!state.storyOpen || token !== state.spriteToken) return;
      if (images.some(function (image) { return !image; })) {
        elements.storyCharacter.classList.remove("is-preparing");
        return;
      }
      window.clearTimeout(state.storyBlendTimer);
      current.classList.remove("is-incoming");
      next.classList.remove("is-incoming", "is-active");
      writeStoryLayers(next, paths);
      if (state.storySpriteKey) {
        next.classList.add("is-incoming");
        void next.offsetWidth;
      }
      next.classList.add("is-active");
      state.storySpriteIndex = nextIndex;
      state.storySpriteKey = key;
      elements.storyCharacter.classList.remove("is-preparing");
      restartStoryMotion(motion);
      scheduleNextBlink();
      state.storyBlendTimer = window.setTimeout(function () {
        current.classList.remove("is-active");
        next.classList.remove("is-incoming");
        writeStoryLayers(current, {});
      }, 128);
    });
  }

  function updatePageSprite(expression, blinkFrame) {
    var heroPast = document.body.classList.contains("hero-past");
    var image = heroPast ? elements.assistantSprite : elements.heroSprite;
    if (!image || (heroPast && state.dockCatActive)) return;
    var path = expressionPath(expression, blinkFrame);
    if (image.getAttribute("src") !== path) image.src = path;
  }

  function cancelBlinkFrames() {
    state.blinkToken += 1;
    window.clearTimeout(state.blinkTimer);
    state.blinkTimer = 0;
    state.blinkFrameTimers.forEach(window.clearTimeout);
    state.blinkFrameTimers = [];
    clearStoryBlinkOverlay();
    if (elements.storyBlinkOverlay) writeStoryLayers(elements.storyBlinkOverlay, {});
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
    if (document.hidden || state.blinkTimer || !expressionCanBlink(state.currentExpression) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (state.storyOpen ? !presentationPaths(state.currentExpression, "").face : !state.pageBlinkEnabled) return;
    var testing = new URLSearchParams(window.location.search).has("blink-test");
    state.blinkTimer = window.setTimeout(runBlink, testing ? 700 : 7000 + Math.random() * 5000);
  }

  function runBlink() {
    state.blinkTimer = 0;
    if (document.hidden || !expressionCanBlink(state.currentExpression)) return;
    var token = ++state.blinkToken;
    var expression = state.currentExpression;
    var story = state.storyOpen;
    var storyPaths = story ? presentationPaths(expression, "") : null;
    if (story) {
      var activeSet = elements.storySpriteSets[state.storySpriteIndex];
      var activeFace = activeSet.querySelector('[data-story-layer="face"]');
      if (!storyPaths.face || activeFace.getAttribute("src") !== storyPaths.face) return;
    }
    var paths = ["half", "closed"].map(function (frame) {
      return story ? presentationPaths(expression, frame).face : expressionPath(expression, frame);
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
          if (story && frame.name) {
            writeStoryLayers(elements.storyBlinkOverlay, {
              body: storyPaths.body,
              hair: storyPaths.hair,
              face: images[frame.name === "half" ? 0 : 1].getAttribute("src")
            });
            elements.storyBlinkOverlay.classList.add("is-visible");
          } else if (story) {
            clearStoryBlinkOverlay();
            writeStoryLayers(elements.storyBlinkOverlay, {});
          } else {
            updatePageSprite(expression, frame.name);
          }
          if (!frame.name) {
            state.blinkFrameTimers = [];
            scheduleNextBlink();
          }
        }, frame.at);
      });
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
    if (state.storyOpen && elements.storyCharacter) {
      elements.storyCharacter.style.setProperty("--story-character-x", state.currentPositionX + "vw");
      elements.storyCharacter.style.setProperty("--story-character-y", -state.currentPositionY + "vh");
    }
    if (state.storyOpen) {
      displayStorySprite(expression, motion);
    } else {
      updatePageSprite(expression, "");
      scheduleNextBlink();
    }
  }

  function clearPlayback() {
    state.playbackToken += 1;
    window.clearTimeout(state.cueTimer);
    state.cueTimer = 0;
    window.clearTimeout(state.autoTimer);
    window.clearInterval(state.typingTimer);
    if (elements.audio && elements.audio.hasAttribute("src")) {
      elements.audio.pause();
      elements.audio.removeAttribute("src");
      elements.audio.load();
    }
    state.activeLine = null;
    state.activeCue = -1;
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
    state.subtitleBreak = surface === "story" && window.matchMedia("(max-width: 480px)").matches
      ? line.subtitleBreak : null;
    var split = state.subtitleBreak;
    japanese.textContent = split ? line.ja.slice(0, split.ja).trim() : line.ja;
    typeSubtitle(subtitle, split ? line.en.slice(0, split.en).trim() : line.en);
    if (surface === "story" && elements.storyDialogue) {
      elements.storyDialogue.scrollTop = 0;
      var opacity = Math.max(0.2, Math.min(1, Number(line.dialogueOpacity == null ? 0.9 : line.dialogueOpacity)));
      elements.storyDialogue.style.setProperty("--story-dialogue-opacity", opacity);
    }
  }

  function showSecondSubtitle() {
    var split = state.subtitleBreak;
    if (!split) return;
    state.subtitleBreak = null;
    window.clearInterval(state.typingTimer);
    elements.storyJapanese.textContent = state.activeLine.ja.slice(split.ja);
    elements.storySubtitle.textContent = state.activeLine.en.slice(split.en);
    elements.storyDialogue.scrollTop = 0;
  }

  function updateTimeline(seconds) {
    if (!state.activeLine) return;
    if (state.subtitleBreak && seconds >= state.subtitleBreak.at) showSecondSubtitle();
    var cues = state.activeLine.cues || [];
    for (var index = state.activeCue + 1; index < cues.length; index += 1) {
      if (seconds < cues[index].at) break;
      state.activeCue = index;
      setExpression(cues[index].expression, cues[index].motion, cues[index].pose, cues[index].outfit, cues[index].positionX, cues[index].positionY);
    }
  }

  function finishLine() {
    if (!state.activeLine) return;
    showSecondSubtitle();
    var line = state.activeLine;
    var surface = state.activeSurface;
    var cues = line.cues || [];
    if (cues.length && state.activeCue < cues.length - 1) {
      var finalCue = cues[cues.length - 1];
      setExpression(finalCue.expression, "still", finalCue.pose, finalCue.outfit, finalCue.positionX, finalCue.positionY);
    }
    state.activeLine = null;
    window.clearTimeout(state.cueTimer);
    state.cueTimer = 0;
    if (state.auto && state.storyOpen && surface === "story") {
      state.autoTimer = window.setTimeout(advanceStory, 1200);
    }
  }

  // Muted/failed audio only needs a wake-up for a cue, subtitle change or line end.
  function runFallbackTimeline(token) {
    if (token !== state.playbackToken || !state.activeLine || state.cueTimer) return;
    var start = performance.now() - (elements.audio ? elements.audio.currentTime * 1000 : 0);
    function tick() {
      if (token !== state.playbackToken || !state.activeLine) return;
      var seconds = (performance.now() - start) / 1000;
      updateTimeline(seconds);
      if (seconds >= state.estimatedDuration) {
        finishLine();
        return;
      }
      var next = (state.activeLine.cues || [])[state.activeCue + 1];
      var until = next ? next.at : state.estimatedDuration;
      if (state.subtitleBreak) until = Math.min(until, state.subtitleBreak.at);
      state.cueTimer = window.setTimeout(tick, Math.max(1, Math.ceil((until - seconds) * 1000)));
    }
    tick();
  }

  function playLine(line, surface) {
    clearPlayback();
    var token = state.playbackToken;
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
    state.estimatedDuration = line.duration > lastCueTime
      ? line.duration
      : Math.max(lastCueTime + 1.7, line.ja.length * 0.085, 3.8);
    updateTimeline(0);

    if (!state.muted && data.audioReady && line.audio && elements.audio) {
      var voiceVersion = data.character.assetVersion ? "?v=" + encodeURIComponent(data.character.assetVersion) : "";
      elements.audio.src = assetUrl("/assets/galgame/audio/" + line.audio) + voiceVersion;
      var promise = elements.audio.play();
      if (promise && typeof promise.catch === "function") promise.catch(function () { runFallbackTimeline(token); });
      return;
    }
    runFallbackTimeline(token);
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
      if (!elements.assistantQuestions.childElementCount) renderAssistantQuestions();
      playLine(data.assistantGreeting || data.intro, "assistant");
      window.setTimeout(function () { if (state.assistantOpen) elements.assistantClose.focus(); }, 190);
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
    // The public site contains only the configured faces for each angle.
    // Return to the intro outfit instead of asking for a missing profile face.
    if (!preserveCharacter) {
      var intro = data.intro.cues[0];
      setExpression(intro.expression, "still", intro.pose, intro.outfit, intro.positionX, intro.positionY);
    }
  }

  function openStory() {
    if (state.storyOpen) return;
    if (state.assistantOpen) setAssistant(false);
    if (elements.storyCharacter) elements.storyCharacter.classList.add("is-preparing");
    state.storyOpen = true;
    if (pageSnowEngine) pageSnowEngine.stop();
    document.body.classList.add("sora-story-open");
    elements.story.classList.add("has-scene");
    elements.story.setAttribute("aria-hidden", "false");
    if (storySnowEngine) storySnowEngine.start();
    setStoryTopic(data.topics[0].id, true);
    playLine(data.intro, "story");
    window.setTimeout(function () { if (state.storyOpen) elements.storyClose.focus(); }, 280);
  }

  function closeStory() {
    state.storyOpen = false;
    var closingToken = ++state.spriteToken;
    if (storySnowEngine) storySnowEngine.stop();
    if (pageSnowEngine) pageSnowEngine.start();
    state.auto = false;
    elements.storyAuto.setAttribute("aria-pressed", "false");
    clearPlayback();
    document.body.classList.remove("sora-story-open");
    elements.story.setAttribute("aria-hidden", "true");
    if (elements.storyCharacter) elements.storyCharacter.classList.remove("is-preparing");
    setExpression("neutral", "breathe");
    window.setTimeout(function () {
      if (state.storyOpen || closingToken !== state.spriteToken) return;
      window.clearTimeout(state.storyBlendTimer);
      state.storySpriteKey = "";
      elements.story.classList.remove("has-scene");
      elements.storySpriteSets.forEach(function (set) {
        set.classList.remove("is-active", "is-incoming");
        writeStoryLayers(set, {});
      });
    }, 280);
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
    setStoryTopic(data.topics[nextTopicIndex].id, true);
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
      if (state.activeLine && !state.cueTimer) updateTimeline(elements.audio.currentTime);
    });
    elements.audio.addEventListener("ended", finishLine);
    elements.audio.addEventListener("error", function () {
      if (elements.audio.error) runFallbackTimeline(state.playbackToken);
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
      cancelBlinkFrames();
      return;
    }
    if (state.storyOpen) {
      if (storySnowEngine) storySnowEngine.start();
    } else if (pageSnowEngine) {
      pageSnowEngine.start();
    }
    if (!state.storyOpen) updatePageSprite(state.currentExpression, "");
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
      if (!state.storyOpen) {
        cancelBlinkFrames();
        updatePageSprite(state.currentExpression, "");
        scheduleNextBlink();
      }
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
