
import './404.css';

import Header from '../../components/header';
import Footer from '../../components/footer';

export default function NotFound() {
  return (
    <>
    <Header />
    <main className="not-found-page">
      <section className="not-found-hero">
        <div className="not-found-hero-text">
          <h1>404 Not Found</h1>
          <p>お探しのページは見つかりませんでした。</p>
        </div>
      </section>

      <section className="not-found-content">
        <h2>お知らせ</h2>

        <p>
          ページが見つかりませんでした。
          <br />
          高専祭TOPへお戻りください。
        </p>

        <a href="/" className="not-found-card">
          <div className="not-found-card-body">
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
