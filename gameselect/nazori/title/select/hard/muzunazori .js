document.addEventListener("DOMContentLoaded", () => {
  // ======= DOM取得 =======
  const timerElement = document.getElementById("timer");
  const scoreElement = document.getElementById("score");
  const imageContainer = document.getElementById("image-container");
  const gameContainer = document.getElementById("game-container");
  const endMessage = document.getElementById("end-message");
  const scoreSound = document.getElementById("score-sound");

  // ======= スタートオーバーレイ =======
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

  // ======= カウントダウン表示 =======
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

  // ======= iOS用サウンドアンロック =======
  const unlockSound = () => {
    scoreSound.play().then(() => { scoreSound.pause(); scoreSound.currentTime = 0; })
      .catch(e => console.log("iOSでサウンド再生ブロック:", e));
    window.removeEventListener('touchstart', unlockSound);
    window.removeEventListener('mousedown', unlockSound);
  };
  window.addEventListener('touchstart', unlockSound, { once: true });
  window.addEventListener('mousedown', unlockSound, { once: true });

  // ======= ゲーム変数 =======
  let score = 0, timer = 60, intervalId;
  let gameActive = false;
  const movableWidth = 80, movableHeight = 80;
  const marginTop = 0, marginLeft = 0, marginRight = 10, marginBottom = 10;
  let isPressed = false, isCursorOver = false;

  // ======= ゲーム画面サイズと移動範囲 =======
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

  // ======= タイマー =======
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

  // ======= サーバーにスコア保存 =======
  function saveScore(gameName, score) {
    const username = localStorage.getItem("username") || "ゲスト";
    const difficulty = "hard";
    if (username === "ゲスト") return;

    const baseURL = window.location.origin.includes("172.16.10.100")
      ? "http://172.16.10.100:5000"
      : window.location.origin;

    fetch(`${baseURL}/add_score`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, game_name: gameName, score, difficulty })
    })
      .then(res => res.json())
      .then(data => console.log("サーバーにスコア送信:", data.message))
      .catch(err => console.error("スコア保存エラー:", err));
  }

  function endGame() {
    gameActive = false;
    endMessage.style.visibility = "visible";
    localStorage.setItem("finalScore", Math.floor(score));
    saveScore("キャラクターなぞり", score);
    setTimeout(() => window.location.href = "muzuresult.html", 3500);
  }

  const keyName = "imageSelect_gameA_0";
let selectedImage = localStorage.getItem(keyName);

// 未選択 or sara画像 のときは b.png に変更
if (
  !selectedImage ||
  selectedImage === "null" ||
  selectedImage.trim() === "" ||
  selectedImage.includes("sara")
) {
  selectedImage = "b.png";
  localStorage.setItem(keyName, selectedImage);
  console.log("未選択またはsara画像検出 → b.png に変更");
}


  const selectedImageElement = document.createElement("img");
  selectedImageElement.src = selectedImage;
  selectedImageElement.classList.add("movable-image");
  selectedImageElement.draggable = false;
  imageContainer.appendChild(selectedImageElement);

  // ======= 固定画像配置 =======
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
    imageContainer.appendChild(img);
  });

  // ======= saraキャラクター作成 =======
  const sara1 = document.createElement("img");
  sara1.src = "sara.png";
  sara1.classList.add("movable-image", "sara-image");
  sara1.style.top = `${Math.random() * (maxY - minY) + minY}px`;
  sara1.style.left = `${Math.random() * (maxX - minX) + minX}px`;
  sara1.draggable = false;
  imageContainer.appendChild(sara1);

  const sara2 = document.createElement("img");
  sara2.src = "sara2.png";
  sara2.classList.add("movable-image", "sara-image");
  sara2.style.top = `${Math.random() * (maxY - minY) + minY}px`;
  sara2.style.left = `${Math.random() * (maxX - minX) + minX}px`;
  sara2.draggable = false;
  imageContainer.appendChild(sara2);

  // ======= 移動関数（ランダムスピード） =======
  function moveSaraCharacter(character) {
    if (!gameActive) return;
    let x = parseFloat(character.style.left) || minX;
    let y = parseFloat(character.style.top) || minY;
    let dx = (Math.random() * 3 + 1) * (Math.random() < 0.5 ? -1 : 1); // 1~4px
    let dy = (Math.random() * 2 + 1) * (Math.random() < 0.5 ? -1 : 1); // 1~3px

    function animate() {
      if (!gameActive) return;
      x += dx; y += dy;
      if (x < minX) { x = minX; dx *= -1; character.style.transform = "scaleX(-1)"; }
      else if (x > maxX) { x = maxX; dx *= -1; character.style.transform = "scaleX(1)"; }
      if (y < minY) { y = minY; dy *= -1; } else if (y > maxY) { y = maxY; dy *= -1; }
      character.style.left = `${x}px`; character.style.top = `${y}px`;
      requestAnimationFrame(animate);
    }
    animate();
  }

  // ======= overlap判定 & Z-index =======
  function isFullyHiddenByFixedImage(movable) {
    const r = movable.getBoundingClientRect();
    for (const img of document.querySelectorAll(".fixed-image")) {
      const fr = img.getBoundingClientRect();
      if (r.left >= fr.left && r.right <= fr.right && r.top >= fr.top && r.bottom <= fr.bottom) return true;
    }
    return false;
  }
  function updateZIndexByOverlap() {
    selectedImageElement.style.zIndex = isFullyHiddenByFixedImage(selectedImageElement) ? "0" : "2";
  }

  // ======= 選択画像イベント =======
  selectedImageElement.addEventListener("mousedown", e => { if (e.button === 0 || e.button === 2) { isPressed = true; startScoreSound(); } });
  selectedImageElement.addEventListener("mouseup", e => { if (e.button === 0 || e.button === 2) { isPressed = false; stopScoreSound(); } });
  selectedImageElement.addEventListener("mouseleave", () => { isPressed = false; isCursorOver = false; });
  selectedImageElement.addEventListener("mouseenter", () => { isCursorOver = true; });
  selectedImageElement.addEventListener("touchstart", e => { e.preventDefault(); isPressed = true; isCursorOver = true; startScoreSound(); }, { passive: false });
  selectedImageElement.addEventListener("touchend", () => { isPressed = false; isCursorOver = false; stopScoreSound(); });

  let soundLoopInterval;
  function startScoreSound() {
    if (!soundLoopInterval) {
      soundLoopInterval = setInterval(() => {
        if (!gameActive || !isPressed || !isCursorOver || isFullyHiddenByFixedImage(selectedImageElement)) return;
        score += 0.5;
        scoreElement.textContent = `スコア: ${Math.floor(score)}`;
        scoreSound.currentTime = 0;
        scoreSound.play().catch(() => { });
      }, 450);
    }
  }
  function stopScoreSound() { clearInterval(soundLoopInterval); soundLoopInterval = null; }

// ======= 選択画像自動移動（変則スピード） =======
function keepMovingImage() {
  let left = parseFloat(selectedImageElement.style.left) || minX;
  let top = parseFloat(selectedImageElement.style.top) || minY;

  // 初期ランダム角度とスピード
  let angle = Math.random() * 2 * Math.PI;
  let speedX = (Math.random() * 10 - 5); // -5 ~ +5 px/frame
  let speedY = (Math.random() * 6 - 3);  // -3 ~ +3 px/frame

  // 定期的に速度を変える
  function changeSpeedRandomly() {
    if (!gameActive) return;
    speedX = (Math.random() * 12 - 6); // -6 ~ +6 px/frame
    speedY = (Math.random() * 8 - 4);  // -4 ~ +4 px/frame
    setTimeout(changeSpeedRandomly, Math.random() * 1500 + 300); // 0.3~1.8秒ごとに変化
  }
  changeSpeedRandomly();

  function move() {
    if (!gameActive) return;

    left += speedX;
    top += speedY;

    // 壁に当たったら反転
    if (left <= minX) { left = minX; speedX *= -1; }
    if (left >= maxX) { left = maxX; speedX *= -1; }
    if (top <= minY) { top = minY; speedY *= -1; }
    if (top >= maxY) { top = maxY; speedY *= -1; }

    selectedImageElement.style.left = `${Math.max(minX, Math.min(left, maxX))}px`;
    selectedImageElement.style.top = `${Math.max(minY, Math.min(top, maxY))}px`;

    updateZIndexByOverlap();
    requestAnimationFrame(move);
  }

  move();
}


  // ======= リサイズ =======
  function onResize() {
    const s = updateMovableArea();
    minX = s.minX; maxX = s.maxX; minY = s.minY; maxY = s.maxY;
    [sara1, sara2].forEach(sara => {
      let left = parseFloat(sara.style.left) || minX;
      let top = parseFloat(sara.style.top) || minY;
      left = Math.max(minX, Math.min(left, maxX));
      top = Math.max(minY, Math.min(top, maxY));
      sara.style.left = `${left}px`; sara.style.top = `${top}px`;
      const w = Math.min(window.innerWidth * 0.08, 120);
      const h = Math.min(window.innerHeight * 0.08, 120);
      sara.style.width = `${w}px`; sara.style.height = `${h}px`;
    });
  }
  window.addEventListener('resize', onResize);
  onResize();

  // ======= ゲーム開始 =======
  function startGame() {
    gameActive = true;
    timer = 60;
    score = 0;
    timerElement.textContent = timer;
    scoreElement.textContent = `スコア: 0`;
    endMessage.style.visibility = "hidden";

    moveSaraCharacter(sara1);
    moveSaraCharacter(sara2);
    keepMovingImage();
    startTimer();
  }

  // ======= 3秒カウントダウン =======
  function startCountdown() {
    let count = 3;
    startOverlay.style.display = "none";
    countdownElement.style.display = "block";
    countdownElement.textContent = count;
    countdownElement.style.backgroundColor = "rgba(0, 0, 0, 0.7)";
    countdownElement.style.padding = "20px 40px";
    countdownElement.style.borderRadius = "15px";
    countdownElement.style.textShadow = "2px 2px 4px rgba(0,0,0,0.8)";

    const countdownInterval = setInterval(() => {
      count--;
      if (count > 0) countdownElement.textContent = count;
      else {
        clearInterval(countdownInterval);
        countdownElement.style.display = "none";
        startGame();
      }
    }, 1000);
  }

  startOverlay.addEventListener("click", startCountdown);
});
