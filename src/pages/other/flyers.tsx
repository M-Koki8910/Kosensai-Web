import "./flyers.css";
import { useEffect, useRef, useState } from "react";
import type { TouchEvent } from "react";
import Header from "../../components/header";
import Footer from "../../components/footer";

// ページ数が変わったらここを変更する
const TOTAL_PAGES = 6;
const MIN_ZOOM = 0.5;
const MAX_ZOOM = 2;
const ZOOM_STEP = 0.1;
const SWIPE_THRESHOLD = 50;

const pages = Array.from({ length: TOTAL_PAGES }, (_, i) => i + 1);

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

// 小数の誤差（0.30000000004など）を防ぐため小数第1位で丸める
const roundZoom = (value: number) => Math.round(value * 10) / 10;

const getPageSrc = (page: number) => `/images/flyers/${page}.svg`;

const getPageAlt = (page: number) =>
  `第61回 高専祭 ポスター・パンフレット ${page}ページ目`;

/* ==========================================
   サブコンポーネント
========================================== */

type FlyerControlsProps = {
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
};

function FlyerControls({ zoom, onZoomIn, onZoomOut, onReset }: FlyerControlsProps) {
  return (
    <div className="flyer-controls">
      <button
        type="button"
        className="flyer-control-button"
        onClick={onZoomOut}
        aria-label="縮小"
      >
        −
      </button>

      <span className="flyer-zoom-value">{Math.round(zoom * 100)}%</span>

      <button
        type="button"
        className="flyer-control-button"
        onClick={onZoomIn}
        aria-label="拡大"
      >
        ＋
      </button>

      <button
        type="button"
        className="flyer-control-button flyer-reset-button"
        onClick={onReset}
      >
        リセット
      </button>
    </div>
  );
}

type FlyerThumbnailsProps = {
  currentPage: number;
  onSelect: (page: number) => void;
};

function FlyerThumbnails({ currentPage, onSelect }: FlyerThumbnailsProps) {
  return (
    <div className="flyer-thumbnails" aria-label="ページ一覧">
      {pages.map((page) => (
        <button
          key={page}
          type="button"
          className={`flyer-thumbnail ${currentPage === page ? "active" : ""}`}
          onClick={() => onSelect(page)}
          aria-label={`${page}ページ目を表示`}
        >
          <img src={getPageSrc(page)} alt={`${page}ページ目`} loading="lazy" />
        </button>
      ))}
    </div>
  );
}

/* ==========================================
   ページ本体
========================================== */

function FlyersPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [zoom, setZoom] = useState(1);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const goToPage = (page: number) => {
    setCurrentPage(clamp(page, 1, TOTAL_PAGES));
  };

  const zoomIn = () =>
    setZoom((z) => clamp(roundZoom(z + ZOOM_STEP), MIN_ZOOM, MAX_ZOOM));

  const zoomOut = () =>
    setZoom((z) => clamp(roundZoom(z - ZOOM_STEP), MIN_ZOOM, MAX_ZOOM));

  const resetZoom = () => setZoom(1);

  /* ------------------------------------------
     キーボード操作（←→）
  ------------------------------------------ */
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") {
        setCurrentPage((p) => clamp(p - 1, 1, TOTAL_PAGES));
      }
      if (event.key === "ArrowRight") {
        setCurrentPage((p) => clamp(p + 1, 1, TOTAL_PAGES));
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  /* ------------------------------------------
     スワイプ操作
     横方向の移動が縦より大きい場合のみページ変更
  ------------------------------------------ */
  const handleTouchStart = (event: TouchEvent<HTMLImageElement>) => {
    const touch = event.changedTouches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (event: TouchEvent<HTMLImageElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start) return;

    const touch = event.changedTouches[0];
    const diffX = touch.clientX - start.x;
    const diffY = touch.clientY - start.y;

    if (Math.abs(diffX) > SWIPE_THRESHOLD && Math.abs(diffX) > Math.abs(diffY)) {
      goToPage(currentPage + (diffX < 0 ? 1 : -1));
    }
  };

  return (
    <>
      <Header />

      <main className="container-section flyers-page">
        <h2>ポスター・パンフレット</h2>

        <p className="flyers-lead">
          第61回 高専祭のポスター・パンフレットをご覧いただけます。
        </p>

        <section className="flyer-viewer" aria-label="ポスター・パンフレット閲覧">
          {/* ページ表示 */}
          <div className="flyer-page-counter">
            <span>{currentPage}</span>
            <span aria-hidden="true"> / </span>
            <span>{TOTAL_PAGES}</span>
          </div>

          {/* 閲覧エリア */}
          <div className="flyer-viewer-stage">
            <button
              type="button"
              className="flyer-nav flyer-prev"
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
              aria-label="前のページ"
            >
              ‹
            </button>

            <div className="flyer-image-wrapper">
              <img
                className="flyer-image"
                src={getPageSrc(currentPage)}
                alt={getPageAlt(currentPage)}
                draggable={false}
                style={{ transform: `scale(${zoom})` }}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
              />
            </div>

            <button
              type="button"
              className="flyer-nav flyer-next"
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === TOTAL_PAGES}
              aria-label="次のページ"
            >
              ›
            </button>
          </div>

          {/* 拡大・縮小 */}
          <FlyerControls
            zoom={zoom}
            onZoomIn={zoomIn}
            onZoomOut={zoomOut}
            onReset={resetZoom}
          />

          {/* サムネイル */}
          <FlyerThumbnails currentPage={currentPage} onSelect={goToPage} />
        </section>
      </main>

      <Footer />
    </>
  );
}

export default FlyersPage;