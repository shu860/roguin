document.addEventListener("DOMContentLoaded", () => {
  const buttons = document.querySelectorAll(".button");
  const sound = document.getElementById("clickSound");

  // ここでスコアを取得して表示
  const score = localStorage.getItem("score");
  if (score !== null) {
    document.getElementById("finalScore").textContent = `スコア: ${score}`;
  }

  buttons.forEach(button => {
    button.addEventListener("click", (e) => {
      e.preventDefault(); // リンク即時遷移防止
      const parentLink = button.closest("a");
      const href = parentLink?.getAttribute("href");

      if (sound) {
        sound.currentTime = 0;
        sound.play().catch(err => console.warn("効果音再生エラー:", err));
      }

      if (href) {
        setTimeout(() => window.location.href = href, 330);
      }
    });
  });
});
