document.addEventListener('DOMContentLoaded', () => {
  // localStorageから結果データを取得
  const cleared = localStorage.getItem('result_cleared') === 'true';
  const timeUsed = localStorage.getItem('result_timeUsed');
  const matchedCount = localStorage.getItem('result_matchedCount');
  const comment = localStorage.getItem('result_comment');

  // 結果表示用の要素を取得
  const detailsEl = document.getElementById('result-details');
  const commentEl = document.getElementById('result-comment');

  // 結果に応じて表示内容を切り替え
  if (cleared) {
    detailsEl.innerHTML = `<ruby>全<rt>すべ</rt></ruby>てのペアを ${timeUsed} <ruby>秒<rt>びょう</rt></ruby>で<ruby>揃<rt>そろ</rt></ruby>えました！`;
  } else {
    detailsEl.innerHTML = `タイムアップ！<ruby>表<rt>おもて</rt></ruby>にできたカードは ${matchedCount} <ruby>枚<rt>まい</rt></ruby>でした。`;
  }

  // コメント表示
  commentEl.innerHTML = comment || 'コメントがありません';

  // もし必要ならボタンなどにイベントリスナーもここで設定可能
});
