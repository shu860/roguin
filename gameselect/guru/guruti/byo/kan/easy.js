document.addEventListener("DOMContentLoaded", () => {
  const image = document.querySelector('.moving-image');
  const illustration = image;
  const timerElement = document.getElementById('timer');
  const overlay = document.getElementById('overlay');
  const message = document.getElementById('message');
  const tapMessage = document.getElementById('tapMessage');
  const deleteBtn = document.getElementById('deleteImage');
  const bgm = document.getElementById('bgm');

  let timeLeft = 15;
  let currentX = 100;
  let currentY = 100;
  let targetX = 200;
  let targetY = 200;
  let speed = 1;
  let speedDirection = 1;
  let speedChangeTimestamp = 0;
  let angleForCurve = 0;
  let score = 0;
  let isTouching = false;
  let touchStartTime = null;
  let scoreInterval;

  // 初期画像設定
  let selectedImage = localStorage.getItem('gameA_selectedImage0') || "b.png";
  image.style.backgroundImage = `url(${selectedImage})`;

  if (deleteBtn) {
    deleteBtn.addEventListener('click', () => {
      localStorage.removeItem('gameA_selectedImage0');
      image.style.backgroundImage = 'url(b.png)';
      localStorage.setItem('gameA_selectedImage0', 'b.png');
    });
  }

  timerElement.textContent = timeLeft;

  // 目標位置セット
  function setNewTargetPosition() {
    const maxX = window.innerWidth - image.offsetWidth;
    const maxY = window.innerHeight - image.offsetHeight;
    targetX = Math.random() * maxX;
    targetY = Math.random() * maxY;
  }

  // 画像移動
  function moveSmoothly(timestamp) {
    if (!timestamp) timestamp = performance.now();
    const dx = targetX - currentX;
    const dy = targetY - currentY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (!speedChangeTimestamp) speedChangeTimestamp = timestamp;
    if (timestamp - speedChangeTimestamp > 3000) {
      speedDirection = -speedDirection;
      speedChangeTimestamp = timestamp;
    }

    speed += 0.05 * speedDirection;
    if (speed > 6) speed = 6;
    if (speed < 4) speed = 4;

    if (distance < speed) {
      setNewTargetPosition();
    } else {
      currentX += (dx / distance) * speed;
      currentY += (dy / distance) * speed;
    }

    angleForCurve += 0.02;
    const curveX = Math.cos(angleForCurve) * 50;
    const curveY = Math.sin(angleForCurve) * 50;

    image.style.left = `${currentX + curveX}px`;
    image.style.top = `${currentY + curveY}px`;

    requestAnimationFrame(moveSmoothly);
  }

  // スコアカウント
  function startScoreCounting() {
    scoreInterval = setInterval(() => {
      if (isTouching) {
        if (!touchStartTime) {
          touchStartTime = Date.now();
        } else if (Date.now() - touchStartTime >= 1000) {
          score += 1; // 1秒長押しで1ポイント
          console.log("スコア:", score);
          touchStartTime = Date.now();
        }
      } else {
        touchStartTime = null;
      }
    }, 50);
  }

  // 入力セットアップ
  function setupInput() {
    if (!illustration) return;

    // タッチ
    illustration.addEventListener('touchstart', () => { isTouching = true; });
    illustration.addEventListener('touchend', () => { isTouching = false; });

    // マウス（視線代用）
    illustration.addEventListener('mouseenter', () => { isTouching = true; });
    illustration.addEventListener('mouseleave', () => { isTouching = false; });

    startScoreCounting();
  }

  // ベースURL
  const baseURL = window.location.origin.includes("172.16.10.100")
    ? "http://172.16.10.100:5000"
    : window.location.origin;

  // スコア送信関数（Promise対応）
  function saveScore(gameName, score) {
    const username = localStorage.getItem("username") || "ゲスト";
    const difficulty = "easy";

    if (username === "ゲスト") {
      console.log("ゲストはスコア保存されません");
      return Promise.resolve(); // ゲストでも次に進める
    }

    return fetch(`${baseURL}/add_score`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: username,
        game_name: gameName,
        score: score,
        difficulty: difficulty
      })
    })
      .then(res => res.json())
      .then(data => {
        console.log("サーバーにスコア送信:", data.message);
      })
      .catch(err => {
        console.error("スコア保存エラー:", err);
      });
  }

  // タイマー
  function startTimer() {
    const timer = setInterval(() => {
      timeLeft--;
      timerElement.textContent = timeLeft;

      if (timeLeft <= 0) {
        clearInterval(timer);
        clearInterval(scoreInterval);
        localStorage.setItem('score', score);

        if (bgm) {
          bgm.pause();
          bgm.currentTime = 0;
        }

        // ★ スコア送信が終わってからリザルトへ
        saveScore("ぐるぐるアイ", score).then(() => {
          window.location.href = "ri/result.htm";
        });
      }
    }, 1000);
  }

  // ゲーム開始
  function startGame() {
    setNewTargetPosition();
    requestAnimationFrame(moveSmoothly);
    startTimer();
  }

  // カウントダウン
  function startCountdownAndGame() {
    let count = 3;
    const countdown = () => {
      if (count > 0) {
        message.innerHTML = `<p>${count}</p>`;
        count--;
        setTimeout(countdown, 1000);
      } else {
        overlay.style.display = 'none';
        startGame();
      }
    };
    countdown();
  }

  // ゲーム開始操作
  if (overlay) {
    overlay.addEventListener('click', () => {
      if (tapMessage) tapMessage.style.display = 'none';
      if (bgm) {
        bgm.volume = 0.3;
        bgm.play().catch(() => console.log("BGM再生にはユーザー操作が必要"));
      }
      startCountdownAndGame();
      setupInput();
    }, { once: true });
  }
});
