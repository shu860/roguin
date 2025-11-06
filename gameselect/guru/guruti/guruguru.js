window.addEventListener('DOMContentLoaded', () => {
  const clickSound = document.getElementById("clickSound");

  // 戻るボタンのクリック音 + 遅延遷移
  const backButton = document.getElementById("backButton");
  if (backButton) {
    backButton.addEventListener("click", (e) => {
      e.preventDefault();  // ページ遷移を止める
      clickSound.currentTime = 0;
      clickSound.play();

      setTimeout(() => {
        const href = backButton.href;
        if (href) {
          window.location.href = href;
        }
      }, 330); // 音の長さに合わせて調整
    });
  }

  // 決定ボタンのクリック音（ゲーム開始）
  const confirmBtn = document.getElementById("confirmBtn");
  if (confirmBtn) {
    confirmBtn.addEventListener("click", (e) => {
      e.preventDefault();
      clickSound.currentTime = 0;
      clickSound.play();

      setTimeout(() => {
        const href = confirmBtn.closest("a")?.href;
        if (href) {
          window.location.href = href;
        }
      }, 330);
    });
  }
});
