window.addEventListener('DOMContentLoaded', () => {
  const clickSound = document.getElementById("clickSound");

  const navLinks = document.querySelectorAll(".nav-link");
  navLinks.forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();

      clickSound.currentTime = 0;
      clickSound.play();

      const href = link.getAttribute("href");
      setTimeout(() => {
        window.location.href = href;
      }, 330);
    });
  });
});
