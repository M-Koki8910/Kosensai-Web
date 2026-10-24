import type { ReactNode } from "react";

import Header from "../../components/header";
import Footer from "../../components/footer";

/* =========================================================
 * 1. 共通コンポーネント
 * ======================================================= */

type SectionHeadingProps = {
  number: string;
  title: string;
};

function SectionHeading({ number, title }: SectionHeadingProps) {
  return (
    <div className="aboutme-heading">
      <p className="aboutme-label">{number}</p>
      <h2>{title}</h2>
    </div>
  );
}

type InfoCardProps = {
  title: string;
  children: ReactNode;
  highlight?: boolean;
};

function InfoCard({
  title,
  children,
  highlight = false,
}: InfoCardProps) {
  return (
    <article
      className={`aboutme-card${highlight ? " aboutme-highlight" : ""}`}
    >
      <h3>{title}</h3>
      <p>{children}</p>
    </article>
  );
}

type InfoSectionProps = {
  number: string;
  title: string;
  children: ReactNode;
  muted?: boolean;
};

function InfoSection({
  number,
  title,
  children,
  muted = false,
}: InfoSectionProps) {
  return (
    <section
      className={`aboutme-page${muted ? " aboutme-muted" : ""}`}
    >
      <SectionHeading number={number} title={title} />
      {children}
    </section>
  );
}

/* =========================================================
 * 2. ページ内セクション
 * ======================================================= */

/**
 * ページ上部のタイトル
 */
function AboutHero() {
  return (
    <section className="aboutme-hero">
      <div className="aboutme-hero-inner">
        <p className="aboutme-eyebrow">ABOUT THIS SITE</p>

        <h1>このサイトについて</h1>

        <p className="aboutme-lead">
          高専祭の情報を、見やすく・わかりやすく。
          イベントの案内から参加型コンテンツまで、
          来場者が高専祭を楽しむための情報を届けるWebサイトだ。
        </p>
      </div>
    </section>
  );
}

/**
 * サイトの役割
 */
function AboutPurpose() {
  return (
    <InfoSection number="01" title="サイトの役割">
      <div className="aboutme-grid">
        <InfoCard title="高専祭の情報をまとめる" highlight>
          イベント・展示・模擬店・ゲスト・会場マップなど、
          高専祭に関する情報を集約し、来場者が必要な情報を
          見つけやすいように整理している。
        </InfoCard>

        <InfoCard title="来場者の行動を支援する">
          スケジュールや会場案内を通じて、
          来場前の計画から当日の会場内での移動までを支援する。
          スマートフォンでの閲覧も想定した構成としている。
        </InfoCard>

        <InfoCard title="Web上で参加体験を提供する">
          情報を読むだけでなく、スタンプラリーや抽選会など、
          来場者が実際に参加するための機能も提供する。
        </InfoCard>

        <InfoCard title="運営に必要な情報を扱う">
          来場者向けのページだけでなく、
          スタンプ取得状況などのデータをサーバーで管理する機能も
          Webシステムの一部として構築している。
        </InfoCard>
      </div>
    </InfoSection>
  );
}

/**
 * 使用技術
 */
function AboutTechnology() {
  return (
    <InfoSection
      number="02"
      title="使っている技術"
      muted
    >
      <div className="aboutme-grid">
        <InfoCard title="React・TypeScript">
          コンポーネント単位で画面を構築し、
          ページの表示や状態管理を整理する。
          型定義を利用することで、データ構造や関数の入出力を
          明確にし、改修時のミスを減らす。
        </InfoCard>

        <InfoCard title="HTML・CSS">
          ページの構造やデザインを定義する。
          レイアウト・配色・余白を統一し、
          スマートフォンを含むさまざまな画面サイズで
          閲覧しやすい表示を目指す。
        </InfoCard>

        <InfoCard title="JavaScript・Node.js">
          ブラウザ上の動的な処理に加え、
          サーバー側の処理にもJavaScriptを利用する。
          Expressを用いてAPIを構成し、
          フロントエンドとサーバー間のデータ通信を扱う。
        </InfoCard>

        <InfoCard title="SQLite・API">
          データベースにSQLiteを採用し、
          来場者情報やスタンプ取得履歴などを管理する。
          APIを通じて必要なデータを取得・更新し、
          Webページとサーバーの役割を分けている。
        </InfoCard>
      </div>

      <div className="aboutme-tech-note">
        <h3>フロントエンドとバックエンドの分離</h3>
        <p>
          画面表示とデータ処理を分けることで、
          UIの改修がサーバー側の処理に与える影響を抑え、
          機能ごとの開発・保守を行いやすい構成を目指している。
        </p>
      </div>
    </InfoSection>
  );
}

/**
 * 制作の意図
 */
function AboutDesignPolicy() {
  return (
    <InfoSection number="03" title="制作の意図">
      <div className="aboutme-prose">
        <p>
          高専祭では、イベントや展示など多くの企画が同時に行われる。
          来場者が必要とするのは、情報が掲載されていることだけではなく、
          「何が行われているのか」「どこに行けばよいのか」を
          すぐに把握できることだ。
        </p>

        <p>
          そのため、情報を目的別に整理し、
          スマートフォンからでも必要なページに移動しやすい構成を
          重視している。また、スタンプラリーなどの参加型機能についても、
          来場者が実際の会場で利用することを前提に設計している。
        </p>
      </div>

      <div className="aboutme-note">
        <h3>使いやすさと運用の両立</h3>
        <p>
          来場者にとっての使いやすさだけでなく、
          情報の更新や機能の改修を行う運営側の作業も考慮する。
          画面・データ・処理の役割を整理し、
          イベント運営で継続して利用できるシステムを目指している。
        </p>
      </div>
    </InfoSection>
  );
}

/**
 * サイトが目指すもの
 */
function AboutGoals() {
  const goals = [
    "来場者が必要な情報を迷わず見つけられること",
    "学校や学生の活動、イベントの魅力を伝えること",
    "スマートフォンから快適に利用できること",
    "スタンプラリーなどの機能を安定して運用できること",
    "機能ごとの構造を整理し、将来の改修や引き継ぎを容易にすること",
  ];

  return (
    <InfoSection
      number="04"
      title="このサイトが目指しているもの"
      muted
    >
      <ul className="aboutme-list">
        {goals.map((goal) => (
          <li key={goal}>{goal}</li>
        ))}
      </ul>

      <div className="aboutme-cta">
        <strong>技術を、実際に使われる形へ。</strong>
        <p>
          このサイトは、高専祭の情報を届けるためのWebサイトであると同時に、
          Web技術を組み合わせ、実際のイベント運営で利用する
          システムを構築する取り組みでもある。
        </p>
      </div>
    </InfoSection>
  );
}

/* =========================================================
 * 3. ページ統合
 * ======================================================= */

export default function AboutSite() {
  return (
    <>
    <Header />
      <style>{`
        .aboutme {
          width: 100%;
          color: #1f2937;
          background: linear-gradient(180deg, #f8fafc 0%, #eef4f8 100%);
          line-height: 1.8;
        }

        .aboutme *,
        .aboutme *::before,
        .aboutme *::after {
          box-sizing: border-box;
        }

        .aboutme h1,
        .aboutme h2,
        .aboutme h3,
        .aboutme p,
        .aboutme ul {
          margin-top: 0;
        }

        .aboutme p,
        .aboutme ul {
          margin-bottom: 1rem;
          font-size: 1rem;
        }

        .aboutme-hero {
          padding: 90px 20px 70px;
          background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%);
          color: #fff;
        }

        .aboutme-hero-inner {
          max-width: 1000px;
          margin: 0 auto;
          text-align: center;
        }

        .aboutme-eyebrow {
          margin-bottom: 18px;
          color: rgba(255, 255, 255, 0.8);
          letter-spacing: 0.18em;
          font-size: 0.78rem;
          font-weight: 700;
        }

        .aboutme-hero h1 {
          margin-bottom: 16px;
          font-size: clamp(2.1rem, 4vw, 3.2rem);
          line-height: 1.3;
          font-weight: 800;
        }

        .aboutme-lead {
          max-width: 760px;
          margin: 0 auto;
          font-size: 1.08rem;
          line-height: 1.9;
          color: rgba(255, 255, 255, 0.9);
        }

        .aboutme-page {
          max-width: 1100px;
          margin: 0 auto;
          padding: 72px 20px;
        }

        .aboutme-page.aboutme-muted {
          max-width: none;
          background: rgba(255, 255, 255, 0.65);
        }

        .aboutme-page.aboutme-muted > * {
          max-width: 1060px;
          margin-left: auto;
          margin-right: auto;
        }

        .aboutme-heading {
          margin-bottom: 32px;
        }

        .aboutme-label {
          margin-bottom: 8px;
          color: #1e3a8a;
          font-size: 0.82rem;
          font-weight: 800;
          letter-spacing: 0.16em;
        }

        .aboutme-heading h2 {
          margin: 0;
          font-size: clamp(1.7rem, 2.4vw, 2.4rem);
          line-height: 1.4;
          color: #0f172a;
        }

        .aboutme-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 22px;
        }

        .aboutme-card {
          min-width: 0;
          background: rgba(255, 255, 255, 0.98);
          border: 1px solid rgba(148, 163, 184, 0.2);
          border-radius: 18px;
          padding: 26px 24px;
          box-shadow: 0 10px 25px rgba(15, 23, 42, 0.06);
        }

        .aboutme-card h3 {
          margin-bottom: 12px;
          font-size: 1.25rem;
          color: #1e3a8a;
        }

        .aboutme-card p {
          margin-bottom: 0;
          color: #475569;
        }

        .aboutme-card.aboutme-highlight {
          background: linear-gradient(135deg, #eff6ff 0%, #ffffff 100%);
          border-color: rgba(59, 130, 246, 0.2);
        }

        .aboutme-prose p {
          color: #334155;
          line-height: 1.95;
        }

        .aboutme-note,
        .aboutme-tech-note {
          margin-top: 28px;
          padding: 24px 26px;
          border-left: 5px solid #1e3a8a;
          background: #f8fafc;
          border-radius: 12px;
        }

        .aboutme-note h3,
        .aboutme-tech-note h3 {
          margin-bottom: 10px;
          color: #1e3a8a;
        }

        .aboutme-note p,
        .aboutme-tech-note p {
          margin-bottom: 0;
          color: #475569;
        }

        .aboutme-list {
          list-style: none;
          padding: 0;
          margin: 0;
          display: grid;
          gap: 12px;
        }

        .aboutme-list li {
          position: relative;
          padding: 14px 18px 14px 46px;
          background: #fff;
          border: 1px solid rgba(148, 163, 184, 0.2);
          border-radius: 12px;
          color: #334155;
        }

        .aboutme-list li::before {
          content: "✓";
          position: absolute;
          left: 18px;
          top: 12px;
          color: #1e3a8a;
          font-weight: 800;
        }

        .aboutme-cta {
          margin-top: 30px;
          padding: 26px 24px;
          background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%);
          border-radius: 18px;
          color: #fff;
          box-shadow: 0 16px 30px rgba(30, 58, 138, 0.18);
        }

        .aboutme-cta strong {
          display: block;
          margin-bottom: 10px;
          font-size: 1.4rem;
        }

        .aboutme-cta p {
          margin-bottom: 0;
          color: rgba(255, 255, 255, 0.92);
        }

        @media (max-width: 700px) {
          .aboutme-hero {
            padding: 72px 20px 56px;
          }

          .aboutme-page {
            padding: 58px 16px;
          }

          .aboutme-grid {
            grid-template-columns: 1fr;
          }

          .aboutme-card,
          .aboutme-note,
          .aboutme-tech-note,
          .aboutme-cta {
            padding: 20px 18px;
          }
        }
      `}</style>

      <main className="aboutme">
        <AboutHero />
        <AboutPurpose />
        <AboutTechnology />
        <AboutDesignPolicy />
        <AboutGoals />
      </main>
      <Footer />
    </>
  );
}