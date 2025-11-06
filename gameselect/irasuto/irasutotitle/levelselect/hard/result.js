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

  if (scoreValue <= 50) {
    message = "もう少頑張がんばろう！";
    imgSrc = "https://via.placeholder.com/100/ff0000";
  } else if (scoreValue <= 100) {
    message = "いい感じ！少しずつ成長してるよ！";
    imgSrc = "https://via.placeholder.com/100/ff9900";
  } else if (scoreValue <= 150) {
    message = "素晴らしい！頑張りがしっかり結果に表れてるね！";
    imgSrc = "https://via.placeholder.com/100/66cc66";
  } else {
    message = "すごい！最高のスコアだよ！これからもその調子！";
    imgSrc = "https://via.placeholder.com/100/00ccff";
  }

  const rubyDict = {
    "次": "つぎ",
    "良": "よ",
    "待": "ま",
    "感": "かん",
    "頑張": "がんば",
    "成長": "せいちょう",
    "素晴": "すば",
    "結果": "けっか",
    "少": "すこ",
    "表": "あらわ",
    "最高": "さいこう",
    "調子": "ちょうし"
  };

  for (const [kanji, reading] of Object.entries(rubyDict)) {
    const rubyTag = `<ruby>${kanji}<rt>${reading}</rt></ruby>`;
    message = message.replace(new RegExp(kanji, "g"), rubyTag);
  }

  img.src = imgSrc;
});

document.addEventListener("DOMContentLoaded", () => {
  const buttons = document.querySelectorAll("a.button");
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