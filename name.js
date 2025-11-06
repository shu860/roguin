document.getElementById("confirmBtn").addEventListener("click", function () {
  const username = document.getElementById('nameInput').value.trim();
  const password = document.getElementById('nicknameInput').value.trim();

  if (!username || !password) {
    alert("両方の項目を入力してください。");
    return;
  }

  // ─────────────────────────────
  // 環境に応じてURLを自動で切り替える
  // ─────────────────────────────
  const protocol = window.location.protocol;   // http:// or https://
  const host = window.location.hostname;       // 例: 172.16.10.100 or www.univ.ac.jp
  let url = "";

  if (host.startsWith("172.") || host === "localhost" || host === "127.0.0.1") {
    // 学校内ネットワーク環境（IP直打ち or localhost）
    url = `${protocol}//${host}:5000/login`;
  } else {
    // 大学サーバー（外部公開環境）
    url = `${protocol}//${host}/login`;
  }

  // ─────────────────────────────
  // APIにログインリクエスト送信
  // ─────────────────────────────
  fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  })
  .then(res => {
    if (!res.ok) throw new Error("サーバーエラー");
    return res.json();
  })
  .then(data => {
    if (data.message === 'Login successful') {
      localStorage.setItem("username", username);

      const sound = document.getElementById("clickSound");
      if (sound) {
        sound.currentTime = 0;
        sound.play();
      }

      setTimeout(() => {
        // 「名前登録」フォルダの外に出てゲーム選択画面へ
        window.location.href = "gameselect/sentaku.html";
      }, 300);
    } else {
      alert(data.message);
    }
  })
  .catch(error => {
    console.error(error);
    alert("サーバーに接続できませんでした");
  });
});

document.getElementById("registrationBtn").addEventListener("click", function () {
  // 名前登録フォルダ内の roguin.html に遷移
  window.location.href = "roguin.htm";
});
