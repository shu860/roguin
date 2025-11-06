window.addEventListener("load", function () {
  const score = localStorage.getItem("finalScore");

  if (!score) {
    console.error("スコアが保存されていません");
    document.getElementById("final-score").textContent = "スコアが取得できませんでした";
    return;
  }

  document.getElementById("final-score").textContent = `スコア: ${score}`;
  console.log("取得したスコア:", score);

  const congratulations = document.getElementById("game-congratulation");
  const img = document.getElementById("score-image");
  const scoreValue = parseInt(score, 10);

  let message = "";
  let imgSrc = "";

  if (scoreValue <= 20) {
    message = "もう少頑張がんばろう！";
    imgSrc = "https://via.placeholder.com/100/ff0000";
  } else if (scoreValue <= 40) {
    message = "いい感じ!";
    imgSrc = "https://via.placeholder.com/100/ff9900";
  } else if (scoreValue <= 60) {
    message = "素晴らしい！";
    imgSrc = "https://via.placeholder.com/100/66cc66";
  } else {
    message = "すごい！最高のスコアだよ！";
    imgSrc = "https://via.placeholder.com/100/00ccff";
  }

  const rubyMessage = message
    .replace(/次/g, '<ruby>次<rt>つぎ</rt></ruby>')
    .replace(/良/g, '<ruby>良<rt>よ</rt></ruby>')
    .replace(/待/g, '<ruby>待<rt>ま</rt></ruby>')
    .replace(/感/g, '<ruby>感<rt>かん</rt></ruby>')
    .replace(/頑張/g, '<ruby>頑張<rt>がんば</rt></ruby>')
    .replace(/成長/g, '<ruby>成長<rt>せいちょう</rt></ruby>')
    .replace(/素晴/g, '<ruby>素晴<rt>すば</rt></ruby>')
    .replace(/結果/g, '<ruby>結果<rt>けっか</rt></ruby>')
    .replace(/少/g, '<ruby>少<rt>すこ</rt></ruby>')
    .replace(/表/g, '<ruby>表<rt>あらわ</rt></ruby>')
    .replace(/最高/g, '<ruby>最高<rt>さいこう</rt></ruby>')
    .replace(/調子/g, '<ruby>調子<rt>ちょうし</rt></ruby>');

  congratulations.querySelector("p").innerHTML = rubyMessage;
  img.src = imgSrc;
});

// 効果音付きボタン遷移
document.addEventListener("DOMContentLoaded", () => {
  const buttons = document.querySelectorAll(".button");
  const sound = document.getElementById("clickSound");

  buttons.forEach(button => {
    button.addEventListener("click", (e) => {
      e.preventDefault();
      const parentLink = button.closest("a");
      const href = parentLink?.getAttribute("href");

      if (sound) {
        sound.currentTime = 0;
        sound.play().catch(err => console.warn("再生エラー:", err));
      }

      if (href) {
        setTimeout(() => {
          window.location.href = href;
        }, 330);
      }
    });
  });
});