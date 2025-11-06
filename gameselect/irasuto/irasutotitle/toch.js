document.addEventListener("DOMContentLoaded", function () {
  const sound = document.getElementById('clickSound');
  const startButton = document.getElementById('startButton');
  const backButton = document.getElementById('backButton');
  function playSoundAndNavigate(event, href) {
    event.preventDefault();
    if (sound) {
      sound.currentTime = 0;
      sound.play().catch(e => {
        console.warn("サウンド再生エラー:", e);
        window.location.href = href;
        return;
      });
      setTimeout(() => {
        window.location.href = href;
      }, 300);
    } else {
      window.location.href = href;
    }
  }

  if (startButton) {
    startButton.addEventListener('click', function (event) {
      playSoundAndNavigate(event, this.href);
    });
  }

  if (backButton) {
    backButton.addEventListener('click', function (event) {
      playSoundAndNavigate(event, this.href);
    });
  }
});
