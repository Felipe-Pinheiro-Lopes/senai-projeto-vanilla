"use strict";

/* ===================== ESTADO DO JOGO ===================== */
const state = {
  score: 0,
  xp: 0,
  level: 1,
  itemsFound: 0,
  itemsNeeded: 3,
  seconds: 0,
  started: false,
  finished: false,
};

/* ===================== DEFINIÇÃO DA CENA ===================== */
/* Cada hotspot é posicionado em % da cena. kind:
   - 'item': vai para a mochila e conta para abrir a porta
   - 'info': dá pontos e uma pista
   - 'door':-porta final                                      */
const HOTSPOTS = [
  { id: "planta",  emoji: "🪴", x: 15, y: 60, kind: "info", points: 5,  msg: "Uma planta suspeita... nada de útil aqui. Continue procurando!" },
  { id: "quadro",  emoji: "🖼️", x: 50, y: 18, kind: "info", points: 5,  msg: "O quadro está torto. Você sente uma corrente de ar atrás dele..." },
  { id: "livro",   emoji: "📚", x: 30, y: 72, kind: "info", points: 10, msg: "Um livro antigo revela um segredo: 'os objetos brilhantes abrem caminhos'." },
  { id: "relogio", emoji: "🕰️", x: 73, y: 22, kind: "info", points: 5,  msg: "O relógio parou às 3h. Tique-taque... tique-taque..." },
  { id: "lampada", emoji: "💡", x: 86, y: 38, kind: "info", points: 5,  msg: "A lâmpada pisca. Será um sinal?" },

  { id: "key1", emoji: "🔑", x: 11, y: 38, kind: "item", points: 30, name: "Chave de Prata" },
  { id: "key2", emoji: "🗝️", x: 63, y: 76, kind: "item", points: 30, name: "Chave de Bronze" },
  { id: "key3", emoji: "💎", x: 44, y: 48, kind: "item", points: 40, name: "Cristal Mágico" },

  { id: "door", emoji: "🚪", x: 89, y: 66, kind: "door", points: 0, msg: "A porta está trancada." },
];

/* ===================== ELEMENTOS ===================== */
const $ = (id) => document.getElementById(id);
const scene = $("scene");
const slots = $("slots");
const toasts = $("toasts");
const hint = $("hint");
const overlay = $("overlay");

let timerInterval = null;

/* ===================== UTILIDADES ===================== */
function toast(message, type = "info") {
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.textContent = message;
  toasts.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

function fmtTime(s) {
  const m = String(Math.floor(s / 60)).padStart(2, "0");
  const sec = String(s % 60).padStart(2, "0");
  return `${m}:${sec}`;
}

/* ===================== RENDER DE HUD ===================== */
function renderHUD() {
  $("score").textContent = state.score;
  $("level").textContent = state.level;
  const xpInLevel = state.xp % 100;
  $("xpfill").style.width = `${xpInLevel}%`;
  $("xptext").textContent = `${xpInLevel} / 100 XP`;
  $("timer").textContent = fmtTime(state.seconds);
}

function addXP(amount) {
  state.xp += amount;
  while (state.xp >= state.level * 100) {
    state.xp -= state.level * 100;
    state.level += 1;
    toast(`⬆️ Subiu para o nível ${state.level}!`, "good");
  }
}

function addScore(points) {
  state.score += points;
  addXP(points);
}

/* ===================== INVENTÁRIO ===================== */
function addToInventory(emoji) {
  const empty = slots.querySelector(".slot.empty");
  if (!empty) return;
  empty.classList.remove("empty");
  empty.classList.add("filled");
  empty.textContent = emoji;
}

/* ===================== TIMER ===================== */
function startTimer() {
  if (timerInterval) return;
  timerInterval = setInterval(() => {
    if (state.finished) return;
    state.seconds += 1;
    renderHUD();
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
}

/* ===================== AÇÕES DOS HOTSPOTS ===================== */
function onHotspotClick(hs, el) {
  if (state.finished) return;

  if (!state.started) {
    state.started = true;
    startTimer();
    hint.textContent = "Encontre os 3 itens brilhantes e abra a porta! 🔑🗝️💎";
  }

  if (hs.kind === "door") {
    if (state.itemsFound >= state.itemsNeeded) {
      winGame();
    } else {
      toast(`🔒 A porta está trancada. Faltam ${state.itemsNeeded - state.itemsFound} item(ns)!`, "info");
    }
    return;
  }

  if (hs.kind === "item") {
    if (el.classList.contains("found")) return;
    el.classList.remove("secret");
    el.classList.add("found");
    state.itemsFound += 1;
    addToInventory(hs.emoji);
    addScore(hs.points);
    toast(`✅ Você pegou: ${hs.name}! (+${hs.points})`, "good");
    renderHUD();

    if (state.itemsFound >= state.itemsNeeded) {
      const doorEl = scene.querySelector('[data-id="door"]');
      doorEl.classList.add("glow");
      hint.textContent = "✨ Todos os itens encontrados! Clique na porta 🚪 para escapar!";
      toast("🔓 A porta agora pode ser aberta!", "good");
    }
    return;
  }

  // info
  addScore(hs.points);
  toast(hs.msg, "info");
  renderHUD();
}

/* ===================== MONTAR CENA ===================== */
function buildScene() {
  scene.innerHTML = "";
  HOTSPOTS.forEach((hs) => {
    const el = document.createElement("div");
    el.className = "hotspot" + (hs.kind === "item" ? " secret" : "");
    el.dataset.id = hs.id;
    el.style.left = hs.x + "%";
    el.style.top = hs.y + "%";
    el.textContent = hs.emoji;
    el.title = hs.kind === "door" ? "Porta" : hs.name || "Investigar";
    el.addEventListener("click", () => onHotspotClick(hs, el));
    scene.appendChild(el);
  });
}

/* ===================== DICA ===================== */
function showHint() {
  if (state.finished) return;
  if (!state.started) {
    toast("💡 Explore a sala clicando nos objetos para ganhar pontos.", "info");
    return;
  }
  if (state.itemsFound >= state.itemsNeeded) {
    toast("💡 Clique na porta 🚪 para escapar!", "info");
    return;
  }
  // destaca os itens ainda não encontrados
  HOTSPOTS.filter((h) => h.kind === "item").forEach((h) => {
    const el = scene.querySelector(`[data-id="${h.id}"]`);
    if (el && !el.classList.contains("found")) {
      el.classList.add("glow");
      setTimeout(() => el.classList.remove("glow"), 2500);
    }
  });
  toast("💡 Os itens brilhantes estão escondidos pela sala. Procure bem!", "info");
}

/* ===================== FIM DE JOGO ===================== */
function winGame() {
  state.finished = true;
  stopTimer();
  const timeBonus = Math.max(0, 300 - state.seconds * 2);
  addScore(timeBonus);
  renderHUD();

  $("overlayEmoji").textContent = "🏆";
  $("overlayTitle").textContent = "Você escapou!";
  $("overlayText").innerHTML =
    `Parabéns! Pontuação final: <strong>${state.score}</strong> ⭐<br>` +
    `Nível alcançado: <strong>${state.level}</strong> 🎖️<br>` +
    `Tempo: <strong>${fmtTime(state.seconds)}</strong> (bônus de tempo: +${timeBonus})`;
  overlay.classList.add("show");
}

/* ===================== REINICIAR ===================== */
function resetGame() {
  state.score = 0;
  state.xp = 0;
  state.level = 1;
  state.itemsFound = 0;
  state.seconds = 0;
  state.started = false;
  state.finished = false;

  stopTimer();
  overlay.classList.remove("show");
  hint.textContent = "Clique nos objetos da sala para explorar e encontrar itens.";
  toasts.innerHTML = "";

  // limpa mochila
  slots.innerHTML = "";
  for (let i = 0; i < 4; i++) {
    const s = document.createElement("div");
    s.className = "slot empty";
    s.textContent = "?";
    slots.appendChild(s);
  }

  buildScene();
  renderHUD();
}

/* ===================== INICIALIZAÇÃO ===================== */
$("btnReset").addEventListener("click", resetGame);
$("btnHint").addEventListener("click", showHint);
$("btnPlay").addEventListener("click", resetGame);

resetGame();
