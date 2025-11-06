const holdTime = 500; // 長押し時間（ミリ秒）
let timer = null;

document.querySelectorAll('.image').forEach(image => {
  function startHold() {
    const url = image.getAttribute('data-url');
    timer = setTimeout(() => {
      window.location.href = url;
    }, holdTime);
  }

  function cancelHold() {
    clearTimeout(timer);
  }

  // PCマウスイベント
  image.addEventListener('mousedown', startHold);
  image.addEventListener('mouseup', cancelHold);
  image.addEventListener('mouseleave', cancelHold);

  // スマホタッチイベント
  image.addEventListener('touchstart', (e) => {
    e.preventDefault(); // これで長押しメニュー防止
    startHold();
  });
  image.addEventListener('touchend', cancelHold);
  image.addEventListener('touchcancel', cancelHold);
});
