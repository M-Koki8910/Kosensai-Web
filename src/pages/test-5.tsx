import { useState } from 'react';
import type { ReactNode } from 'react';
import './test-5.css';

type MenuId = 'dashboard' | 'calendar' | 'tasks' | 'chat';
type Task = { id: number; title: string; owner: string; due: string; done: boolean };
type EventItem = { id: number; date: string; title: string; time: string; place: string };
type Message = { id: number; sender: string; role: string; text: string; time: string };

const MENU: { id: MenuId; label: string }[] = [
  { id: 'dashboard', label: 'ダッシュボード' },
  { id: 'calendar', label: '行事カレンダー' },
  { id: 'tasks', label: 'タスク' },
  { id: 'chat', label: '役員チャット' },
];

const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

const toKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const fromToday = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return toKey(d);
};

const formatDay = (key: string) => {
  const d = new Date(`${key}T00:00:00`);
  return `${d.getMonth() + 1}/${d.getDate()}（${WEEKDAYS[d.getDay()]}）`;
};

// サンプルデータ（日付は今日からの相対値）
const EVENTS: EventItem[] = [
  { id: 1, date: fromToday(1), title: '定例役員会', time: '16:30〜17:30', place: '学生会室' },
  { id: 2, date: fromToday(4), title: '予算委員会', time: '13:00〜14:30', place: '第2会議室' },
  { id: 3, date: fromToday(8), title: '新年度役員選挙の告示', time: '終日', place: '掲示板・Web' },
  { id: 4, date: fromToday(13), title: '球技大会 実行委員会', time: '15:00〜16:00', place: '体育館' },
];

const INITIAL_TASKS: Task[] = [
  { id: 1, title: '12月分の議事録を共有する', owner: '山田', due: fromToday(-1), done: false },
  { id: 2, title: '予算申請書を顧問に提出する', owner: '佐藤', due: fromToday(2), done: false },
  { id: 3, title: '選挙管理委員の名簿を確認する', owner: '山田', due: fromToday(5), done: false },
  { id: 4, title: '球技大会の体育館使用を申請する', owner: '鈴木', due: fromToday(7), done: false },
  { id: 5, title: '備品の貸出台帳を更新する', owner: '田中', due: fromToday(-3), done: true },
];

const MESSAGES: Message[] = [
  { id: 1, sender: '佐藤 花子', role: '会計', text: '予算申請書、今日中に下書きを共有します。', time: '9:12' },
  { id: 2, sender: '鈴木 一郎', role: '書記', text: '議事録は昨日分まで共有フォルダに入れました。', time: '9:40' },
  { id: 3, sender: '田中 美咲', role: '広報', text: '選挙告示のポスター案を作ったので、見てもらえますか？', time: '10:05' },
  { id: 4, sender: '佐藤 花子', role: '会計', text: '見ました。日程の表記だけ直してください。', time: '10:21' },
];

const Panel = ({
  title,
  onMore,
  children,
}: {
  title: string;
  onMore?: () => void;
  children: ReactNode;
}) => (
  <section className="panel">
    <div className="panel-head">
      <h3>{title}</h3>
      {onMore && (
        <button type="button" className="link-button" onClick={onMore}>
          すべて見る
        </button>
      )}
    </div>
    {children}
  </section>
);

const MonthCalendar = ({ eventDates }: { eventDates: Set<string> }) => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const blanks = new Date(year, month, 1).getDay();
  const lastDay = new Date(year, month + 1, 0).getDate();
  const days = Array.from({ length: lastDay }, (_, i) => i + 1);

  return (
    <div className="calendar">
      <p className="calendar-title">
        {year}年{month + 1}月
      </p>
      <div className="calendar-grid">
        {WEEKDAYS.map((w) => (
          <span key={w} className="calendar-weekday">
            {w}
          </span>
        ))}
        {Array.from({ length: blanks }, (_, i) => (
          <span key={`blank-${i}`} />
        ))}
        {days.map((day) => {
          const key = toKey(new Date(year, month, day));
          const cls = ['calendar-day'];
          if (day === now.getDate()) cls.push('is-today');
          if (eventDates.has(key)) cls.push('has-event');
          return (
            <span key={key} className={cls.join(' ')}>
              {day}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const EventList = ({ events }: { events: EventItem[] }) => (
  <ul className="event-list">
    {events.map((e) => (
      <li key={e.id}>
        <span className="event-date">{formatDay(e.date)}</span>
        <span className="event-body">
          <strong>{e.title}</strong>
          <span>
            {e.time}　{e.place}
          </span>
        </span>
      </li>
    ))}
  </ul>
);

const TaskList = ({
  tasks,
  onToggle,
  today,
}: {
  tasks: Task[];
  onToggle: (id: number) => void;
  today: string;
}) => (
  <ul className="task-list">
    {tasks.map((t) => (
      <li key={t.id} className={t.done ? 'is-done' : t.due < today ? 'is-late' : ''}>
        <label>
          <input type="checkbox" checked={t.done} onChange={() => onToggle(t.id)} />
          <span className="task-title">{t.title}</span>
        </label>
        <span className="task-meta">
          {t.owner}　期限 {formatDay(t.due)}
          {!t.done && t.due < today && '（期限切れ）'}
        </span>
      </li>
    ))}
  </ul>
);

const ChatList = ({ messages }: { messages: Message[] }) => (
  <ul className="chat-list">
    {messages.map((m) => (
      <li key={m.id}>
        <div className="chat-head">
          <strong>{m.sender}</strong>
          <span>{m.role}</span>
          <time>{m.time}</time>
        </div>
        <p>{m.text}</p>
      </li>
    ))}
  </ul>
);

const Home = () => {
  const [menu, setMenu] = useState<MenuId>('dashboard');
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);

  const today = toKey(new Date());
  const eventDates = new Set(EVENTS.map((e) => e.date));
  const toggleTask = (id: number) =>
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  const title = MENU.find((m) => m.id === menu)?.label ?? '';

  return (
    <div className="app">
      <aside className="sidebar">
        <h1 className="brand">学生会タスクマネージャー</h1>
        <nav aria-label="メインメニュー">
          <ul className="nav-list">
            {MENU.map((m) => (
              <li key={m.id}>
                <button
                  type="button"
                  className={`nav-item${menu === m.id ? ' is-active' : ''}`}
                  aria-current={menu === m.id ? 'page' : undefined}
                  onClick={() => setMenu(m.id)}
                >
                  {m.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      <div className="main">
        <header className="topbar">
          <h2 className="page-title">{title}</h2>
          <div className="user">
            <div className="user-text">
              <span className="user-name">山田 太郎</span>
              <span className="user-role">副会長</span>
            </div>
            <button type="button" className="logout" onClick={() => window.alert('ログアウトしました（仮）')}>
              ログアウト
            </button>
          </div>
        </header>

        <main className="content">
          {menu === 'dashboard' && (
            <div className="dashboard">
              <Panel title="今月のカレンダー" onMore={() => setMenu('calendar')}>
                <MonthCalendar eventDates={eventDates} />
              </Panel>
              <Panel title="直近の行事予定" onMore={() => setMenu('calendar')}>
                <EventList events={EVENTS.slice(0, 3)} />
              </Panel>
              <Panel title="未完了のタスク" onMore={() => setMenu('tasks')}>
                <TaskList tasks={tasks.filter((t) => !t.done).slice(0, 4)} onToggle={toggleTask} today={today} />
              </Panel>
              <Panel title="役員チャット（最新）" onMore={() => setMenu('chat')}>
                <ChatList messages={MESSAGES.slice(-3)} />
              </Panel>
            </div>
          )}
          {menu === 'calendar' && (
            <div className="dashboard">
              <Panel title="今月のカレンダー">
                <MonthCalendar eventDates={eventDates} />
              </Panel>
              <Panel title="行事予定">
                <EventList events={EVENTS} />
              </Panel>
            </div>
          )}
          {menu === 'tasks' && (
            <div className="single">
              <Panel title={`タスク（未完了 ${tasks.filter((t) => !t.done).length} 件）`}>
                <TaskList tasks={tasks} onToggle={toggleTask} today={today} />
              </Panel>
            </div>
          )}
          {menu === 'chat' && (
            <div className="single">
              <Panel title="役員チャット">
                <ChatList messages={MESSAGES} />
              </Panel>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Home;