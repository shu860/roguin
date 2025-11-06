const gameBox = document.getElementById("game-box");
const scoreDisplay = document.getElementById("score");
const timeDisplay = document.getElementById("time");
const instructions = document.getElementById("instructions");
const countdownEl = document.getElementById("countdown");

const clickSound = document.getElementById("click-sound");
const explosionSound = document.getElementById("explosion-sound");
const bgmAudio = document.getElementById("bgm");

applyMuteState();

function getMuteState() {
  return localStorage.getItem('isMuted') === 'true';
}

function applyMuteState() {
  const muted = getMuteState();

  if (muted) {
    bgmAudio.pause();
    bgmAudio.currentTime = 0;
  } else {
    bgmAudio.play().catch(() => {
      console.log("BGM再生にはユーザー操作が必要です。");
    });
  }
}


clickSound.volume = 0.3;
explosionSound.volume = 0.3;
bgmAudio.volume = 0.3;

let score = 0;
let gameInterval;
let timeLeft = 30;
let previousQuadrant = null;

document.addEventListener("dblclick", (e) => e.preventDefault(), { passive: false });

function playClickSound() {
  clickSound.currentTime = 0;
  clickSound.play();
}

function playExplosionSound() {
  explosionSound.currentTime = 0;
  explosionSound.play();
}

let previousX = null;
let previousY = null;

function createImage() {
  const goodImages = [];
  for (let i = 0; i < 4; i++) {
    const imgData = localStorage.getItem(`selectedImage${i}`);
    if (imgData) goodImages.push(imgData);
  }

  if (goodImages.length === 0) {
    goodImages.push("png/b.png");
  }

  const badImageUrl = "png/bonb2.png";
  const superBonusImageUrl = "png/goldpig.png";
  const superPenaltyImageUrl = "png/badpoint.png";

  const rand = Math.random();

  const img = document.createElement("img");
  let imgType = "good";

  if (rand < 0.05) {
    img.src = superBonusImageUrl;
    imgType = "superBonus";
    img.classList.add("super-bonus-image");
  } else if (rand < 0.10) {
    img.src = superPenaltyImageUrl;
    imgType = "superPenalty";
    img.classList.add("super-penalty-image");
  } else if (rand < 0.30) {
    img.src = badImageUrl;
    imgType = "bad";
    img.classList.add("bad-image");
  } else {
    const randIndex = Math.floor(Math.random() * goodImages.length);
    img.src = goodImages[randIndex];
    imgType = "good";
  }

  img.classList.add("image");

  const size = gameBox.clientWidth * 0.15;
  const maxX = gameBox.clientWidth - size;
  const maxY = gameBox.clientHeight - size;

  const quadrantWidth = gameBox.clientWidth / 2;
  const quadrantHeight = gameBox.clientHeight / 2;

  const quadrants = [0, 1, 2, 3];
  const availableQuadrants = quadrants.filter(q => q !== previousQuadrant);
  const selectedQuadrant = availableQuadrants[Math.floor(Math.random() * availableQuadrants.length)];
  previousQuadrant = selectedQuadrant;

  let xMin, xMax, yMin, yMax;
  switch (selectedQuadrant) {
    case 0:
      xMin = 0;
      xMax = quadrantWidth - size;
      yMin = 0;
      yMax = quadrantHeight - size;
      break;
    case 1:
      xMin = quadrantWidth;
      xMax = maxX;
      yMin = 0;
      yMax = quadrantHeight - size;
      break;
    case 2:
      xMin = 0;
      xMax = quadrantWidth - size;
      yMin = quadrantHeight;
      yMax = maxY;
      break;
    case 3:
      xMin = quadrantWidth;
      xMax = maxX;
      yMin = quadrantHeight;
      yMax = maxY;
      break;
  }

  const x = Math.random() * (xMax - xMin) + xMin;
  const y = Math.random() * (yMax - yMin) + yMin;

  img.style.position = "absolute";
  img.style.left = `${x}px`;
  img.style.top = `${y}px`;
  img.style.width = `${size}px`;
  img.style.height = `${size}px`;
  img.style.zIndex = 10;

  img.clicked = false;

  function handleClick(e) {
    e.preventDefault();
    if (img.clicked) return;
    img.clicked = true;

    const ripple = document.createElement("div");
    ripple.className = "tap-effect-ripple";

    const rect = gameBox.getBoundingClientRect();

    let clientX, clientY;
    if (e.touches && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    ripple.style.left = `${clientX - rect.left - 40}px`;
    ripple.style.top = `${clientY - rect.top - 40}px`;

    gameBox.appendChild(ripple);
    setTimeout(() => ripple.remove(), 500);

    if (imgType === "bad") {
      if (score > 0) score -= 2;
      playExplosionSound();
      img.classList.add("explode");
    } else if (imgType === "superBonus") {
      const bonus = Math.floor(Math.random() * 11) + 30;
      score += bonus;
      playClickSound();
      img.classList.add("soft-fade");
    } else if (imgType === "superPenalty") {
      const penalty = Math.floor(Math.random() * 11) + 30;
      score -= penalty;
      playExplosionSound();
      img.classList.add("explode");
    } else {
      score += 2;
      playClickSound();
      img.classList.add("soft-fade");
    }

    if (score < 0) score = 0;
    scoreDisplay.textContent = `スコア: ${score}`;

    img.addEventListener("animationend", () => {
      img.remove();
    }, { once: true });
  }

  img.addEventListener("click", handleClick);
  img.addEventListener("touchstart", handleClick, { passive: false });
  img.addEventListener("dragstart", (e) => e.preventDefault());
  img.addEventListener("mousedown", (e) => e.preventDefault());

  gameBox.appendChild(img);

  setTimeout(() => {
    img.style.opacity = 0;
    setTimeout(() => img.remove(), 1000);
  }, 1200); 
}

function startTimer() {
  timeLeft = 30;
  timeDisplay.textContent = `残り時間: ${timeLeft}`;
  const timer = setInterval(() => {
    timeLeft--;
    timeDisplay.textContent = `残り時間: ${timeLeft}`;

    if (timeLeft <= 5) {
      timeDisplay.style.color = "#e53935";
      timeDisplay.style.fontSize = "32px";
      timeDisplay.style.animation = "shake 0.2s infinite";
    }

    if (timeLeft <= 0) {
      clearInterval(timer);
      clearInterval(gameInterval);
      endGame();
    }
  }, 1000);
}

function saveScore(gameName, score) {
  const username = localStorage.getItem("username") || "ゲスト";
  const difficulty = "hard";

  if (username === "ゲスト") {
    console.log("ゲストはスコア保存されません");
    return;
  }

  const protocol = window.location.protocol;
  const host = window.location.hostname;
  let url = "";

  if (host.startsWith("172.") || host === "localhost" || host === "127.0.0.1") {
    url = `${protocol}//${host}:5000/add_score`;
  } else {
    url = `${protocol}//${host}/add_score`;
  }

  fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      username: username,
      game_name: gameName,
      score: score,
      difficulty: difficulty
    })
  })
    .then(res => {
      if (!res.ok) throw new Error("サーバーエラー");
      return res.json();
    })
    .then(data => {
      console.log("サーバーにスコア送信:", data.message);
    })
    .catch(err => {
      console.error("スコア保存エラー:", err);
      alert('サーバーに接続できませんでした');
    });
}



function endGame() {
  document.querySelectorAll(".image").forEach(img => img.remove());

  const message = document.createElement("div");
  message.id = "game-over-message";
  message.textContent = "おしまい！";
  Object.assign(message.style, {
    position: "fixed",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    fontSize: "60px",
    fontWeight: "bold",
    color: "#FFEB3B",
    backgroundColor: "#FF5722",
    padding: "30px 60px",
    borderRadius: "20px",
    textAlign: "center",
    zIndex: "1000",
    boxShadow: "0px 4px 20px rgba(0, 0, 0, 0.3)",
    fontFamily: "'Comic Sans MS', cursive, sans-serif",
    animation: "fadeIn 1s ease-out",
    whiteSpace: "nowrap"
  });

  gameBox.appendChild(message);

  localStorage.setItem("finalScore", score);
  console.log("ローカルスコア保存:", score);

  saveScore("イラストタッチ", score);

  setTimeout(() => {
    window.location.href = "result.htm";
  }, 5000);
}

function startGame() {
  applyMuteState(); 

  score = 0;
  scoreDisplay.textContent = `スコア: ${score}`;
  timeLeft = 30;
  timeDisplay.textContent = `残り時間: ${timeLeft}`;
  startTimer();
  gameInterval = setInterval(createImage, 750);

  if (bgmAudio) {
    bgmAudio.play().catch(() => {
      console.log("BGM再生にはユーザー操作が必要です。");
    });
  }
}

window.onload = () => {
  document.body.style.backgroundImage = `url('${bgUrl}')`;
  applyMuteState();
};


  instructions.style.display = "flex";

  instructions.addEventListener("click", () => {
  const countdown = document.getElementById("countdown");
  let count = 3;

  countdown.textContent = count;
  countdown.classList.add("countdown-animate");

  const countdownInterval = setInterval(() => {
    count--;
    if (count > 0) {
      countdown.textContent = count;

      countdown.classList.remove("countdown-animate");
      void countdown.offsetWidth;
      countdown.classList.add("countdown-animate");
    } else {
      clearInterval(countdownInterval);
      instructions.style.display = "none";
      startGame();
    }
  }, 1000);
}, { once: true });
