document.addEventListener("DOMContentLoaded", () => {
  const finalScoreElement = document.getElementById("final-score");
  const finalScore = localStorage.getItem("finalScore") || 0;
  finalScoreElement.textContent = finalScore;

  const clickSound = document.getElementById("clickSound");

  // すべてのリンク内ボタンを取得
  const linksWithButtons = document.querySelectorAll("a > button.button");

  linksWithButtons.forEach(button => {
    const link = button.parentElement;

    button.addEventListener("click", (e) => {
      e.preventDefault();            // 通常の遷移を止める
      clickSound.currentTime = 0;    // 音を先頭から再生
      clickSound.play();

      setTimeout(() => {
        window.location.href = link.href;
      }, 330);  // 300ms後に遷移（音の長さに合わせて調整）
    });
  });
});
