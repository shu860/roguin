const holdTime = 500;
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
  image.addEventListener('mousedown', startHold);
  image.addEventListener('mouseup', cancelHold);
  image.addEventListener('mouseleave', cancelHold);
  image.addEventListener('touchstart', (e) => {
    e.preventDefault();
    startHold();
  });
  image.addEventListener('touchend', cancelHold);
  image.addEventListener('touchcancel', cancelHold);
});
