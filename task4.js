const textDisplay = document.getElementById("textDisplay");
const textInput = document.getElementById("textInput");
const startBtn = document.getElementById("startBtn");
const modeSelect = document.getElementById("modeSelect");
const lengthSelect = document.getElementById("lengthSelect");
const timeDisplay = document.getElementById("time");
const wpmDisplay = document.getElementById("wpm");
const accuracyDisplay = document.getElementById("accuracy");
const summary = document.getElementById("summary");
const trainer = document.getElementById("trainer");
const progressBars = document.getElementById("progressBars");

let timer = null;
let timeLeft = 60;
let startTime;
let currentText = "";
let mistakes = {};
let correctChars = 0;
let totalChars = 0;
let finished = false;

// Text pools
const texts = {
  small: [
    "Typing is fun and improves your focus.",
    "Code every day to grow stronger.",
    "Small texts help you warm up quickly."
  ],
  medium: [
    "The quick brown fox jumps over the lazy dog. Typing practice helps build accuracy and speed if you do it daily.",
    "Consistency is the key to mastering typing skills. Practice makes progress every single day.",
    "JavaScript makes web pages dynamic and exciting. Learning it step by step improves logic and confidence."
  ],
  large: [
    "Typing fast is not just about speed but about rhythm and precision. Once your fingers adapt to the keys, you’ll feel a natural flow that makes words appear effortlessly on the screen. Practicing regularly and maintaining good posture can also improve your overall accuracy and comfort while typing.",
    "Developing typing skills takes patience, just like learning a musical instrument. It’s about understanding patterns, staying relaxed, and letting your fingers remember common combinations. Over time, you’ll type without even looking at the keyboard.",
    "Mastering typing is a rewarding skill for everyone. It enhances productivity, helps you think faster, and lets you express ideas without interruption. Daily training helps you become confident and efficient with your keyboard."
  ]
};

startBtn.addEventListener("click", startTest);

function startTest() {
  finished = false;
  textInput.value = "";
  mistakes = {};
  correctChars = 0;
  totalChars = 0;
  trainer.innerHTML = "";
  summary.innerHTML = "";
  wpmDisplay.textContent = "0";
  accuracyDisplay.textContent = "100";

  const mode = modeSelect.value;
  const length = lengthSelect.value;

  // Random text based on size
  const list = texts[length];
  currentText = list[Math.floor(Math.random() * list.length)];

  timeLeft = mode === "timed" ? 60 : Infinity;
  timeDisplay.textContent = mode === "timed" ? timeLeft : "∞";

  textDisplay.innerHTML = currentText.split("").map(ch => `<span>${ch}</span>`).join("");
  textInput.disabled = false;
  textInput.focus();

  if (mode === "timed") {
    clearInterval(timer);
    timer = setInterval(updateTimer, 1000);
  }

  startTime = new Date();
}

textInput.addEventListener("input", () => {
  if (finished) return;

  const input = textInput.value;
  const chars = textDisplay.querySelectorAll("span");
  totalChars = input.length;
  correctChars = 0;

  chars.forEach((char, i) => {
    const typed = input[i];
    if (typed == null) {
      char.classList.remove("correct", "wrong");
    } else if (typed === char.textContent) {
      char.classList.add("correct");
      char.classList.remove("wrong");
      correctChars++;
    } else {
      char.classList.add("wrong");
      char.classList.remove("correct");
      mistakes[char.textContent] = (mistakes[char.textContent] || 0) + 1;
    }
  });

  if (input === currentText) {
    endTest();
    return;
  }

  updateStats();
});

function updateTimer() {
  if (timeLeft <= 0) {
    endTest();
    return;
  }
  timeLeft--;
  timeDisplay.textContent = timeLeft;
}

function updateStats() {
  const minutes = (new Date() - startTime) / 60000;
  const wpm = Math.round((correctChars / 5) / minutes);
  const accuracy = Math.round((correctChars / totalChars) * 100) || 100;

  wpmDisplay.textContent = isFinite(wpm) ? wpm : 0;
  accuracyDisplay.textContent = isFinite(accuracy) ? accuracy : 100;
}

function endTest() {
  if (finished) return;
  finished = true;
  clearInterval(timer);
  textInput.disabled = true;

  const minutes = (new Date() - startTime) / 60000;
  const wpm = Math.round((correctChars / 5) / minutes);
  const accuracy = Math.round((correctChars / totalChars) * 100) || 100;

  summary.textContent = `✅ Completed! Speed: ${wpm} WPM | Accuracy: ${accuracy}%`;
  showTrainerFeedback();
  saveSession(wpm, accuracy);
  showProgress();
  launchConfetti();
}

function showTrainerFeedback() {
  if (Object.keys(mistakes).length === 0) {
    trainer.textContent = "Perfect accuracy! 🌟 Amazing typing!";
    return;
  }

  let msg = "You often mistyped: ";
  for (let key in mistakes) msg += `'${key}' (${mistakes[key]}x) `;

  trainer.innerHTML = `<p>${msg}</p><p>Practice text:</p>`;
  const letters = Object.keys(mistakes).join("");
  const practiceText = generatePracticeText(letters);
  trainer.innerHTML += `<p><em>${practiceText}</em></p>`;
}

function generatePracticeText(letters) {
  const words = ["sun", "star", "tree", "table", "stone", "street", "storm", "stay"];
  return words.filter(w => letters.split("").some(l => w.includes(l))).slice(0, 6).join(" ");
}

function saveSession(wpm, accuracy) {
  const sessions = JSON.parse(localStorage.getItem("typingStats")) || [];
  sessions.push({ wpm, accuracy });
  localStorage.setItem("typingStats", JSON.stringify(sessions));
}

function showProgress() {
  progressBars.innerHTML = "";
  const sessions = JSON.parse(localStorage.getItem("typingStats")) || [];
  const maxWpm = Math.max(...sessions.map(s => s.wpm), 1);

  sessions.forEach(s => {
    const bar = document.createElement("div");
    bar.classList.add("bar");
    bar.style.height = (s.wpm / maxWpm) * 100 + "%";
    progressBars.appendChild(bar);
  });
}

function launchConfetti() {
  for (let i = 0; i < 30; i++) {
    const confetti = document.createElement("div");
    confetti.classList.add("confetti");
    confetti.style.backgroundColor = `hsl(${Math.random() * 360}, 70%, 60%)`;
    confetti.style.left = Math.random() * 100 + "vw";
    confetti.style.setProperty("--x", Math.random() * 2 - 1);
    document.body.appendChild(confetti);

    setTimeout(() => confetti.remove(), 3000);
  }
}
