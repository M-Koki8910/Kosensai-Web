
import './unpublished.css';

import Header from '../../components/header';
import Footer from '../../components/footer';

export default function Unpublished() {
  return (
    <>
    <Header />
    <main className="unpublished-page">
      <section className="unpublished-hero">
        <div className="unpublished-hero-text">
          <h1>アクセスできません</h1>
          <p>このページは現在公開されていません。</p>
        </div>
      </section>

      <section className="unpublished-content">
        <h2>お知らせ</h2>

        <p className="unpublished-description">
          申し訳ありません。
          <br />
          現在このコンテンツは非公開設定となっています。
          <br />
          詳しくはサイト管理者にお問い合わせください。
        </p>

        <a href="/" className="unpublished-card">
          <div className="unpublished-card-body">
            <h3>トップページへ戻る</h3>
            <p>高専祭TOPに移動します</p>
          </div>
        </a>
      </section>
    </main>
    <Footer />
    </>
  );
}
