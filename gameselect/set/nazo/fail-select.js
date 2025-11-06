document.addEventListener('DOMContentLoaded', function () {
  const input = document.getElementById('imageFile');
  const preview = document.getElementById('preview');
  const deleteBtn = preview.parentElement.querySelector('.delete-button');

  const gameId = "gameA";
  const storagePrefix = "imageSelect";
  const keyName = `${storagePrefix}_${gameId}_0`; // サラ画像用キー

  // ローカルストレージから復元
  let selectedImage = localStorage.getItem(keyName);
  if (selectedImage) {
    preview.src = selectedImage;
    preview.style.display = 'block';
    deleteBtn.style.display = 'block';
  } else {
    preview.src = "";
    preview.style.display = 'none';
    deleteBtn.style.display = 'none';
  }

  // ファイル選択
  input.addEventListener('change', function (event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (e) {
      const imageData = e.target.result;

      // 容量チェック
      let totalSize = 0;
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        const value = localStorage.getItem(key);
        totalSize += key.length + value.length;
      }
      if (totalSize + imageData.length > 5000000) {
        alert("容量オーバーです。別の画像を選択してください。");
        return;
      }

      // 画像表示
      preview.src = imageData;
      preview.style.display = 'block';
      deleteBtn.style.display = 'block';

      // localStorageに保存
      localStorage.setItem(keyName, imageData);
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  });

  // 画像削除
  window.deleteImage = function () {
    preview.src = "";
    preview.style.display = 'none';
    deleteBtn.style.display = 'none';
    localStorage.removeItem(keyName);
  };
});
