import "../css/about.css";
import Header from "../../components/header";
import Footer from "../../components/footer";

type ShopImage = {
  src: string;
  alt: string;
  caption: string;
};

const shopImages: ShopImage[] = [
  {
    src: "/images/shop.jpg",
    alt: "炭火で焼かれる焼き鳥",
    caption: "香ばしい焼き鳥",
  },
  {
    src: "/images/shop_C4.png",
    alt: "カップに盛られたスイーツ",
    caption: "ひんやりスイーツ",
  },
  {
    src: "/images/shop_J3_メイド.jpeg",
    alt: "メイド喫茶の企画イラスト",
    caption: "メイド喫茶",
  },
  {
    src: "/images/shop_J3_迷路.jpeg",
    alt: "迷路企画のイラスト",
    caption: "参加型アトラクション",
  },
];

function AboutHero() {
  return (
    <section className="about-hero">
      <div className="about-hero-inner">
        <p className="about-eyebrow">ABOUT KOSENSAI</p>

        <h1>高専祭について</h1>

        <p className="about-lead">
          松江高専の魅力と本校の文化祭の意義を、
          より見やすく、わかりやすくお伝えするためのページです。
        </p>
      </div>
    </section>
  );
}

function SchoolIntroduction() {
  return (
    <section className="about-page">
      <div className="about-heading">
        <h2>松江高専とは</h2>
      </div>

      <div className="about-card about-highlight">
        <p>
          松江工業高等専門学校（松江高専）は、
          島根県松江市に位置する国立高等専門学校です。
        </p>

        <p>
          「（ま）学んで（つ）創れる（え）エンジニア」を教育目標に掲げ、
          創造性と実践的技術力を兼ね備えた国際的エンジニアの育成に
          力を入れています。
        </p>

        <p>
          高専ロボットコンテストや高専プログラミングコンテスト、
          高専デザインコンペティションをはじめ、GCON、
          レスキューロボットコンテストなどでも多くの成果を出しています。
          クラブ活動も盛んで、スポーツや文化の分野で
          全国大会などに挑戦する学生が活躍しています。
        </p>
      </div>
    </section>
  );
}

function FestivalIntroduction() {
  return (
    <section className="about-page">
      <div className="about-heading">
        <h2>高専祭とは</h2>
      </div>

      <div className="about-card">
        <p>
          本校の文化祭は、学生主体で企画・運営されるイベントです。
          模擬店やステージ企画、展示など、多彩な催しが行われます。
        </p>

        <p>
          昨年度からは模擬店だけでなく、
          校舎内の教室を使った展示型イベントも取り入れました。
          脱出ゲームやボードゲームカフェなど、
          ご来場のみなさまが参加・体験できる企画を充実させています。
        </p>
      </div>
    </section>
  );
}

function ShopGallery() {
  return (
    <div className="shop-gallery" aria-label="模擬店のイメージ">
      {shopImages.map((shop) => (
        <figure key={shop.src}>
          <img src={shop.src} alt={shop.alt} loading="lazy" />
          <figcaption>{shop.caption}</figcaption>
        </figure>
      ))}
    </div>
  );
}

function ShopIntroduction() {
  return (
    <section className="about-page">
      <div className="about-heading">
        <h2>おすすめ模擬店情報</h2>
      </div>

      <div className="about-card about-highlight">
        <ShopGallery />

        <div className="shop-info-wrapper">
          <p>
            ガッツリ飯から絶品スイーツ、体験型アトラクションまで盛りだくさん！
            目的や気分に合わせて、ぜひお気に入りの模擬店を見つけてみてください。
          </p>

          <p>
            <strong>1. お腹が大満足！スタミナグルメ</strong>
            ・王道祭りグルメ
            <br />
            焼きそば（ソース・塩）、たこ焼き、フランクフルト、
            焼き鳥、ホットドッグ、うどん
            <br />
            <br />
            ・ガッツリお肉＆ご飯
            <br />
            肉巻きおにぎり、はしまき、ブラジル肉パン、タコス、カレー
            <br />
            <br />
            ・スナック＆サイド
            <br />
            ピザ、チーズボール、ナゲット、ロングポテト
          </p>

          <p>
            <strong>2. ひんやりアツアツスイーツ</strong>
            ・ひんやりスイーツ
            <br />
            メロンパンアイス、削りイチゴ、ディッピンドッツ、
            ソーダフロート、スムージー、シリアルパンケーキ
            <br />
            <br />
            ・和風スイーツ
            <br />
            クレープ、ホットサンド、ワッフル、たい焼き、
            ベビーカステラ、チョコバナナ、わたがし、お餅パフェ、
            白玉団子（きなこ・チョコ・みたらし）、プリン
            <br />
            <br />
            ・ドリンク各種
          </p>

          <p>
            <strong>3. 遊んで・作って・思い出づくり！体験型コーナー</strong>
            ・体験・ゲーム
            <br />
            頭脳をフル回転させて脱出を目指す「脱出ゲーム」、
            じっくり遊べる「ボードゲーム・カードゲーム」
            <br />
            <br />
            ・思い出＆ワークショップ
            <br />
            素敵な小物が作れる「つまみ細工体験」、
            記念写真が撮れる「フォトスポット・コスプレ」
            <br />
            <br />
            ・コンセプトルーム
            <br />
            美味しいメニューを楽しめる「メイド喫茶」
          </p>
        </div>
      </div>
    </section>
  );
}

function About() {
  return (
    <>
      <Header />

      <main className="about">
        <AboutHero />
        <SchoolIntroduction />
        <FestivalIntroduction />
        <ShopIntroduction />
      </main>

      <Footer />
    </>
  );
}

export default About;