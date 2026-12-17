import "./css/home.css";
import { useEffect, useState } from "react";
import Header from "../components/header";
import Footer from "../components/footer";

type Sponsor = {
  image: string;
}

type InformationCardData = {
  title: string;
  description: string;
  image: string;
  href: string;
};

const informationCards: InformationCardData[] = [
  {
    title: "高専祭とは",
    description: "高専祭の概要や見どころを紹介します。",
    image: "./images/kosensai-ilust.png",
    href: "./about/about",
  },
  {
    title: "模擬店紹介",
    description: "飲食や販売ブースの情報はこちら。",
    image: "./images/shop.jpg",
    href: "./enjoy/shop",
  },
  {
    title: "イベント紹介",
    description: "ステージイベントなどをチェック。",
    image: "./images/event.jpeg",
    href: "./enjoy/event",
  },
];

/* const sampleCompanies = [
  "ご協賛企業様",
  "COMPANY",
  "SUPPORTER",
  "PARTNER",
  "ご協賛企業様",
  "COMPANY",
]; */

function Hero() {
  return (
    <>
      <section className="hero-intro">
        <div className="hero-intro-inner">
          <p className="eyebrow">MATSUE KOSEN FESTIVAL 2026</p>

          <h1 className="hero-catchphrase">
            <span>つくる</span>
            <span>つながる</span>
            <span>高専祭</span>
          </h1>

          <p className="hero-scroll">SCROLL ↓</p>
        </div>
      </section>

      <section className="hero-main">
        <div className="hero-main-content">
          <p className="eyebrow">2026.10.10 SAT — 10.11 SUN</p>

          <h2>
            第61回 高専祭
            <br />
            今年も開催します！
          </h2>

          <p className="hero-date">10月10日～10月11日の2日間</p>

          <p className="hero-description">
            模擬店や展示、ステージイベントが楽しめます。
            <br />
            今年の高専祭には、去年まではなかった試みも満載。
            <br />
            高専に興味がある方、技術に興味がある方、
            <br />
            ぜひお越しください！
          </p>

          <a href="./about/about" className="primary-button">
            高専祭について →
          </a>
        </div>

        <div className="hero-decoration" aria-hidden="true">
          <div className="decoration-circle circle-one" />
          <div className="decoration-circle circle-two" />
          <img src="./images/kosensai-ilust.png" alt="" />
        </div>
      </section>
    </>
  );
}

function GuestSection() {
  return (
    <section className="section guest-section">
      <div className="section-heading">
        <p className="eyebrow">SPECIAL GUEST</p>
        <h2>今年のゲスト</h2>
      </div>

      <div className="guest-card">
        <div className="guest-image">
          <img src="./images/guest.jpg" alt="ゲスト" />
        </div>

        <div className="guest-content">
          <p className="guest-label">SPECIAL GUEST</p>
          <h3>かっつー</h3>

          <p>
            総フォロワー数150万人超の
            <br className="desktop-only" />
            大人気YouTuberがやってくる！
          </p>

          <a href="./enjoy/guest" className="text-link">
            詳しく見る <span>→</span>
          </a>
        </div>
      </div>
    </section>
  );
}

function ContentCard({ title, description, image, href }: InformationCardData) {
  return (
    <a href={href} className="content-card">
      <div className="content-card-image">
        <img src={image} alt={title} loading="lazy" />
        <span className="card-arrow" aria-hidden="true">
          ↗
        </span>
      </div>

      <div className="content-card-body">
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
    </a>
  );
}

function StampRallySection() {
  return (
    <section className="section experience-section">
      <div className="section-heading">
        <p className="eyebrow">EXPERIENCE</p>
        <h2>体験型コンテンツ</h2>
        <p>会場を巡って、高専祭をもっと楽しもう。</p>
      </div>

      <ContentCard
        title="スタンプラリー"
        description="会場を巡ってQRコードを読み取り、スタンプを集めましょう。"
        image="./images/stamp.png"
        href="./enjoy/stamp-rally"
      />
    </section>
  );
}

function InformationSection() {
  return (
    <section className="section information-section">
      <div className="section-heading">
        <p className="eyebrow">INFORMATION</p>
        <h2>気になる情報をチェック</h2>
        <p>高専祭を楽しむための情報はこちら。</p>
      </div>

      <div className="card-grid">
        {informationCards.map((card) => (
          <ContentCard {...card} key={card.title} />
        ))}
      </div>
    </section>
  );
}

function SponsorTrack({
  images,
  reverse = false,
}: {
  images: Sponsor[];
  reverse?: boolean;
}) {
  return (
    <div
      className={`sponsor-track${reverse ? " sponsor-track-reverse" : ""}`}
    >
      <div className="sponsor-track-content">
        {[0, 1].map((copy) => (
          <div
            className="sponsor-track-group"
            key={copy}
            aria-hidden={copy === 1}
          >
            {images.map((company, index) => (
              <div
                className="sponsor-placeholder"
                key={`${company.image}-${index}`}
              >
                <img
                  src={company.image}
                  alt=""
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function SponsorSection({
  images,
  error,
}: {
  images: Sponsor[];
  error: string | null;
}) {
  return (
    <section className="sponsor-section">
      <div className="section-heading">
        <p className="eyebrow">OUR SUPPORTERS</p>
        <h2>ご協賛企業様</h2>
        <p>高専祭を支えてくださる皆様に感謝申し上げます。</p>
      </div>

      <div className="sponsor-tracks">
        <SponsorTrack images={images} />
        <SponsorTrack images={images} reverse />
      </div>

      {error && <p role="alert">{error}</p>}

      <a href="./about/sponsors" className="text-link sponsor-link">
        協賛企業一覧を見る →
      </a>
    </section>
  );
}

function AnnouncementSection() {
  return (
    <section className="section announcement-section">
      <div className="section-heading">
        <p className="eyebrow">NEWS</p>
        <h2>お知らせ</h2>
      </div>

      <a href="./venue/announcement" className="announcements-item">
        <span className="announcement-category">お知らせ</span>
        <span className="announcement-text">
          高専祭に関する最新情報はこちらからご確認ください。
        </span>
        <span className="announcement-arrow">→</span>
      </a>
    </section>
  );
}

function AccessSection() {
  return (
    <section className="section access-section" id="access">
      <div className="section-heading">
        <p className="eyebrow">ACCESS</p>
        <h2>アクセス</h2>
      </div>

      <div className="access-grid">
        <div className="access-info">
          <p className="access-label">VENUE</p>
          <h3>松江工業高等専門学校</h3>

          <p>〒690-0865</p>
          <p>島根県松江市西生馬町14-4</p>

          <div className="access-divider" />

          <p className="access-label">PUBLIC TRANSPORT</p>
          <p>JR松江駅から一畑バス恵曇行き 約30分</p>

          <a
            className="primary-button"
            href="https://www.google.com/maps/search/?api=1&query=島根県松江市西生馬町14-4"
            target="_blank"
            rel="noopener noreferrer"
          >
            Google Mapsで開く ↗
          </a>
        </div>

        <div className="access-map">
          <iframe
            title="松江工業高等専門学校の地図"
            src="https://www.google.com/maps?q=島根県松江市西生馬町14-4&z=15&output=embed"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>

      <div className="sns-card">
        <div>
          <p className="eyebrow">FOLLOW US</p>
          <h3>公式SNSをフォローお願いします</h3>
          <p>最新の情報やイベントの告知をチェックできます。</p>
        </div>

        <div className="sns-links">
          <a
            href="https://www.instagram.com/mct_relations/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <img src="./images/insta.png" alt="" />
            学校広報
          </a>

          <a
            href="https://www.instagram.com/mct_gakuseikai/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <img src="./images/insta.png" alt="" />
            学生会
          </a>
        </div>
      </div>
    </section>
  );
}

function Home() {
  const [sponsorImages, setSponsorImages] = useState<Sponsor[]>([]);
  const [sponsorError, setSponsorError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadSponsors() {
      try {
        const response = await fetch("/data/companies.json");
        if (!response.ok) {
          throw new Error(`企業データを取得できませんでした（HTTP ${response.status}）`);
        }

        const data: unknown = await response.json();
        if (!Array.isArray(data)) {
          throw new Error("企業データの形式が正しくありません");
        }

        const images = data.flatMap((item): Sponsor[] => {
          if (
            typeof item === "object" &&
            item !== null &&
            "image" in item &&
            typeof item.image === "string" &&
            item.image
          ) {
            return [{ image: item.image }];
          }

          return [];
        });

        if (!cancelled) {
          setSponsorImages(images);
        }
      } catch (error) {
        console.error(error);
        if (!cancelled) {
          setSponsorError("協賛企業の情報を読み込めませんでした。");
        }
      }
    }

    void loadSponsors();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <Header />

      <main>
        <Hero />
        <GuestSection />
        <StampRallySection />
        <InformationSection />
        <SponsorSection images={sponsorImages} error={sponsorError} />
        
        <AnnouncementSection />
        <AccessSection />
      </main>

      <Footer />
    </>
  );
}

export default Home;