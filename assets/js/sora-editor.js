(function () {
  "use strict";

  var dataNode = document.getElementById("sora-editor-data");
  if (!dataNode) return;

  var original = JSON.parse(dataNode.textContent);
  var working = clone(original);
  var history = [];
  var future = [];
  var selectedLineId = "intro";
  var selectedCueIndex = 0;
  var duration = 10;
  var fileHandle = null;
  var previewSignature = "";

  var el = {
    status: document.querySelector("[data-status]"),
    lineList: document.querySelector("[data-line-list]"),
    search: document.querySelector("[data-search]"),
    lineTopic: document.querySelector("[data-line-topic]"),
    lineTitle: document.querySelector("[data-line-title]"),
    previewSora: document.querySelector("[data-preview-sora]"),
    previewJa: document.querySelector("[data-preview-ja]"),
    previewEn: document.querySelector("[data-preview-en]"),
    stage: document.querySelector("[data-stage]"),
    background: document.querySelector("[data-background]"),
    audio: document.querySelector("[data-audio]"),
    timeline: document.querySelector("[data-timeline]"),
    timelineFill: document.querySelector("[data-timeline-fill]"),
    markers: document.querySelector("[data-markers]"),
    playhead: document.querySelector("[data-playhead]"),
    currentTime: document.querySelector("[data-current-time]"),
    duration: document.querySelector("[data-duration]"),
    cueTime: document.querySelector("[data-cue-time]"),
    motion: document.querySelector("[data-motion]"),
    expressionGrid: document.querySelector("[data-expression-grid]"),
    addCue: document.querySelector("[data-add-cue]"),
    deleteCue: document.querySelector("[data-delete-cue]"),
    importInput: document.querySelector("[data-import]"),
    download: document.querySelector("[data-download]"),
    save: document.querySelector("[data-save]"),
    reset: document.querySelector("[data-reset]"),
    undo: document.querySelector("[data-undo]"),
    redo: document.querySelector("[data-redo]")
  };

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function expressionItems() {
    return (working.character.expressions || []).map(function (item) {
      return typeof item === "string" ? { id: item, label: item, labelJa: "" } : item;
    });
  }

  function flattenLines() {
    var lines = [
      { id: "assistant-greeting", topic: "Assistant", title: "Assistant greeting", line: working.assistantGreeting },
      { id: "intro", topic: "Story", title: "Story opening", line: working.intro }
    ];
    (working.topics || []).forEach(function (topic) {
      (topic.questions || []).forEach(function (question, index) {
        lines.push({
          id: (question.answer.audio || topic.id + "-" + index).replace(/\.mp3$/i, ""),
          topic: topic.number + " · " + topic.label,
          title: question.prompt,
          line: question.answer
        });
      });
    });
    return lines;
  }

  function selectedEntry() {
    return flattenLines().find(function (entry) { return entry.id === selectedLineId; }) || flattenLines()[0];
  }

  function selectedCue() {
    var cues = selectedEntry().line.cues || [];
    return cues[Math.min(selectedCueIndex, Math.max(0, cues.length - 1))];
  }

  function asset(path) {
    return path + "?v=" + encodeURIComponent(working.character.assetVersion || "editor");
  }

  function expressionPath(expression) {
    return asset((working.character.expressionBase || "/assets/galgame/character/sprites/") + expression + ".png");
  }

  function pushHistory() {
    history.push(JSON.stringify(working));
    if (history.length > 80) history.shift();
    future = [];
    updateHistoryButtons();
  }

  function markDirty(message) {
    el.status.textContent = message || "有未保存修改";
    el.status.classList.add("is-dirty");
    try { localStorage.setItem("sora-editor-draft", JSON.stringify(working)); } catch (error) {}
  }

  function updateHistoryButtons() {
    el.undo.disabled = history.length === 0;
    el.redo.disabled = future.length === 0;
  }

  function commitChange(callback, message) {
    pushHistory();
    callback();
    normalizeCues(selectedEntry().line);
    renderAll(false);
    markDirty(message);
  }

  function normalizeCues(line) {
    line.cues = (line.cues || []).map(function (cue) {
      return {
        at: Math.max(0, Math.round(Number(cue.at || 0) * 100) / 100),
        expression: cue.expression || "neutral",
        motion: cue.motion || "still"
      };
    }).sort(function (a, b) { return a.at - b.at; });
    if (!line.cues.length) line.cues.push({ at: 0, expression: "neutral", motion: "still" });
    selectedCueIndex = Math.min(selectedCueIndex, line.cues.length - 1);
  }

  function renderLineList() {
    var query = (el.search.value || "").trim().toLowerCase();
    var groups = {};
    flattenLines().forEach(function (entry) {
      var haystack = [entry.topic, entry.title, entry.line.ja, entry.line.en].join(" ").toLowerCase();
      if (query && haystack.indexOf(query) === -1) return;
      (groups[entry.topic] = groups[entry.topic] || []).push(entry);
    });
    el.lineList.innerHTML = "";
    Object.keys(groups).forEach(function (topic) {
      var section = document.createElement("section");
      section.className = "line-group";
      var heading = document.createElement("h2");
      heading.textContent = topic;
      var list = document.createElement("div");
      list.className = "line-group-list";
      groups[topic].forEach(function (entry) {
        var button = document.createElement("button");
        button.type = "button";
        button.className = "line-button" + (entry.id === selectedLineId ? " is-active" : "");
        button.innerHTML = "<span>" + escapeHtml(entry.id) + "</span><strong>" + escapeHtml(entry.title) + "</strong>";
        button.addEventListener("click", function () { selectLine(entry.id); });
        list.appendChild(button);
      });
      section.appendChild(heading);
      section.appendChild(list);
      el.lineList.appendChild(section);
    });
  }

  function renderExpressionGrid() {
    var cue = selectedCue();
    el.expressionGrid.innerHTML = "";
    expressionItems().forEach(function (item) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "expression-button" + (cue && cue.expression === item.id ? " is-active" : "");
      button.innerHTML = '<img alt="" src="' + expressionPath(item.id) + '"><span>' + escapeHtml(item.label) + '<small>' + escapeHtml(item.labelJa || item.id) + '</small></span>';
      button.addEventListener("click", function () {
        if (!selectedCue()) return;
        commitChange(function () { selectedCue().expression = item.id; }, "表情已改为 " + item.label);
      });
      el.expressionGrid.appendChild(button);
    });
  }

  function renderTimeline() {
    var entry = selectedEntry();
    var cues = entry.line.cues || [];
    el.markers.innerHTML = "";
    cues.forEach(function (cue, index) {
      var marker = document.createElement("button");
      marker.type = "button";
      marker.className = "cue-marker" + (index === selectedCueIndex ? " is-active" : "");
      marker.style.left = Math.min(100, (cue.at / duration) * 100) + "%";
      marker.title = cue.at.toFixed(2) + "s · " + cue.expression + " · " + cue.motion;
      marker.addEventListener("click", function (event) {
        event.stopPropagation();
        selectedCueIndex = index;
        el.playhead.value = cue.at;
        setPlayhead(cue.at, false);
        renderAll(false);
      });
      marker.addEventListener("pointerdown", function (event) { beginMarkerDrag(event, index); });
      el.markers.appendChild(marker);
    });
    var cue = selectedCue();
    el.cueTime.value = cue ? cue.at.toFixed(2) : "0.00";
    el.motion.value = cue ? cue.motion : "still";
    el.deleteCue.disabled = cues.length <= 1;
  }

  function renderPreview(time, animate) {
    var entry = selectedEntry();
    var cues = entry.line.cues || [];
    var active = cues[0] || { expression: "neutral", motion: "still" };
    cues.forEach(function (cue) { if (cue.at <= time) active = cue; });
    var nextSrc = expressionPath(active.expression);
    if (el.previewSora.getAttribute("src") !== nextSrc) el.previewSora.src = nextSrc;
    var signature = active.at + ":" + active.expression + ":" + active.motion;
    if (animate && signature !== previewSignature) {
      el.previewSora.removeAttribute("data-motion");
      void el.previewSora.offsetWidth;
      el.previewSora.dataset.motion = active.motion || "still";
    }
    previewSignature = signature;
  }

  function renderAll(includeList) {
    var entry = selectedEntry();
    normalizeCues(entry.line);
    if (includeList !== false) renderLineList();
    el.lineTopic.textContent = entry.topic;
    el.lineTitle.textContent = entry.title;
    el.previewJa.textContent = entry.line.ja;
    el.previewEn.textContent = entry.line.en;
    renderTimeline();
    renderExpressionGrid();
    setPlayhead(Number(el.playhead.value || 0), false);
    updateHistoryButtons();
  }

  function selectLine(id) {
    selectedLineId = id;
    selectedCueIndex = 0;
    previewSignature = "";
    el.playhead.value = 0;
    var entry = selectedEntry();
    el.audio.pause();
    el.audio.src = "/assets/galgame/audio/" + entry.line.audio + "?v=" + encodeURIComponent(working.character.assetVersion || "editor");
    duration = Math.max(10, maxCueTime(entry.line) + 3);
    updateDuration(duration);
    renderAll(true);
  }

  function maxCueTime(line) {
    return Math.max.apply(null, (line.cues || [{ at: 0 }]).map(function (cue) { return Number(cue.at || 0); }));
  }

  function updateDuration(value) {
    duration = Math.max(1, Number(value || 10));
    el.playhead.max = duration;
    el.duration.textContent = duration.toFixed(2) + "s";
    renderTimeline();
  }

  function setPlayhead(value, syncAudio) {
    var time = Math.max(0, Math.min(duration, Number(value || 0)));
    el.playhead.value = time;
    el.currentTime.textContent = formatTime(time);
    el.timelineFill.style.width = (time / duration) * 100 + "%";
    if (syncAudio && Number.isFinite(el.audio.duration)) el.audio.currentTime = Math.min(time, el.audio.duration);
    renderPreview(time, true);
  }

  function formatTime(seconds) {
    var minutes = Math.floor(seconds / 60);
    var rest = (seconds - minutes * 60).toFixed(2).padStart(5, "0");
    return String(minutes).padStart(2, "0") + ":" + rest;
  }

  function beginMarkerDrag(event, index) {
    event.preventDefault();
    event.stopPropagation();
    selectedCueIndex = index;
    pushHistory();
    function move(moveEvent) {
      var rect = el.timeline.getBoundingClientRect();
      var value = Math.max(0, Math.min(duration, ((moveEvent.clientX - rect.left) / rect.width) * duration));
      selectedEntry().line.cues[index].at = Math.round(value * 100) / 100;
      el.playhead.value = value;
      setPlayhead(value, true);
      renderTimeline();
    }
    function up() {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      normalizeCues(selectedEntry().line);
      selectedCueIndex = selectedEntry().line.cues.findIndex(function (cue) {
        return Math.abs(cue.at - Number(el.playhead.value)) < .03;
      });
      if (selectedCueIndex < 0) selectedCueIndex = 0;
      renderAll(false);
      markDirty("Cue 时间已调整");
    }
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up, { once: true });
  }

  function exportText() {
    flattenLines().forEach(function (entry) { normalizeCues(entry.line); });
    return JSON.stringify(working, null, 2) + "\n";
  }

  function downloadJson() {
    var blob = new Blob([exportText()], { type: "application/json" });
    var link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "galgame.json";
    link.click();
    window.setTimeout(function () { URL.revokeObjectURL(link.href); }, 1000);
    el.status.textContent = "已下载 galgame.json";
    el.status.classList.remove("is-dirty");
  }

  async function saveJson() {
    if (!("showSaveFilePicker" in window)) {
      downloadJson();
      return;
    }
    try {
      if (!fileHandle) {
        fileHandle = await window.showSaveFilePicker({
          suggestedName: "galgame.json",
          types: [{ description: "JSON", accept: { "application/json": [".json"] } }]
        });
      }
      var writable = await fileHandle.createWritable();
      await writable.write(exportText());
      await writable.close();
      el.status.textContent = "已保存到 " + fileHandle.name;
      el.status.classList.remove("is-dirty");
    } catch (error) {
      if (error && error.name !== "AbortError") el.status.textContent = "保存失败：" + error.message;
    }
  }

  function importJson(file) {
    if (!file) return;
    file.text().then(function (text) {
      var parsed = JSON.parse(text);
      if (!parsed.character || !parsed.topics || !parsed.intro) throw new Error("不是兼容的 galgame.json");
      pushHistory();
      working = parsed;
      selectedLineId = "intro";
      selectedCueIndex = 0;
      selectLine(selectedLineId);
      markDirty("已导入 " + file.name);
    }).catch(function (error) {
      el.status.textContent = "导入失败：" + error.message;
      el.status.classList.add("is-dirty");
    });
  }

  function restoreSnapshot(snapshot) {
    working = JSON.parse(snapshot);
    selectLine(selectedLineId);
    markDirty("历史版本已恢复");
  }

  function escapeHtml(value) {
    return String(value || "").replace(/[&<>'"]/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[char];
    });
  }

  el.search.addEventListener("input", renderLineList);
  el.background.addEventListener("change", function () {
    el.stage.style.backgroundImage = "url('/assets/galgame/backgrounds/" + el.background.value + "')";
  });
  el.audio.addEventListener("loadedmetadata", function () { updateDuration(el.audio.duration); });
  el.audio.addEventListener("timeupdate", function () { setPlayhead(el.audio.currentTime, false); });
  el.playhead.addEventListener("input", function () { setPlayhead(el.playhead.value, true); });
  el.timeline.addEventListener("click", function (event) {
    var rect = el.timeline.getBoundingClientRect();
    setPlayhead(((event.clientX - rect.left) / rect.width) * duration, true);
  });
  el.cueTime.addEventListener("change", function () {
    if (!selectedCue()) return;
    commitChange(function () { selectedCue().at = Number(el.cueTime.value || 0); }, "Cue 时间已更新");
  });
  el.motion.addEventListener("change", function () {
    if (!selectedCue()) return;
    commitChange(function () { selectedCue().motion = el.motion.value; }, "动作已更新");
  });
  el.addCue.addEventListener("click", function () {
    var time = Number(el.playhead.value || 0);
    var current = selectedEntry().line.cues[0] || { expression: "neutral", motion: "still" };
    selectedEntry().line.cues.forEach(function (cue) { if (cue.at <= time) current = cue; });
    pushHistory();
    selectedEntry().line.cues.push({ at: time, expression: current.expression, motion: "still" });
    normalizeCues(selectedEntry().line);
    selectedCueIndex = selectedEntry().line.cues.findIndex(function (cue) {
      return Math.abs(cue.at - time) < .011 && cue.motion === "still";
    });
    if (selectedCueIndex < 0) selectedCueIndex = 0;
    renderAll(false);
    markDirty("已添加新 cue");
  });
  el.deleteCue.addEventListener("click", function () {
    if (selectedEntry().line.cues.length <= 1) return;
    commitChange(function () {
      selectedEntry().line.cues.splice(selectedCueIndex, 1);
      selectedCueIndex = Math.max(0, selectedCueIndex - 1);
    }, "Cue 已删除");
  });
  el.importInput.addEventListener("change", function () { importJson(el.importInput.files[0]); });
  el.download.addEventListener("click", downloadJson);
  el.save.addEventListener("click", saveJson);
  el.reset.addEventListener("click", function () {
    pushHistory();
    working = clone(original);
    selectLine("intro");
    markDirty("已恢复网页当前原稿");
  });
  el.undo.addEventListener("click", function () {
    if (!history.length) return;
    future.push(JSON.stringify(working));
    restoreSnapshot(history.pop());
    updateHistoryButtons();
  });
  el.redo.addEventListener("click", function () {
    if (!future.length) return;
    history.push(JSON.stringify(working));
    restoreSnapshot(future.pop());
    updateHistoryButtons();
  });
  document.addEventListener("keydown", function (event) {
    if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "z") return;
    event.preventDefault();
    if (event.shiftKey) {
      if (!el.redo.disabled) el.redo.click();
    } else if (!el.undo.disabled) {
      el.undo.click();
    }
  });

  try {
    var draft = localStorage.getItem("sora-editor-draft");
    if (draft) {
      var parsedDraft = JSON.parse(draft);
      if (parsedDraft && parsedDraft.character && parsedDraft.topics) {
        working = parsedDraft;
        el.status.textContent = "已恢复本机草稿";
        el.status.classList.add("is-dirty");
      }
    }
  } catch (error) {}

  selectLine(selectedLineId);
}());
