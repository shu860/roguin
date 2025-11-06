const holdTime = 500;

document.querySelectorAll('.image').forEach(image => {
  let timer = null;

  function startHold(e) {
    const url = image.getAttribute('data-url');
    timer = setTimeout(() => {
      const difficulty = image.closest('.difficulty');
      const ripple = document.createElement('span');
      ripple.classList.add('ripple');
      difficulty.appendChild(ripple);

      let x, y;
      if (e.type.startsWith('touch')) {
        const touch = e.touches[0] || e.changedTouches[0];
        x = touch.pageX - difficulty.getBoundingClientRect().left - window.pageXOffset;
        y = touch.pageY - difficulty.getBoundingClientRect().top - window.pageYOffset;
      } else {
        x = e.pageX - difficulty.getBoundingClientRect().left - window.pageXOffset;
        y = e.pageY - difficulty.getBoundingClientRect().top - window.pageYOffset;
      }
      ripple.style.left = x + 'px';
      ripple.style.top = y + 'px';

      window.location.href = url;

      setTimeout(() => ripple.remove(), 600);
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
    startHold(e);
  });
  image.addEventListener('touchend', cancelHold);
  image.addEventListener('touchcancel', cancelHold);
});
