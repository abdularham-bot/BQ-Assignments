// ---------- Settings ----------
const MAX_ATTEMPTS = 3;

// Want a fixed secret number instead? Replace the random pick in newGame()
// with something like: secretNumber = 7;
let maxNumber = 10;       // changes with difficulty
let secretNumber = 0;
let attemptsLeft = MAX_ATTEMPTS;
let guesses = [];
let gameOver = false;
let streak = 0;
let totalWins = 0;

// ---------- Elements ----------
const card = document.getElementById("card");
const input = document.getElementById("guessInput");
const guessBtn = document.getElementById("guessBtn");
const playAgainBtn = document.getElementById("playAgainBtn");
const difficultySelect = document.getElementById("difficulty");
const messageEl = document.getElementById("message");
const historyEl = document.getElementById("history");
const heartsEl = document.getElementById("hearts");
const attemptsEl = document.getElementById("attemptsLeft");
const rangeText = document.getElementById("rangeText");
const streakEl = document.getElementById("streak");
const winsEl = document.getElementById("wins");
const mascot = document.getElementById("mascot");
const sfxEl = document.getElementById("sfx");

// ---------- Helpers ----------
function showMessage(text, type) {
  messageEl.textContent = text;
  messageEl.className = "message " + type;
  setMood(type === "error" ? "close" : type);
}

function setMood(mood) {
  mascot.dataset.mood = mood;
  mascot.classList.remove("bounce");
  if (mood === "win") {
    void mascot.getBoundingClientRect();
    mascot.classList.add("bounce");
  }
}

function sfx(text) {
  sfxEl.textContent = text;
  sfxEl.classList.remove("show");
  void sfxEl.offsetWidth;
  sfxEl.classList.add("show");
}

function renderHearts() {
  heartsEl.innerHTML = "";
  for (let i = 0; i < MAX_ATTEMPTS; i++) {
    const span = document.createElement("span");
    span.className = "heart" + (i >= attemptsLeft ? " lost" : "");
    span.textContent = "🍥";
    heartsEl.appendChild(span);
  }
}

function render() {
  attemptsEl.textContent = attemptsLeft;
  rangeText.textContent = "1 and " + maxNumber;
  streakEl.textContent = streak;
  winsEl.textContent = totalWins;
  historyEl.textContent =
    "Your guesses: " + (guesses.length ? guesses.join(", ") : "none yet");
  input.min = 1;
  input.max = maxNumber;
  renderHearts();
}

function shake() {
  card.classList.remove("shake");
  void card.offsetWidth; // restart animation
  card.classList.add("shake");
}

function endGame() {
  gameOver = true;
  input.disabled = true;
  guessBtn.disabled = true;
  difficultySelect.disabled = false;
  playAgainBtn.classList.remove("hidden");
  playAgainBtn.focus();
}

// ---------- Game flow ----------
function newGame() {
  maxNumber = parseInt(difficultySelect.value, 10);
  secretNumber = Math.floor(Math.random() * maxNumber) + 1;
  attemptsLeft = MAX_ATTEMPTS;
  guesses = [];
  gameOver = false;

  input.value = "";
  input.disabled = false;
  guessBtn.disabled = false;
  playAgainBtn.classList.add("hidden");
  showMessage("Show me your ninja skills!", "idle");
  render();
  input.focus();
}

function handleGuess() {
  if (gameOver) return;

  const raw = input.value.trim();

  // Validation: does not use up an attempt
  if (raw === "") {
    showMessage("Please enter a number first.", "error");
    return;
  }
  const guess = Number(raw);
  if (!Number.isInteger(guess) || guess < 1 || guess > maxNumber) {
    showMessage(`Enter a whole number from 1 to ${maxNumber}.`, "error");
    return;
  }

  guesses.push(guess);
  input.value = "";

  if (guess === secretNumber) {
    streak++;
    totalWins++;
    showMessage("Congratulations! You won 🎉", "win");
    sfx("やった！");
    render();
    endGame();
    launchConfetti();
    return;
  }

  attemptsLeft--;
  const hint = guess > secretNumber ? "Too high" : "Too low";
  const isClose = Math.abs(guess - secretNumber) === 1;
  const base = isClose ? "You are very close!" : "Wrong guess, try again!";

  if (attemptsLeft === 0) {
    streak = 0;
    showMessage(`Game Over! You lost. The number was ${secretNumber}.`, "lose");
    render();
    shake();
    sfx("ドロン…");
    endGame();
    return;
  }

  showMessage(`${base} ${hint}.`, isClose ? "close" : "wrong");
  sfx(isClose ? "おしい！" : "ドン！");
  render();
  shake();
  input.focus();
}

// ---------- Confetti ----------
function launchConfetti() {
  const canvas = document.getElementById("confetti");
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ["#ff7a1a", "#ffd23f", "#1f3fa0", "#5ec8ff", "#ffffff", "#3fa34d"];
  const pieces = Array.from({ length: 140 }, () => ({
    x: Math.random() * canvas.width,
    y: -20 - Math.random() * canvas.height * 0.5,
    w: 6 + Math.random() * 6,
    h: 10 + Math.random() * 8,
    vy: 2 + Math.random() * 4,
    vx: -1.5 + Math.random() * 3,
    rot: Math.random() * Math.PI,
    vr: -0.2 + Math.random() * 0.4,
    color: colors[Math.floor(Math.random() * colors.length)],
  }));

  const start = performance.now();
  function frame(now) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    if (now - start < 3500) {
      requestAnimationFrame(frame);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }
  requestAnimationFrame(frame);
}

// ---------- Falling leaves ----------
(function makePetals() {
  const wrap = document.getElementById("petals");
  for (let i = 0; i < 16; i++) {
    const p = document.createElement("span");
    p.className = "petal";
    p.style.left = Math.random() * 100 + "%";
    p.style.animationDuration = 8 + Math.random() * 8 + "s";
    p.style.animationDelay = -Math.random() * 12 + "s";
    p.style.setProperty("--drift", (Math.random() * 160 - 80) + "px");
    p.style.transform = "scale(" + (0.6 + Math.random() * 0.8) + ")";
    wrap.appendChild(p);
  }
})();

// ---------- Events ----------
guessBtn.addEventListener("click", handleGuess);
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") handleGuess();
});
playAgainBtn.addEventListener("click", newGame);
difficultySelect.addEventListener("change", newGame);

newGame();
