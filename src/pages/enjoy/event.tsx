import "../css/event.css";
import { useEffect, useState } from "react";

import Header from "../../components/header";
import Footer from "../../components/footer";

import type { EventData } from "../../types/event";

/* =========================
   定数
========================= */

const FALLBACK_IMAGE = "/images/event.jpg";

const LOCATION_LABELS: Record<string, string> = {
  体育館: "第一体育館",
  学びの庭: "学びの庭",
  図書館: "図書館",
};

const LOCATION_ORDER: Record<number, string[]> = {
  1: ["体育館", "学びの庭", "図書館"],
  2: ["体育館", "学びの庭", "図書館"],
};

const LOCATION_KEYS: Record<string, string> = {
  体育館: "gym",
  学びの庭: "courtyard",
  図書館: "library",
};

/* =========================
   開始時刻の取得
========================= */

function parseEventStartMinutes(timeText: string): number {
  const match = String(timeText || "").match(/(\d{1,2}):(\d{2})/);

  if (!match) {
    return Number.MAX_SAFE_INTEGER;
  }

  return Number(match[1]) * 60 + Number(match[2]);
}

/* =========================
   イベントカード
========================= */

type EventCardProps = {
  event: EventData;
  onSelect: (event: EventData) => void;
};

function EventCard({ event, onSelect }: EventCardProps) {
  const productDisplay =
    event.product.length > 30
      ? `${event.product.substring(0, 30)}...`
      : event.product;

  return (
    <button
      type="button"
      className="card event-card"
      data-event-location={LOCATION_KEYS[event.location] || ""}
      onClick={() => onSelect(event)}
    >
      <img
        src={event.image || FALLBACK_IMAGE}
        alt={event.name}
        onError={(e) => {
          const image = e.currentTarget;

          if (!image.src.endsWith(FALLBACK_IMAGE)) {
            image.src = FALLBACK_IMAGE;
          }
        }}
      />

      <div className="card-body">
        <h3>{event.name}</h3>
      </div>

      <div className="detail" title={event.product}>
        {productDisplay}
      </div>
    </button>
  );
}

/* =========================
   会場別イベント一覧
========================= */

type EventLocationSectionProps = {
  location: string;
  events: EventData[];
  onSelect: (event: EventData) => void;
};

function EventLocationSection({
  location,
  events,
  onSelect,
}: EventLocationSectionProps) {
  if (events.length === 0) {
    return null;
  }

  return (
    <section className="event-location-section">
      <h4 className="event-location-heading">
        {LOCATION_LABELS[location] || location}
      </h4>

      <div className="grid event-day-grid">
        {events.map((event) => (
          <EventCard
            key={event.id}
            event={event}
            onSelect={onSelect}
          />
        ))}
      </div>
    </section>
  );
}

/* =========================
   日付別イベント一覧
========================= */

type EventDaySectionProps = {
  day: 1 | 2;
  events: EventData[];
  onSelect: (event: EventData) => void;
};

function EventDaySection({
  day,
  events,
  onSelect,
}: EventDaySectionProps) {
  const locations = LOCATION_ORDER[day] || [];

  return (
    <section className="event-day-section">
      <h3 className="event-day-heading">
        {day}日目
      </h3>

      {locations.map((location) => {
        const locationEvents = events
          .filter(
            (event) =>
              event.day === day &&
              event.location === location
          )
          .sort(
            (a, b) =>
              parseEventStartMinutes(a.time) -
              parseEventStartMinutes(b.time)
          );

        return (
          <EventLocationSection
            key={location}
            location={location}
            events={locationEvents}
            onSelect={onSelect}
          />
        );
      })}
    </section>
  );
}

/* =========================
   イベント詳細モーダル
========================= */

type EventModalProps = {
  event: EventData;
  onClose: () => void;
};

function EventModal({ event, onClose }: EventModalProps) {
  const mapUrl = `/venue/map.html?map=${encodeURIComponent(
    event.map || ""
  )}`;

  const scheduleUrl = `/venue/schedule.html?event=${encodeURIComponent(
    event.id
  )}`;

  return (
    <div
      className="modal"
      onClick={onClose}
    >
      <div
        className="modal-content"
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="close"
          aria-label="閉じる"
          onClick={onClose}
        >
          &times;
        </button>

        <img
          className="modal-image"
          src={event.image || FALLBACK_IMAGE}
          alt={event.name}
          onError={(e) => {
            const image = e.currentTarget;

            if (!image.src.endsWith(FALLBACK_IMAGE)) {
              image.src = FALLBACK_IMAGE;
            }
          }}
        />

        <div className="modal-body">
          <h2 id="event-modal-title">{event.name}</h2>

          <p className="modal-product">
            <strong>内容：</strong>
            {event.product}
          </p>

          <p className="modal-description">
            {event.description}
          </p>

          <div className="modal-meta-row">
            <div className="modal-time">
              <span className="modal-label">
                開催時間：
              </span>
              <span>{event.time || "時間未定"}</span>
            </div>

            <div className="modal-meta-links">
              <a href={scheduleUrl}>
                スケジュールを見る
              </a>
            </div>

            <div className="modal-location">
              <span className="modal-label">
                開催場所：
              </span>
              <span>{event.location || "未定"}</span>
            </div>

            <div className="modal-meta-links">
              <a href={mapUrl}>
                マップで確認する
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================
   イベントページのコンテンツ
========================= */

function EventContent() {
  const [events, setEvents] = useState<EventData[]>([]);
  const [selectedEvent, setSelectedEvent] =
    useState<EventData | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /* JSONを取得 */

  useEffect(() => {
    fetch("../data/event.json")
      .then((response) => {
        if (!response.ok) {
          throw new Error("イベントデータを取得できませんでした");
        }

        return response.json();
      })
      .then((data: unknown) => {
        if (!Array.isArray(data)) {
          throw new Error("イベントデータの形式が正しくありません");
        }

        setEvents(data as EventData[]);
      })
      .catch((error: unknown) => {
        console.error(error);
        setError("イベント情報を読み込めませんでした。");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  /* モーダル表示中の操作 */

  useEffect(() => {
    if (!selectedEvent) {
      return;
    }

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedEvent(null);
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [selectedEvent]);

  /* URLのクエリパラメータを同期 */

  useEffect(() => {
    const url = new URL(window.location.href);

    if (selectedEvent) {
      url.searchParams.set("event", selectedEvent.id);
    } else {
      url.searchParams.delete("event");
    }

    window.history.replaceState({}, "", url);
  }, [selectedEvent]);

  /* URLから初期表示を復元 */

  useEffect(() => {
    if (loading || error) {
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const initialEventId = params.get("event");
    const initialLocation = params.get("location");

    if (initialEventId) {
      const initialEvent = events.find(
        (event) => event.id === initialEventId
      );

      if (initialEvent) {
        setSelectedEvent(initialEvent);
        return;
      }
    }

    if (initialLocation) {
      requestAnimationFrame(() => {
        const locationCard = document.querySelector(
          `[data-event-location="${initialLocation}"]`
        );

        locationCard?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    }
  }, [loading, error, events]);

  /* 読み込み状態 */

  if (loading) {
    return (
      <main className="container-section shop-page">
        <p>読み込み中...</p>
      </main>
    );
  }

  /* エラー状態 */

  if (error) {
    return (
      <main className="container-section shop-page">
        <p className="event-error">{error}</p>
      </main>
    );
  }

  /* ページ本体 */

  return (
    <>
      <main className="container-section shop-page">
        <h1>イベント紹介</h1>

        <h2>ステージイベント</h2>

        <div id="event-grid">
          {([1, 2] as const).map((day) => (
            <EventDaySection
              key={day}
              day={day}
              events={events}
              onSelect={setSelectedEvent}
            />
          ))}
        </div>
      </main>

      {selectedEvent && (
        <EventModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
        />
      )}
    </>
  );
}

/* =========================
   ページ全体
========================= */

function Event() {
  return (
    <>
      <Header />
      <EventContent />
      <Footer />
    </>
  );
}

export default Event;