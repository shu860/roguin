function validateForm(event) {
  event.preventDefault(); // フォームのデフォルト送信を防止

  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();
  const confirmPassword = document.getElementById('confirmPassword').value.trim();

  // パスワード確認チェック
  if (password !== confirmPassword) {
    document.getElementById('errorMsg').style.display = 'block';
    return false;
  } else {
    document.getElementById('errorMsg').style.display = 'none';
  }

  // ─────────────────────────────
  // 環境に応じてURLを切り替える
  // ─────────────────────────────
  const protocol = window.location.protocol;
  const host = window.location.hostname;
  let url = "";

  if (host.startsWith("172.") || host === "localhost" || host === "127.0.0.1") {
    // 学校環境
    url = `${protocol}//${host}:5000/register`;
  } else {
    // 大学サーバー環境
    url = `${protocol}//${host}/register`;
  }

  // ─────────────────────────────
  // サーバーにユーザー登録リクエストを送信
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
    if (data.message === 'User registered successfully') {
      alert('ユーザー登録が成功しました');
      window.location.href = "name.htm"; // 登録後にログイン画面へ遷移
    } else {
      alert(data.message); // ユーザー名が既に存在する場合
    }
  })
  .catch(error => {
    console.error(error);
    alert('サーバーに接続できませんでした');
  });

  return false;
}
