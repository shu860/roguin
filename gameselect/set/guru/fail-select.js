document.addEventListener('DOMContentLoaded', function () {
  const input = document.getElementById('imageFile');
  input.addEventListener('change', handleFiles);

  const maxImages = 2; // 選択可能な画像枚数
  const gameId = "gameA"; // ゲームごとの識別子

  // ローカルストレージから復元
  for (let i = 0; i < maxImages; i++) {
    const data = localStorage.getItem(`${gameId}_selectedImage${i}`);
    if (data) {
      const img = document.getElementById(`preview${i}`);
      img.src = data;
      img.style.display = 'block';

      const btn = img.parentElement.querySelector('.delete-button');
      if (btn) btn.style.display = 'block';
    }
  }

  // localStorageの現在のサイズを計算する関数
  function getLocalStorageSize() {
    let total = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      const value = localStorage.getItem(key);
      total += key.length + value.length;
    }
    return total;
  }

  // ファイル選択時
  function handleFiles(event) {
    const files = Array.from(event.target.files);

    for (let i = 0, used = 0; i < maxImages && used < files.length; i++) {
      const img = document.getElementById(`preview${i}`);
      if (img.src && img.src !== window.location.href && img.style.display === 'block') continue; // 既に使用中

      const file = files[used];
      const reader = new FileReader();
      reader.onload = function (e) {
        const imageData = e.target.result;

        // 容量チェック（5MB=5,000,000文字程度）
        const currentSize = getLocalStorageSize();
        const newDataSize = imageData.length;
        if (currentSize + newDataSize > 5000000) {
          alert("画像の保存容量が大きすぎます。別の画像を選択してください。");
          return;
        }

        try {
          img.src = imageData;
          img.style.display = 'block';
          localStorage.setItem(`${gameId}_selectedImage${i}`, imageData);

          const deleteBtn = img.parentElement.querySelector('.delete-button');
          if (deleteBtn) deleteBtn.style.display = 'block';
        } catch (e) {
          if (e.name === 'QuotaExceededError' || e.code === 22) {
            alert("保存容量を超えています。他の画像を選択してください。");
          } else {
            console.error(e);
          }
        }
      };
      reader.readAsDataURL(file);
      used++;
    }

    event.target.value = ""; // 同じ画像を再度選択可能に
  }

  // 画像削除
  window.deleteImage = function(index) {
    const img = document.getElementById(`preview${index}`);
    img.src = "";
    img.style.display = "none";
    localStorage.removeItem(`${gameId}_selectedImage${index}`);

    const deleteBtn = img.parentElement.querySelector('.delete-button');
    if (deleteBtn) deleteBtn.style.display = 'none';
  };
});
