// ==============================
// 神経衰弱ゲーム JS（スタートボタン対応版）
// ==============================
document.addEventListener('DOMContentLoaded', () => {

  const container = document.querySelector('.card-container');
  const timerDisplay = document.getElementById('timer');
  const scoreDisplay = document.getElementById('score');
  const countdownDisplay = document.getElementById('countdown');
  const startBtn = document.getElementById('start-btn');
  const bgm = document.getElementById('bgm');

  let flippedCards = [];
  let matchedCount = 0;
  let lockBoard = true;
  let timeLimit = 50;
  let timerInterval = null;
  let timeLeft = timeLimit;
  const countdownSeconds = 3;

  // ==============================
  // スタートボタン押下でBGM再生＆ゲーム開始
  // ==============================
  startBtn.addEventListener('click', () => {
    startBtn.style.display = 'none'; // ボタンを隠す

    // 🎵 BGMフェードイン再生
    bgm.volume = 0;
    bgm.play().then(() => {
      let v = 0;
      const fade = setInterval(() => {
        v += 0.05;
        bgm.volume = v;
        if (v >= 1) clearInterval(fade);
      }, 200);
    }).catch(err => console.warn('BGM再生失敗:', err));

    // ゲーム開始
    setupCards();
  });

  // ==============================
  // 保存画像を取得
  // ==============================
  function getSavedImages(gameId = "gameA") {
    const images = [];
    const maxImages = 4;
    for (let i = 0; i < maxImages; i++) {
      const data = localStorage.getItem(`selectedImage_${gameId}_${i}`);
      if (data) images.push(data);
    }
    return images;
  }

  // ==============================
  // 配列シャッフル
  // ==============================
  function shuffle(array) {
    let currentIndex = array.length, randomIndex;
    while (currentIndex !== 0) {
      randomIndex = Math.floor(Math.random() * currentIndex);
      currentIndex--;
      [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
    }
    return array;
  }

  // ==============================
  // カード作成・配置
  // ==============================
  function setupCards() {
    const savedImages = getSavedImages("gameA"); 
    const symbolPairs = ['♧','♠','♦','♥','★','☆'];
    const symbolCount = 6 - savedImages.length;
    const selectedSymbols = symbolPairs.slice(0, symbolCount);
    const cardValues = [...savedImages, ...selectedSymbols];
    const cards = [...cardValues, ...cardValues];
    shuffle(cards);

    container.innerHTML = '';
    matchedCount = 0;
    timeLeft = timeLimit;
    updateScoreDisplay(cards.length / 2);
    updateTimerDisplay();
    countdownDisplay.textContent = '';
    lockBoard = true;

    cards.forEach(value => {
      const card = document.createElement('div');
      card.classList.add('card');
      card.dataset.value = value;

      let frontContent = '';
      if (value.startsWith('data:image/')) {
        frontContent = `<img src="${value}" alt="画像">`;
      } else {
        frontContent = value;
      }

      card.innerHTML = `
        <div class="front">${frontContent}</div>
        <div class="back">？</div>
      `;

      card.addEventListener('click', () => flipCard(card));
      container.appendChild(card);
    });

    startCountdown();
    setupCards.cards = cards;
  }

  // ==============================
  // カウントダウン（暗記タイムあり）
  // ==============================
  function startCountdown() {
    let count = countdownSeconds;
    countdownDisplay.innerHTML = `<ruby>開始<rt>かいし</rt></ruby>まで ${count} <ruby>秒<rt>びょう</rt></ruby>`;

    const countdownInterval = setInterval(() => {
      count--;
      if (count > 0) {
        countdownDisplay.innerHTML = `<ruby>開始<rt>かいし</rt></ruby>まで ${count} <ruby>秒<rt>びょう</rt></ruby>`;
      } else {
        clearInterval(countdownInterval);
        countdownDisplay.innerHTML = '<ruby>暗記<rt>あんき</rt></ruby>タイム！';

        const allCards = document.querySelectorAll('.card');
        allCards.forEach(card => card.classList.add('is-flipped'));

        setTimeout(() => {
          allCards.forEach(card => card.classList.remove('is-flipped'));
          countdownDisplay.textContent = '';
          lockBoard = false;
          startTimer();
        }, 5000);
      }
    }, 1000);
  }

  // ==============================
  // タイマー
  // ==============================
  function startTimer() {
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(() => {
      timeLeft--;
      updateTimerDisplay();
      if (timeLeft <= 0) {
        clearInterval(timerInterval);
        endGame();
      }
    }, 1000);
  }

  function updateTimerDisplay() {
    timerDisplay.innerHTML = `<ruby>残<rt>のこ</rt></ruby>り<ruby>時間<rt>じかん</rt></ruby>: ${timeLeft} <ruby>秒<rt>びょう</rt></ruby>`;
  }

  function updateScoreDisplay(totalPairs) {
    scoreDisplay.innerHTML = `ペア<ruby>数<rt>すう</rt></ruby>: ${matchedCount / 2} / ${totalPairs}`;
  }

  // ==============================
  // カード反転処理
  // ==============================
  function flipCard(card) {
    if (lockBoard) return;
    if (flippedCards.includes(card)) return;
    if (card.classList.contains('is-flipped')) return;

    const flipSound = document.getElementById('flip-sound');
    flipSound.currentTime = 0;
    flipSound.play();

    card.classList.add('is-flipped');
    flippedCards.push(card);

    if (flippedCards.length === 2) {
      checkMatch();
    }
  }

  // 一致判定
  function checkMatch() {
    lockBoard = true;
    const [card1, card2] = flippedCards;
    if (card1.dataset.value === card2.dataset.value) {
      matchedCount += 2;
      updateScoreDisplay(setupCards.cards.length / 2);
      flippedCards = [];
      if (matchedCount === setupCards.cards.length) {
        clearInterval(timerInterval);
        setTimeout(() => endGame(), 1000);
      } else {
        lockBoard = false;
      }
    } else {
      setTimeout(() => {
        card1.classList.remove('is-flipped');
        card2.classList.remove('is-flipped');
        flippedCards = [];
        lockBoard = false;
      }, 500);
    }
  }

  // ==============================
  // スコア送信
  // ==============================
  function saveScore(gameName, score) {
    const username = localStorage.getItem("username") || "ゲスト";
    const difficulty = "easy";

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

  // ==============================
  // ゲーム終了処理
  // ==============================
  function endGame() {
    lockBoard = true;
    const totalCards = setupCards.cards.length;
    const totalPairs = totalCards / 2;
    const cleared = matchedCount === totalCards;
    const timeUsed = timeLimit - timeLeft;
    const matchedPairs = matchedCount / 2;

    const comment = document.getElementById('comment');

    if (cleared) {
      comment.innerHTML = 'おめでとう！すべてのペアを<ruby>見<rt>み</rt></ruby>つけました！';
    } else if (matchedPairs >= 3) {
      comment.innerHTML = '<ruby>惜<rt>お</rt></ruby>しかった！<ruby>次<rt>つぎ</rt></ruby>こそいけるよ！';
    } else if (matchedPairs >= 2) {
      comment.innerHTML = 'いい<ruby>感<rt>かん</rt></ruby>じ！あともう<ruby>少<rt>すこ</rt></ruby>しだよ！';
    } else if (matchedPairs >= 1) {
      comment.innerHTML = 'まずまずのスタート！';
    } else {
      comment.innerHTML = 'まずは<ruby>挑戦<rt>ちょうせん</rt></ruby>あるのみ！';
    }

    localStorage.setItem('result_cleared', cleared);
    localStorage.setItem('result_timeUsed', timeUsed);
    localStorage.setItem('result_matchedCount', matchedCount);
    localStorage.setItem('result_comment', comment.innerHTML);

    // スコア送信
    saveScore("神経衰弱", timeUsed);

    if (!cleared) {
      const allCards = document.querySelectorAll('.card');
      allCards.forEach(card => card.classList.add('is-flipped'));
      countdownDisplay.innerHTML = '<ruby>答<rt>こた</rt></ruby>え<ruby>合<rt>あ</rt></ruby>わせ<ruby>中<rt>ちゅう</rt></ruby>...';
      setTimeout(() => { window.location.href = "rizaruto.htm"; }, 3000);
    } else {
      setTimeout(() => { window.location.href = "rizaruto.htm"; }, 500);
    }
  }

});
