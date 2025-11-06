document.addEventListener('DOMContentLoaded', () => {
  const muteToggle = document.getElementById('muteToggle');

  // 初期状態を取得
  let isMuted = localStorage.getItem('isMuted') === 'true';

  // アイコン初期表示
  updateIcon();

  // アイコンクリックで状態切り替え
  muteToggle.addEventListener('click', () => {
    isMuted = !isMuted;
    localStorage.setItem('isMuted', isMuted);
    updateIcon();
  });

  // アイコン画像を切り替える関数
  function updateIcon() {
    muteToggle.src = isMuted ? 'sound-on.png' : 'sound-off.png';
    muteToggle.alt = isMuted ? 'ミュート中' : 'ミュート解除';
  }
});
