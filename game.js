const DURATION_MS = 30000;
const MAX_LIVES = 3;
const MAX_RISK = 100;
const MAX_SHIELDS = 2;

const $ = (selector) => document.querySelector(selector);

const els = {
  shell: $(".game-shell"),
  stage: $("#stage"),
  timeLeft: $("#timeLeft"),
  score: $("#score"),
  combo: $("#combo"),
  riskValue: $("#riskValue"),
  riskFill: $("#riskFill"),
  bestScore: $("#bestScore"),
  statusBanner: $("#statusBanner"),
  alertFill: $("#alertFill"),
  monitorText: $("#monitorText"),
  toast: $("#toast"),
  floatLayer: $("#floatLayer"),
  fishBtn: $("#fishBtn"),
  busyBtn: $("#busyBtn"),
  eventCard: $("#eventCard"),
  eventIcon: $("#eventIcon"),
  eventTitle: $("#eventTitle"),
  eventHint: $("#eventHint"),
  eventTimer: $("#eventTimer"),
  startOverlay: $("#startOverlay"),
  resultOverlay: $("#resultOverlay"),
  startBtn: $("#startBtn"),
  restartBtn: $("#restartBtn"),
  copyBtn: $("#copyBtn"),
  posterBtn: $("#posterBtn"),
  posterPreview: $("#posterPreview"),
  posterCanvas: $("#posterCanvas"),
  resultTitle: $("#resultTitle"),
  finalScore: $("#finalScore"),
  resultCopy: $("#resultCopy"),
  maxCombo: $("#maxCombo"),
  caughtCount: $("#caughtCount"),
  finalEvents: $("#finalEvents"),
  eventCount: $("#eventCount"),
  shieldBadge: $("#shieldBadge"),
  lives: $("#lives"),
};

const idleLines = ["Desk is calm", "Coworker passed", "Break room safe", "No meeting yet", "Boss away"];
const bossLines = ["Boss is coming", "Eye contact alert", "Footsteps close", "Type fast"];
const monitorIdle = ["Reports loading", "Data syncing", "Tasks queued", "Deck rendering"];
const monitorBusy = ["Typing hard", "Aligning cells", "Meeting notes", "KPI rising"];

const eventTypes = [
  {
    key: "coffee",
    icon: "Coffee",
    title: "Coffee Boost",
    hint: "+time -risk",
    ttl: 2800,
    className: "coffee",
    missPenalty: false,
    hit() {
      state.endAt += 1400;
      changeRisk(-26);
      addRawScore(8);
      showFloat("+1.4s", false);
      showToast("Coffee secured. Risk down");
    },
  },
  {
    key: "report",
    icon: "Report",
    title: "Report Pop-up",
    hint: "tap for points",
    ttl: 2300,
    className: "report",
    missPenalty: true,
    hit() {
      addScore(18, "Report faked");
      changeRisk(-12);
    },
  },
  {
    key: "client",
    icon: "Client",
    title: "Client Ping",
    hint: "earn a shield",
    ttl: 2400,
    className: "client",
    missPenalty: true,
    hit() {
      addScore(12, "Client calmed");
      gainShield();
      changeRisk(-8);
    },
  },
  {
    key: "deadline",
    icon: "Due",
    title: "Deadline Rush",
    hint: "big score, risky",
    ttl: 1850,
    className: "deadline",
    missPenalty: true,
    hit() {
      addScore(30, "Fire drill handled");
      changeRisk(10);
    },
  },
];

const state = {
  playing: false,
  score: 0,
  combo: 0,
  maxCombo: 0,
  lives: MAX_LIVES,
  caught: 0,
  risk: 0,
  shields: 0,
  eventsHandled: 0,
  eventsMissed: 0,
  bossVisible: false,
  bossSince: 0,
  bossDuration: 0,
  startedAt: 0,
  endAt: 0,
  frameId: 0,
  bossTimer: 0,
  eventTimer: 0,
  hideBossTimer: 0,
  expireEventTimer: 0,
  modeTimer: 0,
  activeEvent: null,
  best: Number(localStorage.getItem("boss-game-best") || 0),
};

els.bestScore.textContent = state.best;

function startGame() {
  clearTimers();
  state.playing = true;
  state.score = 0;
  state.combo = 0;
  state.maxCombo = 0;
  state.lives = MAX_LIVES;
  state.caught = 0;
  state.risk = 0;
  state.shields = 0;
  state.eventsHandled = 0;
  state.eventsMissed = 0;
  state.bossVisible = false;
  state.bossSince = 0;
  state.bossDuration = 0;
  state.activeEvent = null;
  state.startedAt = performance.now();
  state.endAt = state.startedAt + DURATION_MS;

  els.startOverlay.classList.add("hidden");
  els.resultOverlay.classList.add("hidden");
  els.posterPreview.classList.add("hidden");
  els.eventCard.className = "event-card hidden";
  els.stage.classList.remove("boss-alert", "fish-mode", "busy-mode", "shake", "high-risk");
  updateHud();
  setStatus("Desk is calm");
  setMonitor("Reports loading");
  showToast("Clocked in");
  track("game_start");
  scheduleBoss(1200);
  scheduleEvent(2600);
  loop();
}

function loop() {
  if (!state.playing) return;

  const now = performance.now();
  const remaining = Math.max(0, state.endAt - now);
  els.timeLeft.textContent = (remaining / 1000).toFixed(1);

  if (state.bossVisible) {
    const progress = Math.min(1, (now - state.bossSince) / state.bossDuration);
    els.alertFill.style.width = `${Math.round(progress * 100)}%`;
  } else {
    els.alertFill.style.width = "0%";
  }

  if (state.activeEvent) {
    const progress = Math.max(0, 1 - (now - state.activeEvent.startedAt) / state.activeEvent.ttl);
    els.eventTimer.style.transform = `scaleX(${progress})`;
  }

  if (remaining <= 0) {
    endGame();
    return;
  }

  state.frameId = requestAnimationFrame(loop);
}

function scheduleBoss(delay) {
  window.clearTimeout(state.bossTimer);
  const pressure = state.risk / MAX_RISK;
  const nextDelay = delay ?? Math.max(620, randomInt(1250, 2500) - Math.round(pressure * 820));
  state.bossTimer = window.setTimeout(() => {
    if (!state.playing) return;
    showBoss();
  }, nextDelay);
}

function showBoss() {
  if (!state.playing || state.bossVisible) return;

  expireActiveEvent(false);
  state.bossVisible = true;
  state.bossSince = performance.now();
  state.bossDuration = Math.max(680, randomInt(1080, 1550) - Math.round(state.risk * 4.2));
  els.stage.classList.add("boss-alert");
  setStatus(pick(bossLines));
  setMonitor("Boss patrol");
  showToast("Look busy, quick");
  track("boss_show", { risk: Math.round(state.risk) });
  vibrate(28);

  window.clearTimeout(state.hideBossTimer);
  state.hideBossTimer = window.setTimeout(() => {
    if (!state.playing || !state.bossVisible) return;
    caught("Too slow");
    hideBoss();
    scheduleBoss();
  }, state.bossDuration);
}

function hideBoss() {
  state.bossVisible = false;
  els.stage.classList.remove("boss-alert");
  els.alertFill.style.width = "0%";
  setStatus(pick(idleLines));
  setMonitor(pick(monitorIdle));
  window.clearTimeout(state.hideBossTimer);
}

function scheduleEvent(delay) {
  window.clearTimeout(state.eventTimer);
  state.eventTimer = window.setTimeout(() => {
    if (!state.playing) return;
    if (state.bossVisible || state.activeEvent) {
      scheduleEvent(900);
      return;
    }
    showEvent();
  }, delay ?? randomInt(3300, 5200));
}

function showEvent() {
  const event = pick(eventTypes);
  state.activeEvent = {
    ...event,
    startedAt: performance.now(),
  };
  track("event_show", { type: event.key });

  els.eventIcon.textContent = event.icon;
  els.eventTitle.textContent = event.title;
  els.eventHint.textContent = event.hint;
  els.eventTimer.style.transform = "scaleX(1)";
  els.eventCard.className = `event-card ${event.className}`;
  els.eventCard.style.left = `${randomInt(12, 54)}%`;
  els.eventCard.style.top = `${randomInt(20, 45)}%`;
  showToast(event.title);

  window.clearTimeout(state.expireEventTimer);
  state.expireEventTimer = window.setTimeout(() => {
    expireActiveEvent(true);
  }, event.ttl);
}

function handleEventTap() {
  if (!state.playing || !state.activeEvent) return;
  const event = state.activeEvent;
  state.eventsHandled += 1;
  event.hit();
  track("event_hit", { type: event.key, score: state.score });
  expireActiveEvent(false);
  updateHud();
  vibrate(18);
  scheduleEvent();
}

function expireActiveEvent(applyPenalty) {
  if (!state.activeEvent) return;
  const event = state.activeEvent;
  state.activeEvent = null;
  window.clearTimeout(state.expireEventTimer);
  els.eventCard.className = "event-card hidden";

  if (applyPenalty && event.missPenalty && state.playing) {
    state.eventsMissed += 1;
    state.combo = 0;
    addRawScore(-5);
    changeRisk(16);
    showFloat("-5", true);
    showToast(`Missed: ${event.title}`);
    track("event_miss", { type: event.key, risk: Math.round(state.risk) });
    if (state.risk >= 78 && !state.bossVisible) scheduleBoss(360);
    updateHud();
  }

  if (state.playing) scheduleEvent();
}

function handleAction(action) {
  if (!state.playing) return;

  if (action === "fish") {
    setTemporaryMode("fish-mode");
    if (state.bossVisible) {
      caught("Caught slacking");
      hideBoss();
      scheduleBoss();
      return;
    }

    const streakBonus = Math.min(14, Math.floor(state.combo / 3) * 2);
    const riskBonus = state.risk >= 70 ? 5 : 0;
    const points = 5 + streakBonus + riskBonus;
    addScore(points, "Slack success");
    changeRisk(9);
    setStatus(pick(idleLines));
    setMonitor("Sneaky break");
    if (state.risk >= 96) scheduleBoss(260);
    return;
  }

  setTemporaryMode("busy-mode");
  if (state.bossVisible) {
    const reactionLeft = Math.max(0, state.bossDuration - (performance.now() - state.bossSince));
    const quickBonus = reactionLeft > state.bossDuration * 0.52 ? 10 : 4;
    addScore(12 + quickBonus, "Looked busy");
    changeRisk(-22);
    hideBoss();
    scheduleBoss();
  } else {
    state.combo = 0;
    addRawScore(2);
    changeRisk(-12);
    setStatus("Actually working");
    setMonitor(pick(monitorBusy));
    showFloat("+2", false);
    showToast("Risk down");
    updateHud();
  }
}

function addScore(points, label) {
  state.combo += 1;
  state.maxCombo = Math.max(state.maxCombo, state.combo);
  addRawScore(points);
  showFloat(`+${points}`, false);
  showToast(`${label} +${points}`);
  updateHud();
  vibrate(12);
}

function addRawScore(points) {
  state.score = Math.max(0, state.score + points);
}

function changeRisk(delta) {
  state.risk = clamp(state.risk + delta, 0, MAX_RISK);
  els.stage.classList.toggle("high-risk", state.risk >= 72);
  updateHud();
}

function gainShield() {
  if (state.shields >= MAX_SHIELDS) {
    addRawScore(10);
    showFloat("+10", false);
    return;
  }
  state.shields += 1;
    showFloat("Shield +1", false);
}

function caught(reason) {
  state.combo = 0;

  if (state.shields > 0) {
    state.shields -= 1;
    addRawScore(-4);
    changeRisk(-20);
    showFloat("-4", true);
    showToast("Shield blocked it");
    updateHud();
    vibrate([25, 35, 25]);
    return;
  }

  state.caught += 1;
  state.lives -= 1;
  addRawScore(-10);
  changeRisk(-18);
  showFloat("-10", true);
  showToast(reason);
  setStatus("Boss is watching");
  setMonitor("Emergency fix");
  updateHud();
  vibrate([35, 45, 35]);
  els.stage.classList.remove("shake");
  void els.stage.offsetWidth;
  els.stage.classList.add("shake");

  if (state.lives <= 0) {
    window.setTimeout(endGame, 260);
  }
}

function setTemporaryMode(mode) {
  els.stage.classList.remove("fish-mode", "busy-mode");
  els.stage.classList.add(mode);
  window.clearTimeout(state.modeTimer);
  state.modeTimer = window.setTimeout(() => {
    els.stage.classList.remove(mode);
  }, 280);
}

function updateHud() {
  els.score.textContent = state.score;
  els.combo.textContent = state.combo;
  els.riskValue.textContent = `${Math.round(state.risk)}%`;
  els.riskFill.style.width = `${state.risk}%`;
  els.eventCount.textContent = state.eventsHandled;
  els.shieldBadge.textContent = `Shield ${state.shields}`;
  els.shieldBadge.classList.toggle("active", state.shields > 0);
  [...els.lives.children].forEach((life, index) => {
    life.classList.toggle("empty", index >= state.lives);
  });
}

function endGame() {
  if (!state.playing) return;

  state.playing = false;
  clearTimers();
  expireActiveEvent(false);
  hideBoss();

  if (state.score > state.best) {
    state.best = state.score;
    localStorage.setItem("boss-game-best", String(state.best));
    els.bestScore.textContent = state.best;
  }

  const title = getTitle(state.score);
  els.resultTitle.textContent = title;
  els.finalScore.textContent = `${state.score} pts`;
  els.maxCombo.textContent = state.maxCombo;
  els.caughtCount.textContent = state.caught;
  els.finalEvents.textContent = state.eventsHandled;
  els.resultCopy.textContent = getResultCopy(title);
  els.resultOverlay.classList.remove("hidden");
  track("game_end", {
    score: state.score,
    title,
    caught: state.caught,
    events: state.eventsHandled,
    maxCombo: state.maxCombo,
  });
}

function getTitle(score) {
  if (score >= 330) return "Boss Slayer";
  if (score >= 250) return "Desk Legend";
  if (score >= 175) return "Office Actor";
  if (score >= 95) return "Pro Slacker";
  return "Rookie Slacker";
}

function getResultCopy(title) {
  const lines = {
    "Boss Slayer": "Your keyboard noises and poker face are legendary.",
    "Desk Legend": "You found the rhythm between slacking, panic, and survival.",
    "Office Actor": "You reacted faster than a system pop-up.",
    "Pro Slacker": "A few cracks, but the shift has been survived.",
    "Rookie Slacker": "One more round and your fake productivity gets smoother.",
  };
  return lines[title];
}

function copyResult() {
  const text = makeTikTokCaption();
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).then(
      () => showToast("Caption copied"),
      () => fallbackCopy(text),
    );
    return;
  }
  fallbackCopy(text);
}

function makeTikTokCaption() {
  const title = getTitle(state.score);
  const caughtLabel = state.caught === 1 ? "time" : "times";
  const playableUrl = /^https?:$/.test(window.location.protocol) ? `\nPlay it: ${window.location.href}` : "";
  return `POV: your boss walks in while you're slacking off. I scored ${state.score} in Boss Is Coming, earned "${title}", handled ${state.eventsHandled} office chaos events, and got caught ${state.caught} ${caughtLabel}. Can you beat me?\n\n#BossIsComing #OfficeGame #MiniGame #TikTokChallenge${playableUrl}`;
}

function track(eventName, payload = {}) {
  const endpoint = window.BOSS_GAME_CONFIG?.analyticsEndpoint;
  if (!endpoint) return;

  const body = JSON.stringify({
    event: eventName,
    payload,
    path: window.location.pathname,
    ts: Date.now(),
  });

  if (navigator.sendBeacon) {
    navigator.sendBeacon(endpoint, new Blob([body], { type: "application/json" }));
    return;
  }

  fetch(endpoint, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => {});
}

function fallbackCopy(text) {
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.left = "-999px";
  document.body.appendChild(area);
  area.select();
  document.execCommand("copy");
  area.remove();
  showToast("Caption copied");
}

function makePoster() {
  const canvas = els.posterCanvas;
  const ctx = canvas.getContext("2d");
  const title = getTitle(state.score);

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#f7e7d3";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#fedfb8";
  ctx.fillRect(0, 0, canvas.width, 690);
  ctx.fillStyle = "rgba(37, 35, 38, 0.08)";
  for (let x = 0; x < canvas.width; x += 60) {
    ctx.fillRect(x, 0, 4, 690);
  }
  for (let y = 0; y < 690; y += 60) {
    ctx.fillRect(0, y, canvas.width, 4);
  }

  drawPosterWorker(ctx);
  drawPosterBoss(ctx);

  ctx.fillStyle = "#252326";
  ctx.font = "900 58px Microsoft YaHei, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Boss Is Coming", 450, 115);

  ctx.fillStyle = "#168c7f";
  roundRect(ctx, 245, 170, 410, 76, 38);
  ctx.fill();
  ctx.fillStyle = "#fffaf1";
  ctx.font = "800 34px Microsoft YaHei, sans-serif";
  ctx.fillText(title, 450, 221);

  ctx.fillStyle = "#252326";
  ctx.font = "900 112px Microsoft YaHei, sans-serif";
  ctx.fillText(`${state.score} pts`, 450, 820);

  ctx.font = "700 34px Microsoft YaHei, sans-serif";
  ctx.fillStyle = "#75695f";
  ctx.fillText(`Best streak ${state.maxCombo}  |  Events ${state.eventsHandled}  |  Caught ${state.caught}`, 450, 890);

  ctx.fillStyle = "#ef6b5a";
  roundRect(ctx, 170, 968, 560, 88, 8);
  ctx.fill();
  ctx.fillStyle = "#fffaf1";
  ctx.font = "900 34px Microsoft YaHei, sans-serif";
  ctx.fillText("Post your score. Challenge TikTok.", 450, 1024);

  els.posterPreview.src = canvas.toDataURL("image/png");
  els.posterPreview.classList.remove("hidden");
}

function drawPosterWorker(ctx) {
  ctx.fillStyle = "#70462e";
  roundRect(ctx, 220, 530, 460, 98, 8);
  ctx.fill();
  ctx.fillStyle = "#252326";
  roundRect(ctx, 330, 345, 240, 160, 12);
  ctx.fill();
  ctx.fillStyle = "#dff7ec";
  roundRect(ctx, 350, 365, 200, 112, 8);
  ctx.fill();
  ctx.fillStyle = "#7161ef";
  roundRect(ctx, 385, 465, 130, 150, 38);
  ctx.fill();
  ctx.fillStyle = "#ffcf9c";
  ctx.beginPath();
  ctx.arc(450, 410, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#252326";
  ctx.fillRect(397, 360, 106, 31);
  ctx.beginPath();
  ctx.arc(430, 410, 7, 0, Math.PI * 2);
  ctx.arc(470, 410, 7, 0, Math.PI * 2);
  ctx.fill();
}

function drawPosterBoss(ctx) {
  ctx.fillStyle = "#ef6b5a";
  roundRect(ctx, 640, 410, 118, 178, 42);
  ctx.fill();
  ctx.fillStyle = "#f1b07a";
  ctx.beginPath();
  ctx.arc(700, 382, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#252326";
  ctx.beginPath();
  ctx.arc(684, 382, 7, 0, Math.PI * 2);
  ctx.arc(716, 382, 7, 0, Math.PI * 2);
  ctx.fill();
}

function roundRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function setStatus(text) {
  els.statusBanner.textContent = text;
}

function setMonitor(text) {
  els.monitorText.textContent = text;
}

function showToast(text) {
  els.toast.textContent = text;
}

function showFloat(text, bad) {
  const node = document.createElement("span");
  node.className = `float-score${bad ? " bad" : ""}`;
  node.textContent = text;
  node.style.left = `${randomInt(38, 62)}%`;
  node.style.top = `${randomInt(34, 56)}%`;
  els.floatLayer.appendChild(node);
  window.setTimeout(() => node.remove(), 850);
}

function clearTimers() {
  cancelAnimationFrame(state.frameId);
  window.clearTimeout(state.bossTimer);
  window.clearTimeout(state.eventTimer);
  window.clearTimeout(state.hideBossTimer);
  window.clearTimeout(state.expireEventTimer);
  window.clearTimeout(state.modeTimer);
}

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function vibrate(pattern) {
  if (navigator.vibrate) navigator.vibrate(pattern);
}

els.startBtn.addEventListener("click", startGame);
els.restartBtn.addEventListener("click", startGame);
els.fishBtn.addEventListener("click", () => handleAction("fish"));
els.busyBtn.addEventListener("click", () => handleAction("busy"));
els.eventCard.addEventListener("click", handleEventTap);
els.copyBtn.addEventListener("click", copyResult);
els.posterBtn.addEventListener("click", makePoster);

window.addEventListener("keydown", (event) => {
  if (event.code === "Space") {
    event.preventDefault();
    handleAction("fish");
  }
  if (event.code === "Enter") {
    event.preventDefault();
    handleAction("busy");
  }
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden && state.playing) endGame();
});
