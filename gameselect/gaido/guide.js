document.addEventListener("DOMContentLoaded", () => {
  const guideModal = document.getElementById("guideModal");
  const guideText = document.getElementById("guideText");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const dotsContainer = document.getElementById("dots");

  // 各ボタンに対応するページ（文章＋画像） 改行は \n で指定
  const guides = {
    character: [
      { text: "キャラクターを指でなぞって覚えよう！" },
      { text: "全てのキャラクターを正しくなぞるとクリア！" }
    ],

    illustration: [
      { text: "画面をタップするとゲームが開始される", img: "irastart.gif" },
      { text: "選択した画像または既存のイラストをタップするとポイントプラス。\n爆弾を押すとポイントがマイナスになる", img: "ira.gif" },
      { text: "時間が来ると強制的に終了する", img: "irari1.gif" },
      { text: "難しいではプラスポイントを沢山獲得出来るゴールデンピッグとポイントを沢山マイナスにする毒リンゴが出現する。", img: "iradi.gif" }
    ],

    guruguru: [
      { text: "画面をタップするとゲームが開始される。", img: "gurustart.gif" },
      { text: "顔を固定してランダムに動くイラストを目で追いかけよう。\n端末の視線入力モードをＯＮにするとスコアを出すことができる。", img: "gurup.gif" },
      { text: "時間が来ると強制的に終了する。", img: "gururi.gif" }
    ],

    shinkeisuijaku: [
      { text: "ゲームが始まると最初に暗記タイムが入る。", img: "sistart.gif" },
      { text: "カードをめくり同じペアを探す。", img: "sip.gif" },
      { text: "記憶力を試すゲームです！" }
    ],

    setting: [
      { text: "画面右下の歯車を押すと設定画面に行く。", img: "hagu.gif" },
      { text: "画像選択ボタンを押すとファイルを開くことが出来る。\nゲームごとに選択可能な枚数も変わる。\n画像を一枚も選択せずにゲームを始めると既存のイラストで遊ぶことができる。", img: "setsen.gif" },
      { text: "画像右上を押すと選択した画像を消すことができる。", img: "setbatu.gif" },
      { text: "画面右上を押すとゲーム内BGMを消すことが出来る。", img: "del.gif" },
    ],

    // ?? 名前登録ページ（3ページ構成）
    nametouroku: [
      { 
        text: "初めてゲームをプレイする場合は画面右上の『新規登録』を押すと\nアカウントを作成することが出来る。", 
        img: "sinkito.gif" 
      },
      { 
        text: "ユーザー名、パスワードを決めて『登録』を押すことで\nアカウント登録は完了する。パスワードは忘れないようにメモしておこう。", 
        img: "touroku.gif" 
      },
      { 
        text: "登録したユーザー名、パスワードを入力したら『決定』を\n押すことでゲーム選択画面に移動することができる。", 
        img: "tourokurogu.gif" 
      }
    ],

    // ?? 過去履歴ページ（2ページ構成に変更）
    kakorireki: [
      { 
        text: "画面左下の『過去履歴』を押すと過去履歴画面を開くことができる。", 
        img: "kakori.gif" 
      },
      { 
        text: "各ゲーム各難易度のスコアを過去５回分保存することが出来る。\n最高スコアは更新されるまで表示されたままになる。", 
        img: "kakori1.gif" 
      }
    ]
  };

  let currentGame = null;
  let currentPage = 0;

  // すべてのガイドボタンを取得
  const buttons = document.querySelectorAll(".corner-btn");

  buttons.forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      currentGame = btn.dataset.game;
      currentPage = 0;
      updateGuide();
      guideModal.style.display = "flex";
    });
  });

  function updateGuide() {
    if (!currentGame || !guides[currentGame]) return;
    const page = guides[currentGame][currentPage];

    // HTML生成（改行対応）
    let html = "";
    if (page.img) html += `<img src="${page.img}" class="guide-image">`;
    if (page.text) html += `<p>${page.text.replace(/\n/g, "<br>")}</p>`;
    guideText.innerHTML = html;

    // ドットの生成（ページ数ぶん）
    dotsContainer.innerHTML = "";
    guides[currentGame].forEach((_, i) => {
      const dot = document.createElement("div");
      dot.className = "dot" + (i === currentPage ? " active" : "");
      dotsContainer.appendChild(dot);
    });

    // ナビボタン制御
    prevBtn.disabled = currentPage === 0;
    nextBtn.disabled = currentPage === guides[currentGame].length - 1;
    prevBtn.style.opacity = prevBtn.disabled ? 0.5 : 1;
    nextBtn.style.opacity = nextBtn.disabled ? 0.5 : 1;
  }

  // ←ボタン
  prevBtn.addEventListener("click", e => {
    e.stopPropagation();
    if (currentPage > 0) {
      currentPage--;
      updateGuide();
    }
  });

  // →ボタン
  nextBtn.addEventListener("click", e => {
    e.stopPropagation();
    if (currentPage < guides[currentGame].length - 1) {
      currentPage++;
      updateGuide();
    }
  });

  // モーダル外クリックで閉じる
  guideModal.addEventListener("click", e => {
    if (e.target === guideModal) guideModal.style.display = "none";
  });

  console.log("guide.js loaded, buttons:", buttons.length);
});
