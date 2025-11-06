window.addEventListener("DOMContentLoaded", () => {
  const username = localStorage.getItem("username") || "ゲスト";

  // ユーザー名を表示
  document.getElementById("username").textContent = `ログインユーザー: ${username}`;

  // ゲームごとにテーブルIDと最高スコア表示IDを対応付け
  const gameTables = {
    "ぐるぐるアイ": { tableId: "scoreTable1", maxId: "maxScore1" },
    "キャラクターなぞり": { tableId: "scoreTable2", maxId: "maxScore2" },
    "イラストタッチ": { tableId: "scoreTable3", maxId: "maxScore3" },
    "神経衰弱": { tableId: "scoreTable4", maxId: "maxScore4" }
  };

  let allScores = []; // 取得した全スコアを保持

  // レンダリング関数
  function renderScores(tableId, scores, maxScoreId, gameName) {
    const tbody = document.querySelector(`#${tableId} tbody`);
    tbody.innerHTML = "";
    const maxScoreEl = document.getElementById(maxScoreId);

    if (scores.length > 0) {
      let bestScore;
      let bestScoreText;

      if (gameName === "神経衰弱") {
        bestScore = Math.min(...scores.map(s => s.score));
        bestScoreText = `最速スコア: ${bestScore} 秒`;
      } else {
        bestScore = Math.max(...scores.map(s => s.score));
        bestScoreText = `最高スコア: ${bestScore}`;
      }
      maxScoreEl.textContent = bestScoreText;

      const recent5 = [...scores]
        .sort((a, b) => new Date(b.playDate) - new Date(a.playDate))
        .slice(0, 5);

      recent5.forEach(item => {
        const row = document.createElement("tr");
        const scoreText = gameName === "神経衰弱" ? `${item.score} 秒` : item.score;

        row.innerHTML = `
          <td>${scoreText}</td>
          <td>${item.playDate}</td>
        `;
        tbody.appendChild(row);
      });
    } else {
      maxScoreEl.textContent =
        gameName === "神経衰弱" ? "最速スコア: --" : "最高スコア: --";

      const row = document.createElement("tr");
      row.innerHTML = `<td colspan="2" style="text-align:center; color: #888;">履歴はまだありません</td>`;
      tbody.appendChild(row);
    }
  }

  // ? 初期表示では「ボタンを選択してください」と出す
  Object.values(gameTables).forEach(({ tableId, maxId }) => {
    const tbody = document.querySelector(`#${tableId} tbody`);
    const maxScoreEl = document.getElementById(maxId);

    tbody.innerHTML = `<tr><td colspan="2" style="text-align:center; color:#888;">ボタンを選択してください</td></tr>`;
    maxScoreEl.textContent = "最高スコア: --";
  });

  // サーバーからスコア取得
  fetch(`http://172.16.10.100:5000/get_scores?username=${username}`)
    .then(res => res.json())
    .then(history => {
      allScores = history; // 保存
    })
    .catch(err => {
      console.error("スコア取得エラー:", err);
      alert("サーバーからスコアを取得できませんでした");
    });

  // 難易度ボタンクリックイベント
  document.querySelectorAll(".difficulty-btn").forEach(button => {
    button.addEventListener("click", () => {
      const gameName = button.dataset.game;
      const level = button.dataset.level;

      const { tableId, maxId } = gameTables[gameName];

      // 難易度フィルター
      const filtered = allScores.filter(
        item => item.game === gameName && item.difficulty === level
      );

      renderScores(tableId, filtered, maxId, gameName);
    });
  });
});
