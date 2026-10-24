
import { useState } from 'react';
import './schedule.css';

import Header from '../../components/header';
import Footer from '../../components/footer';

type Place = 'gym' | 'garden';

type ScheduleEvent = {
  id: string;
  day: 1 | 2;
  place: Place;
  title: string;
  start: number;
  end: number;
};

const EVENTS: ScheduleEvent[] = [
  {
    id: 'event-0',
    day: 1,
    place: 'gym',
    title: 'ゲストライブ',
    start: 11,
    end: 12,
  },
  {
    id: 'event-1',
    day: 1,
    place: 'gym',
    title: '吹奏楽部コンサート',
    start: 13,
    end: 14,
  },
  {
    id: 'event-2',
    day: 1,
    place: 'gym',
    title: '学生ライブ',
    start: 15,
    end: 19,
  },
  {
    id: 'event-6',
    day: 2,
    place: 'gym',
    title: 'カラオケ大会',
    start: 10,
    end: 11,
  },
  {
    id: 'event-7',
    day: 2,
    place: 'gym',
    title: 'ダンス有志ステージ',
    start: 11,
    end: 13,
  },
  {
    id: 'event-11',
    day: 2,
    place: 'gym',
    title: '抽選会（学生のみ参加可）',
    start: 16,
    end: 19,
  },
  {
    id: 'event-12',
    day: 1,
    place: 'garden',
    title: '模擬店紹介',
    start: 10,
    end: 11,
  },
  {
    id: 'event-3',
    day: 1,
    place: 'garden',
    title: '大食い大会',
    start: 12,
    end: 13,
  },
  {
    id: 'event-4',
    day: 2,
    place: 'gym',
    title: 'フィジーク',
    start: 14,
    end: 15,
  },
  {
    id: 'event-5',
    day: 1,
    place: 'garden',
    title: 'クイズ大会',
    start: 14,
    end: 15,
  },
  {
    id: 'event-8',
    day: 2,
    place: 'garden',
    title: '書道パフォーマンス',
    start: 9,
    end: 10,
  },
  {
    id: 'event-9',
    day: 2,
    place: 'garden',
    title: 'アベトーーク！',
    start: 11,
    end: 12,
  },
  {
    id: 'event-10',
    day: 2,
    place: 'garden',
    title: '腕相撲大会',
    start: 13,
    end: 14,
  },
];

const PLACES: { id: Place; label: string; description: string }[] = [
  {
    id: 'gym',
    label: '体育館',
    description: 'ライブ・ステージ企画',
  },
  {
    id: 'garden',
    label: '学びの庭',
    description: '参加型企画・屋外イベント',
  },
];

function formatTime(hour: number) {
  return `${String(hour).padStart(2, '0')}:00`;
}

export default function Schedule() {
  const [currentDay, setCurrentDay] = useState<1 | 2>(1);
  const [currentPlace, setCurrentPlace] = useState<Place>('gym');

  const selectedPlace = PLACES.find(
    (place) => place.id === currentPlace,
  )!;

  const filteredEvents = EVENTS
    .filter(
      (event) =>
        event.day === currentDay && event.place === currentPlace,
    )
    .sort((a, b) => a.start - b.start);

  return (
    <>
    <Header />
    <main className="schedule-page">
      <header className="schedule-page-header">
        <span className="schedule-eyebrow">KOSENSAI 2026</span>
        <h1>スケジュール</h1>
        <p>
          見たい日程と会場を選んで、
          <br className="schedule-mobile-break" />
          イベントの開催時間を確認しよう。
        </p>
      </header>

      <section className="schedule-content" aria-label="イベントスケジュール">
        <div className="schedule-day-selector" aria-label="開催日">
          <button
            type="button"
            className={`schedule-day-option ${
              currentDay === 1 ? 'is-active' : ''
            }`}
            aria-pressed={currentDay === 1}
            onClick={() => setCurrentDay(1)}
          >
            <span className="schedule-day-number">DAY 01</span>
            <span className="schedule-day-label">1日目</span>
          </button>

          <button
            type="button"
            className={`schedule-day-option ${
              currentDay === 2 ? 'is-active' : ''
            }`}
            aria-pressed={currentDay === 2}
            onClick={() => setCurrentDay(2)}
          >
            <span className="schedule-day-number">DAY 02</span>
            <span className="schedule-day-label">2日目</span>
          </button>
        </div>

        <div className="schedule-section-heading">
          <div>
            <span className="schedule-section-kicker">LOCATION</span>
            <h2>会場を選ぶ</h2>
          </div>
          <span className="schedule-current-day">
            DAY 0{currentDay}
          </span>
        </div>

        <div className="schedule-place-selector" aria-label="会場">
          {PLACES.map((place) => (
            <button
              key={place.id}
              type="button"
              className={`schedule-place-option ${
                currentPlace === place.id ? 'is-active' : ''
              }`}
              aria-pressed={currentPlace === place.id}
              onClick={() => setCurrentPlace(place.id)}
            >
              <span className="schedule-place-indicator" />
              <span className="schedule-place-copy">
                <span className="schedule-place-name">{place.label}</span>
                <span className="schedule-place-description">
                  {place.description}
                </span>
              </span>
              <span className="schedule-place-arrow" aria-hidden="true">
                →
              </span>
            </button>
          ))}
        </div>

        <section className="schedule-timeline" aria-live="polite">
          <div className="schedule-timeline-header">
            <div>
              <span className="schedule-section-kicker">
                EVENT TIMELINE
              </span>
              <h2>{selectedPlace.label}の予定</h2>
            </div>
            <span className="schedule-event-count">
              {filteredEvents.length}
              <span> EVENTS</span>
            </span>
          </div>

          {filteredEvents.length > 0 ? (
            <div className="schedule-event-list">
              {filteredEvents.map((event, index) => (
                <article className="schedule-event-item" key={event.id}>
                  <div className="schedule-event-time">
                    <span>{formatTime(event.start)}</span>
                    <span className="schedule-event-time-line" />
                    <span>{formatTime(event.end)}</span>
                  </div>

                  <div className="schedule-event-card">
                    <div className="schedule-event-card-top">
                      <span className="schedule-event-index">
                        EVENT {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="schedule-event-duration">
                        {event.end - event.start}時間
                      </span>
                    </div>

                    <h3>{event.title}</h3>

                    <div className="schedule-event-card-bottom">
                      <span className="schedule-event-location">
                        {selectedPlace.label}
                      </span>
                      <a
                        className="schedule-event-link"
                        href={`/enjoy/event.html?event=${encodeURIComponent(event.id)}`}
                        aria-label={`${event.title}の詳細を見る`}
                      >
                        詳細を見る <span aria-hidden="true">→</span>
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="schedule-empty">
              <span className="schedule-empty-mark" aria-hidden="true">
                —
              </span>
              <h3>現在、掲載されているイベントはありません</h3>
              <p>別の日程や会場を選択して確認してください。</p>
            </div>
          )}
        </section>

        <p className="schedule-note">
          ※ 開催時間は予定です。状況により変更となる場合があります。
        </p>
      </section>
    </main>
    <Footer />
    </>
  );
}
