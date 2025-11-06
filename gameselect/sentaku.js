document.addEventListener("DOMContentLoaded", () => {
  const buttons = document.querySelectorAll(".button");
  const clickSound = document.getElementById("clickSound");
  const coinSound = document.getElementById("coinSound"); // coin.mp3のaudio要素

  buttons.forEach(button => {
    button.addEventListener("click", (e) => {
      e.preventDefault();
      const target = button.getAttribute("data-href");

      if (button.classList.contains("guide-btn")) {
        // ガイドボタンならcoinSound再生
        if (coinSound) {
          coinSound.currentTime = 0;
          coinSound.play();
        }
      } else {
        // それ以外のボタンはclickSound再生
        if (clickSound) {
          clickSound.currentTime = 0;
          clickSound.play();
        }
      }

      // クリック音の長さに合わせて遷移（ここは元の330msのまま）
      setTimeout(() => {
        window.location.href = target;
      }, 330);
    });
  });
});
