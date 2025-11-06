document.addEventListener("DOMContentLoaded", () => {
  const timerElement = document.getElementById("timer");
  const scoreElement = document.getElementById("score");
  const imageContainer = document.getElementById("image-container");
  const gameContainer = document.getElementById("game-container");
  const endMessage = document.getElementById("end-message");
  const scoreSound = document.getElementById("score-sound");

  function loadSelectedImage(gameId) {
    const storagePrefix = "imageSelect";
    const keyName = `${storagePrefix}_${gameId}_0`;

    let selectedImage = localStorage.getItem(keyName);

    if (!selectedImage) {
      selectedImage = "sara.png";
      localStorage.setItem(keyName, selectedImage);
      console.log(`ローカルストレージにデフォルト画像を設定: ${selectedImage}`);
    } else {
      console.log(`ローカルストレージから画像を読み込み: ${selectedImage}`);
    }

    return selectedImage;
  }

  const startOverlay = document.createElement("div");
  startOverlay.id = "start-overlay";
  startOverlay.style.position = "absolute";
  startOverlay.style.top = "0";
  startOverlay.style.left = "0";
  startOverlay.style.width = "100%";
  startOverlay.style.height = "100%";
  startOverlay.style.backgroundColor = "rgba(0, 0, 0, 0.6)";
  startOverlay.style.color = "white";
  startOverlay.style.fontSize = "2em";
  startOverlay.style.display = "flex";
  startOverlay.style.justifyContent = "center";
  startOverlay.style.alignItems = "center";
  startOverlay.style.zIndex = "9999";
  startOverlay.style.cursor = "pointer";
  startOverlay.textContent = "画面をタップしてスタート";
  gameContainer.style.position = "relative";
  gameContainer.appendChild(startOverlay);

  const countdownElement = document.createElement("div");
  countdownElement.id = "countdown";
  countdownElement.style.position = "absolute";
  countdownElement.style.top = "50%";
  countdownElement.style.left = "50%";
  countdownElement.style.transform = "translate(-50%, -50%)";
  countdownElement.style.fontSize = "6em";
  countdownElement.style.color = "white";
  countdownElement.style.zIndex = "9999";
  countdownElement.style.display = "none";
  countdownElement.style.pointerEvents = "none";
  gameContainer.appendChild(countdownElement);

  scoreSound.volume = 0.3;

  const gameId = "gameA";

  const selectedImage = loadSelectedImage(gameId);

  const unlockSound = () => {
    scoreSound.play().then(() => {
      scoreSound.pause();
      scoreSound.currentTime = 0;
    }).catch((e) => {
      console.log("iOSでサウンド再生がブロックされました:", e);
    });
    window.removeEventListener('touchstart', unlockSound);
    window.removeEventListener('mousedown', unlockSound);
  };
  window.addEventListener('touchstart', unlockSound, { once: true });
  window.addEventListener('mousedown', unlockSound, { once: true });

  let score = 0;
  let timer = 60;
  let intervalId;
  let gameActive = false;

  const movableWidth = 80, movableHeight = 80;
  const marginTop = 0, marginLeft = 0, marginRight = 10, marginBottom = 10;

  function updateGameContainerSize() {
    const width = window.innerWidth * 0.9;
    const height = window.innerHeight * 0.8;
    gameContainer.style.width = `${width}px`;
    gameContainer.style.height = `${height}px`;
    return { width, height };
  }

  function updateMovableArea() {
    const { width, height } = updateGameContainerSize();
    return {
      minX: marginLeft,
      maxX: Math.min(width - movableWidth - marginRight, 1200 - movableWidth - marginRight),
      minY: marginTop,
      maxY: height - movableHeight - marginBottom
    };
  }

  let { minX, maxX, minY, maxY } = updateMovableArea();

  const selectedImageElement = document.createElement("img");
  selectedImageElement.src = selectedImage;
  selectedImageElement.classList.add("movable-image");
  selectedImageElement.draggable = false;
  selectedImageElement.style.top = `${Math.random() * (maxY - minY) + minY}px`;
  selectedImageElement.style.left = `${Math.random() * (maxX - minX) + minX}px`;
  selectedImageElement.addEventListener("dragstart", e => e.preventDefault());
  imageContainer.appendChild(selectedImageElement);

  const fixedImagesWithPosition = [
    { src: "tree1.png", top: 170, left: 180, width: 110, height: 110 },
    { src: "tree2.png", top: 380, left: 580, width: 110, height: 110 },
    { src: "house1.png", top: 150, left: 250, width: 600, height: 600 },
    { src: "house2.png", top: 350, left: 450, width: 600, height: 600 },
    { src: "house3.png", top: 300, left: 150, width: 180, height: 180 },
    { src: "house4.png", top: 100, left: 750, width: 180, height: 180 },
    { src: "house5.png", top: 350, left: 750, width: 200, height: 200 }
  ];

  fixedImagesWithPosition.forEach(({ src, top, left, width, height }) => {
    const img = document.createElement("img");
    img.src = src;
    img.classList.add("fixed-image");
    img.style.top = `${top}px`;
    img.style.left = `${left}px`;
    img.style.width = `${width}px`;
    img.style.height = `${height}px`;
    img.draggable = false;
    img.addEventListener("dragstart", e => e.preventDefault());
    imageContainer.appendChild(img);
  });

  const sara = document.createElement("img");
  sara.src = "sara.png";
  sara.classList.add("movable-image", "sara-image");
  sara.style.top = `${Math.random() * (maxY - minY) + minY}px`;
  sara.style.left = `${Math.random() * (maxX - minX) + minX}px`;
  sara.draggable = false;
  sara.addEventListener("dragstart", e => e.preventDefault());
  imageContainer.appendChild(sara);

  function moveSara() {
    if (!gameActive) return;
    let x = parseFloat(sara.style.left) || minX;
    let y = parseFloat(sara.style.top) || minY;
    let dx = 2.5 * (Math.random() < 0.5 ? -1 : 1);
    let dy = 1.5 * (Math.random() < 0.5 ? -1 : 1);

    function animate() {
      if (!gameActive) return;
      x += dx;
      y += dy;
      if (x < minX || x > maxX) dx *= -1;
      if (y < minY || y > maxY) dy *= -1;
      sara.style.left = `${x}px`;
      sara.style.top = `${y}px`;
      requestAnimationFrame(animate);
    }
    animate();
  }

  function isFullyHiddenByFixedImage(movable) {
    const movableRect = movable.getBoundingClientRect();
    const fixedImages = document.querySelectorAll(".fixed-image");
    for (let img of fixedImages) {
      const fixedRect = img.getBoundingClientRect();
      if (
        movableRect.left >= fixedRect.left &&
        movableRect.right <= fixedRect.right &&
        movableRect.top >= fixedRect.top &&
        movableRect.bottom <= fixedRect.bottom
      ) return true;
    }
    return false;
  }

  function updateZIndexByOverlap() {
    if (isFullyHiddenByFixedImage(selectedImageElement)) {
      selectedImageElement.style.zIndex = "0";
    } else {
      selectedImageElement.style.zIndex = "2";
    }
  }

  let isPressed = false, isCursorOver = false;
  let soundLoopInterval;

  function startScoreSound() {
    if (!soundLoopInterval) {
      soundLoopInterval = setInterval(() => {
        if (!gameActive || !isPressed || !isCursorOver || isFullyHiddenByFixedImage(selectedImageElement)) return;
        score += 0.5;
        scoreElement.textContent = `スコア: ${Math.floor(score)}`;
        scoreSound.currentTime = 0;
        scoreSound.play().catch(e => console.log("音再生エラー:", e));
      }, 450);
    }
  }

  function stopScoreSound() {
    clearInterval(soundLoopInterval);
    soundLoopInterval = null;
  }

  selectedImageElement.addEventListener("mousedown", e => {
    if (e.button === 0 || e.button === 2) {
      isPressed = true;
      startScoreSound();
    }
  });
  selectedImageElement.addEventListener("mouseup", e => {
    if (e.button === 0 || e.button === 2) {
      isPressed = false;
      stopScoreSound();
    }
  });
  selectedImageElement.addEventListener("mouseleave", () => {
    isPressed = false;
    isCursorOver = false;
  });
  selectedImageElement.addEventListener("mouseenter", () => {
    isCursorOver = true;
  });

  selectedImageElement.addEventListener("touchstart", e => {
    e.preventDefault();
    isPressed = true;
    isCursorOver = true;
    startScoreSound();
  }, { passive: false });

  selectedImageElement.addEventListener("touchend", () => {
    isPressed = false;
    isCursorOver = false;
    stopScoreSound();
  });

  function keepMovingImage() {
    let angle = Math.random() * 2 * Math.PI;
    let speed = 6;
    function move() {
      if (!gameActive) return;
      let left = parseFloat(selectedImageElement.style.left) || minX;
      let top = parseFloat(selectedImageElement.style.top) || minY;
      if (left <= minX || left >= maxX) angle = Math.random() * 2 * Math.PI;
      if (top <= minY || top >= maxY) angle = Math.random() * 2 * Math.PI;
      left += Math.cos(angle) * speed;
      top += Math.sin(angle) * speed;
      selectedImageElement.style.left = `${Math.max(minX, Math.min(left, maxX))}px`;
      selectedImageElement.style.top = `${Math.max(minY, Math.min(top, maxY))}px`;
      updateZIndexByOverlap();
      requestAnimationFrame(move);
    }
    move();
  }

  function onResize() {
    const sizes = updateMovableArea();
    minX = sizes.minX;
    maxX = sizes.maxX;
    minY = sizes.minY;
    maxY = sizes.maxY;
  }
  window.addEventListener('resize', onResize);

  function startTimer() {
    intervalId = setInterval(() => {
      if (!gameActive) return;
      timer--;
      timerElement.textContent = timer;
      if (timer === 0) {
        clearInterval(intervalId);
        endGame();
      }
    }, 1000);
  }

  // サーバーにスコアを保存する関数
  function saveScore(gameName, score) {
    const username = localStorage.getItem("username") || "ゲスト";
    const difficulty = "normal";

    if (username === "ゲスト") {
      console.log("ゲストはスコア保存されません");
      return;
    }

    const baseURL = window.location.origin.includes("172.16.10.100")
      ? "http://172.16.10.100:5000"
      : window.location.origin;

    fetch(`${baseURL}/add_score`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username,
        game_name: gameName,
        score,
        difficulty
      })
    })
      .then(res => res.json())
      .then(data => console.log("サーバーにスコア送信:", data.message))
      .catch(err => console.error("スコア保存エラー:", err));
  }

  function endGame() {
    gameActive = false;
    endMessage.style.visibility = "visible";
    setTimeout(() => {
      localStorage.setItem("finalScore", Math.floor(score));
      saveScore("キャラクターなぞり", score);
      window.location.href = "futuresult.html";
    }, 3500);
  }

  function startGame() {
    if (gameActive) return;
    gameActive = true;
    keepMovingImage();
    moveSara();
    startTimer();
    startOverlay.style.display = "none";
  }

  startOverlay.addEventListener("click", () => {
    if (!gameActive) { 
      startCountdown();
    }
  });
  startOverlay.addEventListener("touchstart", e => {
    e.preventDefault();
    if (!gameActive) {
      startCountdown();
    }
  }, { passive: false });

  function startCountdown() {
    let count = 3;
    gameActive = true;
    startOverlay.style.display = "none";
    countdownElement.style.display = "block";
    countdownElement.textContent = count;
    countdownElement.style.backgroundColor = "rgba(0, 0, 0, 0.7)";
    countdownElement.style.padding = "20px 40px";
    countdownElement.style.borderRadius = "15px";
    countdownElement.style.textShadow = "2px 2px 4px rgba(0,0,0,0.8)";
    countdownElement.style.zIndex = "10000";

    const countdownInterval = setInterval(() => {
      count--;
      if (count > 0) {
        countdownElement.textContent = count;
      } else {
        clearInterval(countdownInterval);
        countdownElement.style.display = "none";
        startGame();
      }
    }, 1000);
  }

  function startGame() {
    console.log("?? ゲームスタート");
    keepMovingImage();
    moveSara();
    startTimer();
  }
});
