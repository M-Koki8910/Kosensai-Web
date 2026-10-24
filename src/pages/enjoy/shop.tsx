import "../css/shop.css";
import { useEffect, useState } from "react";

import Header from "../../components/header";
import Footer from "../../components/footer";

import type { Shop as ShopData } from "../../types/shop";

const FALLBACK_IMAGE = "/images/shop.jpg";

/* =========================
   模擬店カード
========================= */

type ShopCardProps = {
  shop: ShopData;
  onSelect: (shop: ShopData) => void;
};

function ShopCard({ shop, onSelect }: ShopCardProps) {
  return (
    <button
      type="button"
      className="shop-card"
      onClick={() => onSelect(shop)}
    >
      <img
        className="shop-card-image"
        src={shop.image || FALLBACK_IMAGE}
        alt=""
        onError={(event) => {
          const image = event.currentTarget;

          if (!image.src.endsWith(FALLBACK_IMAGE)) {
            image.src = FALLBACK_IMAGE;
          }
        }}
      />

      <div className="shop-card-content">
        <h3>{shop.name}</h3>
        <p>{shop.product || "販売内容"}</p>
      </div>
    </button>
  );
}

/* =========================
   カテゴリー別一覧
========================= */

type ShopSectionProps = {
  title: string;
  shops: ShopData[];
  onSelect: (shop: ShopData) => void;
};

function ShopSection({
  title,
  shops,
  onSelect,
}: ShopSectionProps) {
  return (
    <section className="shop-section">
      <h2>{title}</h2>

      <div className="shop-grid">
        {shops.map((shop) => (
          <ShopCard
            key={shop.id}
            shop={shop}
            onSelect={onSelect}
          />
        ))}
      </div>
    </section>
  );
}

/* =========================
   模擬店詳細モーダル
========================= */

type ShopModalProps = {
  shop: ShopData;
  onClose: () => void;
};

function ShopModal({ shop, onClose }: ShopModalProps) {
  return (
    <div
      className="shop-modal-overlay"
      onClick={onClose}
    >
      <div
        className="shop-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="shop-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="shop-modal-close"
          aria-label="閉じる"
          onClick={onClose}
        >
          &times;
        </button>

        <img
          className="shop-modal-image"
          src={shop.image || FALLBACK_IMAGE}
          alt={shop.name}
          onError={(event) => {
            const image = event.currentTarget;

            if (!image.src.endsWith(FALLBACK_IMAGE)) {
              image.src = FALLBACK_IMAGE;
            }
          }}
        />

        <div className="shop-modal-body">
          <p className="shop-modal-tag">団体紹介</p>

          <h2 id="shop-modal-title">{shop.name}</h2>

          <div className="shop-modal-detail">
            <h3>内容</h3>
            <p>{shop.product || "未定"}</p>

            <h3>紹介</h3>
            <p>
              {shop.description ||
                "説明が登録されていません。"}
            </p>

            <h3>出店場所</h3>
            <p>{shop.location || "模擬店エリア"}</p>

            <a
              className="shop-modal-map-link"
              href={`/venue/map.html?map=${encodeURIComponent(
                shop.map || "stalls"
              )}`}
            >
              マップで確認する
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================
   模擬店ページのコンテンツ
========================= */

function ShopContent() {
  const [shops, setShops] = useState<ShopData[]>([]);
  const [selectedShop, setSelectedShop] =
    useState<ShopData | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // JSONを取得
  useEffect(() => {
    fetch("../data/shop.json")
      .then((response) => {
        if (!response.ok) {
          throw new Error(
            "模擬店データを取得できませんでした"
          );
        }

        return response.json();
      })
      .then((data: unknown) => {
        if (!Array.isArray(data)) {
          throw new Error(
            "模擬店データの形式が正しくありません"
          );
        }

        setShops(data as ShopData[]);
      })
      .catch((error: unknown) => {
        console.error(error);
        setError(
          "模擬店の情報を読み込めませんでした。"
        );
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // モーダル表示中の操作
  useEffect(() => {
    if (!selectedShop) {
      return;
    }

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedShop(null);
      }
    };

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.removeEventListener(
        "keydown",
        handleKeyDown
      );

      document.body.style.overflow =
        previousOverflow;
    };
  }, [selectedShop]);

  // 読み込み状態
  if (loading) {
    return (
      <main className="shop-page">
        <p>読み込み中...</p>
      </main>
    );
  }

  // エラー状態
  if (error) {
    return (
      <main className="shop-page">
        <p className="shop-error">{error}</p>
      </main>
    );
  }

  const foodShops = shops.filter(
    (shop) => shop.category === "food"
  );

  const experienceShops = shops.filter(
    (shop) => shop.category === "experience"
  );

  return (
    <>
      <main className="shop-page">
        <h1>模擬店紹介</h1>

        <ShopSection
          title="食べ物模擬店"
          shops={foodShops}
          onSelect={setSelectedShop}
        />

        <ShopSection
          title="体験型模擬店"
          shops={experienceShops}
          onSelect={setSelectedShop}
        />
      </main>

      {selectedShop && (
        <ShopModal
          shop={selectedShop}
          onClose={() => setSelectedShop(null)}
        />
      )}
    </>
  );
}

/* =========================
   ページ全体
========================= */

function Shop() {
  return (
    <>
      <Header />

      <ShopContent />

      <Footer />
    </>
  );
}

export default Shop;