
import './closed.css';

import Header from '../../components/header';
import Footer from '../../components/footer';

export default function Closed() {
  return (
    <>
    <Header />
    <main className="closed-page">
      <section className="closed-hero">
        <div className="closed-hero-text">
          <h1>2026年度</h1>
          <h1>松江高専高専祭は</h1>
          <h1>終了しました</h1>
          <p>たくさんのご来場ありがとうございました。</p>
        </div>
      </section>

      <section className="closed-content">
        <h2>ご案内</h2>

        <p className="closed-description">
          ご利用ありがとうございました。
          <br />
          本サイトは公開期間終了により現在閉鎖されています。
        </p>

        <div className="closed-link-wrapper">
          <p>来年度のご来場を心よりお待ちしております。</p>

          <a
            href="https://m-koki8910.github.io/Kosensai-2026/public/index.html"
            className="closed-card"
            target="_blank"
            rel="noopener noreferrer"
          >
            <div className="closed-card-body">
              <h3>高専祭ホームページアーカイブ</h3>
              <p>アーカイブはこちら</p>
            </div>
          </a>
        </div>
      </section>
    </main>
    <Footer />
    </>
  );
}
