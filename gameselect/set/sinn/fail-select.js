document.addEventListener('DOMContentLoaded', function () {
  const input = document.getElementById('imageFile');
  input.addEventListener('change', handleFiles);

  const gameId = "gameA"; // ゲームごとに変える
  const maxImages = 4;

  // 復元
  for (let i = 0; i < maxImages; i++) {
    const data = localStorage.getItem(`selectedImage_${gameId}_${i}`);
    if (data) {
      const img = document.getElementById(`preview${i}`);
      img.src = data;
      img.style.display = 'block';

      const btn = img.parentElement.querySelector('.delete-button');
      if (btn) btn.style.display = 'block';
    }
  }

  function getLocalStorageSize() {
    let total = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      const value = localStorage.getItem(key);
      total += key.length + value.length;
    }
    return total;
  }

  function handleFiles(event) {
    const files = Array.from(event.target.files);

    for (let i = 0, used = 0; i < maxImages && used < files.length; i++) {
      const img = document.getElementById(`preview${i}`);
      if (img.src && img.src !== window.location.href && img.style.display === 'block') continue;

      const file = files[used];
      const reader = new FileReader();
      reader.onload = function (e) {
        const imageData = e.target.result;

        // 容量チェック
        if (getLocalStorageSize() + imageData.length > 5000000) {
          alert("画像の保存容量が大きすぎます。別の画像を選択してください。");
          return;
        }

        img.src = imageData;
        img.style.display = 'block';
        localStorage.setItem(`selectedImage_${gameId}_${i}`, imageData);

        const deleteBtn = img.parentElement.querySelector('.delete-button');
        if (deleteBtn) deleteBtn.style.display = 'block';
      };
      reader.readAsDataURL(file);
      used++;
    }

    event.target.value = "";
  }

  // 削除
  window.deleteImage = function(index) {
    const img = document.getElementById(`preview${index}`);
    img.src = "";
    img.style.display = "none";
    localStorage.removeItem(`selectedImage_${gameId}_${index}`);

    const deleteBtn = img.parentElement.querySelector('.delete-button');
    if (deleteBtn) deleteBtn.style.display = 'none';
  };
});
