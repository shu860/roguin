document.addEventListener("DOMContentLoaded", function () {
  const sound = document.getElementById('clickSound');

  const startButton = document.getElementById('startButton');
  const backButton = document.getElementById('backButton');

  function playSoundAndNavigate(event, href) {
    event.preventDefault(); // すぐにページ遷移しないようにする

    if (sound) {
      sound.currentTime = 0;
      sound.play().catch(e => {
        // 再生できない場合でも遷移はする
        console.warn("サウンド再生エラー:", e);
        window.location.href = href;
        return;
      });

      // 音が鳴る時間だけ遅延してから遷移（例: 300ms）
      setTimeout(() => {
        window.location.href = href;
      }, 300);
    } else {
      // 音がないときは即遷移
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
