// ==============================
// 神経衰弱ゲーム（対戦モード版）
// ==============================
document.addEventListener('DOMContentLoaded', () => {

  const container = document.querySelector('.card-container');
  const scoreDisplay = document.getElementById('score');
  const countdownDisplay = document.getElementById('countdown');
  const commentDisplay = document.getElementById('comment');

  const bgm = document.getElementById('bgm');
  const flipSound = document.getElementById('flip-sound');

  // プレイヤー情報
  let currentPlayer = 1; // 1 or 2
  let playerScores = { 1: 0, 2: 0 };

  let flippedCards = [];
  let matchedCount = 0;
  let lockBoard = true;

  const countdownSeconds = 3;

  // BGMを最初のクリックで再生
  document.body.addEventListener('click', () => {
    if (bgm.paused) bgm.play().catch(e => console.warn('BGM再生失敗:', e));
  }, { once: true });

  // ゲームに使用する画像をlocalStorageから取得（必要に応じて）
  function getSavedImages(gameId = "gameA") {
    const images = [];
    const maxImages = 4;
    for (let i = 0; i < maxImages; i++) {
      const data = localStorage.getItem(`selectedImage_${gameId}_${i}`);
      if (data) images.push(data);
    }
    return images;
  }

  // 配列シャッフル関数
  function shuffle(array) {
    let currentIndex = array.length, randomIndex;
    while (currentIndex !== 0) {
      randomIndex = Math.floor(Math.random() * currentIndex);
      currentIndex--;
      [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
    }
    return array;
  }

  // カードを作成・配置
  function setupCards() {
    const savedImages = getSavedImages("gameA"); // ゲームA専用画像
    const symbolPairs = ['♣','♠','♦','♥','★','♜','🎜','☂','⌘','☃'];
    const symbolCount = 10 - savedImages.length;
    const selectedSymbols = symbolPairs.slice(0, symbolCount);
    const cardValues = [...savedImages, ...selectedSymbols];
    const cards = [...cardValues, ...cardValues];
    shuffle(cards);

    container.innerHTML = '';
    matchedCount = 0;
    flippedCards = [];
    playerScores = { 1: 0, 2: 0 };
    currentPlayer = 1;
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

    // ここでカード配列をグローバル保持
    setupCards.cards = cards;

    updateScoreDisplay();
    startCountdown();
  }

  // カウントダウン表示（暗記タイムは削除）
  function startCountdown() {
    let count = countdownSeconds;
    countdownDisplay.innerHTML = `<ruby>開始<rt>かいし</rt></ruby>まで ${count} <ruby>秒<rt>びょう</rt></ruby>`;

    const countdownInterval = setInterval(() => {
      count--;
      if (count > 0) {
        countdownDisplay.innerHTML = `<ruby>開始<rt>かいし</rt></ruby>まで ${count} <ruby>秒<rt>びょう</rt></ruby>`;
      } else {
        clearInterval(countdownInterval);
        countdownDisplay.textContent = '';

        // 暗記タイムはなし → すぐゲーム開始可能に
        lockBoard = false;
      }
    }, 1000);
  }

  // スコアと現在のターン表示更新
  function updateScoreDisplay() {
    const player1Color = '#007bff';  // 青
    const player2Color = '#ff6600';  // オレンジ
    const turnColor = '#e6e6fa';     // 緑

    scoreDisplay.innerHTML = `
      <span style="color: ${player1Color}; font-weight: bold;">プレイヤー1: ${playerScores[1]} ペア</span>
      &nbsp;&nbsp;|&nbsp;&nbsp;
      <span style="color: ${player2Color}; font-weight: bold;">プレイヤー2: ${playerScores[2]} ペア</span><br />
      現在のターン: 
      <span style="color: ${turnColor}; font-weight: bold;">プレイヤー${currentPlayer}</span>
    `;
  }

  // カードをめくる処理
  function flipCard(card) {
    if (lockBoard) return;
    if (flippedCards.includes(card)) return;
    if (card.classList.contains('is-flipped')) return;

    flipSound.currentTime = 0;
    flipSound.play();

    card.classList.add('is-flipped');
    flippedCards.push(card);

    if (flippedCards.length === 2) {
      lockBoard = true;
      setTimeout(checkMatch, 800);
    }
  }

  // ペア判定
  function checkMatch() {
    
    const [card1, card2] = flippedCards;
    if (card1.dataset.value === card2.dataset.value) {
      // ペアが揃った
      playerScores[currentPlayer]++;
      matchedCount += 2;
      commentDisplay.textContent = `プレイヤー${currentPlayer}がペアを見つけた！もう一度ターン。`;
      updateScoreDisplay();
      flippedCards = [];
      lockBoard = false;

      // 全カード揃ったらゲーム終了
      if (matchedCount === setupCards.cards.length) {
        setTimeout(endGame, 1000);
      }

    } else {
      // ペアが揃わなかった
      commentDisplay.textContent = `プレイヤー${currentPlayer}のターンは終了。相手のターンに交代。`;
      setTimeout(() => {
        card1.classList.remove('is-flipped');
        card2.classList.remove('is-flipped');
        flippedCards = [];

        // ターン交代
        currentPlayer = currentPlayer === 1 ? 2 : 1;
        updateScoreDisplay();
        commentDisplay.textContent = '';
        lockBoard = false;
      }, 1000);
    }
  }

  // ゲーム終了処理
  function endGame() {
  lockBoard = true;

  let winnerText = '';
  if (playerScores[1] > playerScores[2]) {
    winnerText = "プレイヤー1の勝ち！🎉";
  } else if (playerScores[2] > playerScores[1]) {
    winnerText = "プレイヤー2の勝ち！🎉";
  } else {
    winnerText = "引き分け！";
  }

  // スコアと勝者をlocalStorageに保存
  localStorage.setItem('player1Score', playerScores[1]);
  localStorage.setItem('player2Score', playerScores[2]);
  localStorage.setItem('winner', winnerText);

  // BGM停止
  if (!bgm.paused) bgm.pause();

  // result.htmlへ遷移
  window.location.href = 'trizaruto.htm';
}
  

  // setupCards内で使うcards配列をグローバル保持
  setupCards.cards = [];

  // ゲーム開始
  setupCards();

});
