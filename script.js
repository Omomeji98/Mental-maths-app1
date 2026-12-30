// ----------------------------- STATE ---------------------------------
let score = 0;
let timeLeft = 120;
let gameRunning = false;
let timerId = null;
let number1 = 0;
let number2 = 0;
let totalQuestions = 0;
let correctQuestions = 0;

// ----------------------------- DOM -----------------------------------
const minutesSelect = document.getElementById("minutes");
const digits1Select = document.getElementById("digits1");
const digits2Select = document.getElementById("digits2");
const timerEl = document.getElementById("timer");
const scoreEl = document.getElementById("score");
const progressEl = document.getElementById("progress");
const num1El = document.getElementById("num1");
const num2El = document.getElementById("num2");
const answerInput = document.getElementById("answer");
const submitBtn = document.getElementById("submitBtn");
const startBtn = document.getElementById("startBtn");
const resetBtn = document.getElementById("resetBtn");
const statusEl = document.getElementById("status");

// ----------------------------- INIT SELECTS --------------------------
function fillSelect(select, from, to, defaultValue) {
  for (let i = from; i <= to; i++) {
    const opt = document.createElement("option");
    opt.value = i;
    opt.textContent = i;
    if (i === defaultValue) opt.selected = true;
    select.appendChild(opt);
  }
}

fillSelect(minutesSelect, 1, 60, 2);
fillSelect(digits1Select, 1, 10, 2);
fillSelect(digits2Select, 1, 10, 2);

// ----------------------------- HELPERS -------------------------------
function getSettings() {
  const minutes = parseInt(minutesSelect.value, 10);
  const digits1 = parseInt(digits1Select.value, 10);
  const digits2 = parseInt(digits2Select.value, 10);

  if (isNaN(minutes) || minutes < 1 || minutes > 60) {
    throw new Error("Time must be between 1 and 60 minutes.");
  }
  if (isNaN(digits1) || digits1 < 1 || digits1 > 10) {
    throw new Error("First number digits must be between 1 and 10.");
  }
  if (isNaN(digits2) || digits2 < 1 || digits2 > 10) {
    throw new Error("Second number digits must be between 1 and 10.");
  }
  return { minutes, digits1, digits2 };
}

function makeNumber(digits) {
  const lower = digits === 1 ? 1 : Math.pow(10, digits - 1);
  const upper = Math.pow(10, digits) - 1;
  return Math.floor(Math.random() * (upper - lower + 1)) + lower;
}

function formatNumber(n) {
  return n.toLocaleString("en-US");
}

function setStatus(text, type = "ready") {
  statusEl.textContent = text;
  statusEl.className = "status " + type;
}

function setSettingsEnabled(enabled) {
  minutesSelect.disabled = !enabled;
  digits1Select.disabled = !enabled;
  digits2Select.disabled = !enabled;
}

function showQuestion() {
  let digits1 = 2;
  let digits2 = 2;
  try {
    const s = getSettings();
    digits1 = s.digits1;
    digits2 = s.digits2;
  } catch (_) {}

  number1 = makeNumber(digits1);
  number2 = makeNumber(digits2);
  num1El.textContent = formatNumber(number1);
  num2El.textContent = formatNumber(number2);
  answerInput.value = "";
  answerInput.focus();
}

function updateTimerDisplay() {
  const m = Math.floor(timeLeft / 60);
  const s = timeLeft % 60;
  timerEl.textContent =
    String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
}

// ----------------------------- GAME LOGIC ----------------------------
function startGame() {
  if (gameRunning) return;

  let minutes;
  try {
    ({ minutes } = getSettings());
  } catch (err) {
    setStatus(err.message, "wrong");
    return;
  }

  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }

  score = 0;
  totalQuestions = 0;
  correctQuestions = 0;
  timeLeft = minutes * 60;
  gameRunning = true;

  scoreEl.textContent = "Score: 0";
  progressEl.textContent = "Answered: 0";
  setStatus("The challenge has started. Good luck!", "ready");
  answerInput.disabled = false;
  submitBtn.disabled = false;
  setSettingsEnabled(false);
  showQuestion();
  updateTimerDisplay();

  timerId = setInterval(() => {
    timeLeft -= 1;
    updateTimerDisplay();
    if (timeLeft <= 0) {
      finishGame();
    }
  }, 1000);
}

function submitAnswer() {
  if (!gameRunning) return;

  const raw = answerInput.value.trim();
  if (!raw) {
    setStatus("Enter your answer first.", "wrong");
    return;
  }

  const cleaned = raw.replace(/,/g, "");
  const userAnswer = parseInt(cleaned, 10);
  if (isNaN(userAnswer)) {
    setStatus("Please enter a whole number.", "wrong");
    answerInput.select();
    return;
  }

  totalQuestions += 1;
  const correctAnswer = number1 * number2;

  if (userAnswer === correctAnswer) {
    score += 1;
    correctQuestions += 1;
    scoreEl.textContent = "Score: " + score;
    setStatus("Correct! Excellent work.", "correct");
    showQuestion();
  } else {
    setStatus("Not quite. Try again — this question stays on screen.", "wrong");
    answerInput.select();
  }

  progressEl.textContent = "Answered: " + totalQuestions;
}

function finishGame() {
  gameRunning = false;
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
  answerInput.disabled = true;
  submitBtn.disabled = true;
  setSettingsEnabled(true);
  setStatus(
    `Time is up! You scored ${score} point(s). Correct answers: ${correctQuestions} out of ${totalQuestions}.`,
    "info"
  );
}

function resetGame() {
  gameRunning = false;
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }

  let minutes = 2;
  try {
    ({ minutes } = getSettings());
  } catch (_) {}

  score = 0;
  timeLeft = minutes * 60;
  totalQuestions = 0;
  correctQuestions = 0;

  scoreEl.textContent = "Score: 0";
  progressEl.textContent = "Answered: 0";
  updateTimerDisplay();
  setStatus("Ready? Choose your challenge and press Start.", "ready");
  answerInput.value = "";
  answerInput.disabled = false;
  submitBtn.disabled = true;
  setSettingsEnabled(true);
  showQuestion();
}

// ----------------------------- EVENTS --------------------------------
startBtn.addEventListener("click", startGame);
resetBtn.addEventListener("click", resetGame);
submitBtn.addEventListener("click", submitAnswer);

answerInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    submitAnswer();
  }
});

minutesSelect.addEventListener("change", () => {
  if (!gameRunning) {
    try {
      const { minutes } = getSettings();
      timeLeft = minutes * 60;
      updateTimerDisplay();
    } catch (_) {}
    showQuestion();
  }
});

digits1Select.addEventListener("change", () => {
  if (!gameRunning) showQuestion();
});

digits2Select.addEventListener("change", () => {
  if (!gameRunning) showQuestion();
});

// ----------------------------- STARTUP -------------------------------
showQuestion();
answerInput.disabled = false;
submitBtn.disabled = true;
updateTimerDisplay();
