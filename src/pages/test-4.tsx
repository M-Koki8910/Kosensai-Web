import React, { useState } from 'react';

// サンプルデータ
const EVENTS = [
  { id: 1, date: '2023/10/15', title: '秋の文化祭準備会議', time: '10:00 - 12:00' },
  { id: 2, date: '2023/10/18', title: '役員総会', time: '14:00 - 16:00' },
  { id: 3, date: '2023/10/20', title: '体育館リノベーション完了報告', time: '13:00 - 15:00' },
  { id: 4, date: '2023/10/25', title: '迎新会準備', time: '09:00 - 12:00' },
];

const TASKS = [
  { id: 101, title: '文化祭のメインステージデザイン確定', completed: true },
  { id: 102, title: '役員総会の議事録作成', completed: false },
  { id: 103, title: '体育館の床板交換完了確認', completed: false },
  { id: 104, title: '迎新会のプログラム表作成', completed: true },
];

const CHAT_MESSAGES = [
  { sender: '学長', text: '文化祭の予算調整、進捗はどうなっていますか？', time: '10:30' },
  { sender: '副学長', text: '予算案の最終確認を明日までにお願いいたします。', time: '10:35' },
  { sender: '書記', text: '議事録のドラフトを付けたので、確認をお願いします。', time: '11:00' },
];

// コンポーネント：サイドバーメニュー
const Sidebar: React.FC = () => {
  const [activeMenu, setActiveMenu] = useState('home');

  const menuItems = [
    { id: 'home', label: 'ホーム', icon: '🏠' },
    { id: 'calendar', label: '行事予定', icon: '📅' },
    { id: 'tasks', label: 'タスク管理', icon: '✅' },
    { id: 'chat', label: '役員チャット', icon: '💬' },
    { id: 'settings', label: '設定', icon: '⚙️' },
  ];

  return (
    <aside style={styles.sidebar}>
      <div style={styles.logo}>
        🎓 学生会タスクマネージャー
      </div>
      <nav style={styles.nav}>
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveMenu(item.id)}
            style={{
              ...styles.navItem,
              backgroundColor: activeMenu === item.id ? styles.navItemActive : 'transparent',
            }}
          >
            <span style={styles.navIcon}>{item.icon}</span>
            <span style={styles.navLabel}>{item.label}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
};

// コンポーネント：メイン画面（ダッシュボード）
const Dashboard: React.FC = () => {
  return (
    <main style={styles.mainContent}>
      <header style={styles.header}>
        <h1 style={styles.pageTitle}>ステータス：ホーム</h1>
        <div style={styles.userProfile}>
          <div style={styles.userName}>山田 太郎</div>
          <div style={styles.userRole}>学生会 副学長</div>
          <button style={styles.logoutBtn} onClick={() => alert('ログアウトされました')}>
            ログアウト
          </button>
        </div>
      </header>

      <div style={styles.dashboardGrid}>
        {/* カレンダー & 行事予定 */}
        <section style={styles.gridItem}>
          <div style={styles.sectionHeader}>
            <h2>📅 行事予定</h2>
          </div>
          <div style={styles.calendarPreview}>
            {/* カレンダーのイメージ */}
            <div style={styles.calendarIcon}>📆</div>
            <div style={styles.calendarBody}>
              {EVENTS.slice(0, 3).map((event) => (
                <div key={event.id} style={styles.eventCard}>
                  <span style={styles.eventDate}>{event.date}</span>
                  <h4 style={styles.eventTitle}>{event.title}</h4>
                  <span style={styles.eventTime}>{event.time}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* チャットプレビュー */}
        <section style={styles.gridItem}>
          <div style={styles.sectionHeader}>
            <h2>💬 役員室チャット</h2>
          </div>
          <div style={styles.chatPreview}>
            {CHAT_MESSAGES.map((msg, index) => (
              <div key={index} style={styles.chatBubble}>
                <strong>{msg.sender}</strong>
                <p>{msg.text}</p>
                <small>{msg.time}</small>
              </div>
            ))}
          </div>
        </section>

        {/* タスク管理 */}
        <section style={styles.gridItem}>
          <div style={styles.sectionHeader}>
            <h2>✅ 今週のアジェンダ</h2>
          </div>
          <div style={styles.taskList}>
            {TASKS.map((task) => (
              <div key={task.id} style={{
                ...styles.taskItem,
                opacity: task.completed ? 0.6 : 1,
                textDecoration: task.completed ? 'line-through' : 'none',
                cursor: 'pointer'
              }}>
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => {}} // 実際のアクションロジックは必要
                />
                <span>{task.title}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
};

// コンポーネント：全体レイアウト
const App: React.FC = () => {
  return (
    <div style={styles.appContainer}>
      <Sidebar />
      <Dashboard />
    </div>
  );
};

// CSS-in-JS によるスタイル定義
const styles: Record<string, React.CSSProperties> = {
  appContainer: {
    display: 'flex',
    flexDirection: 'row',
    height: '100vh',
    fontFamily: "'Helvetica Neue', Arial, sans-serif",
    color: '#333',
    backgroundColor: '#f4f6f9',
  },
  sidebar: {
    width: '260px',
    backgroundColor: '#2c3e50',
    color: 'white',
    display: 'flex',
    flexDirection: 'column',
    padding: '20px',
    boxShadow: '2px 0 5px rgba(0,0,0,0.1)',
  },
  logo: {
    fontSize: '18px',
    fontWeight: 'bold',
    marginBottom: '30px',
    textAlign: 'center',
    padding: '10px',
    borderBottom: '1px solid #34495e',
  },
  nav: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px 15px',
    cursor: 'pointer',
    borderRadius: '8px',
    transition: 'background-color 0.2s',
    border: 'none',
    color: 'white',
    fontSize: '14px',
  },
  navItemActive: {
    backgroundColor: '#3498db',
  },
  navIcon: {
    fontSize: '18px',
  },
  navLabel: {
    fontWeight: '500',
  },
  mainContent: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden', // スクロール制御
  },
  header: {
    backgroundColor: 'white',
    padding: '15px 30px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    boxShadow: '0 2px 5px rgba(0,0,0,0.05)',
    zIndex: 10,
  },
  pageTitle: {
    margin: 0,
    fontSize: '24px',
    fontWeight: 'bold',
  },
  userProfile: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
  },
  userName: {
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  userRole: {
    fontSize: '12px',
    color: '#7f8c8d',
    backgroundColor: '#ecf0f1',
    padding: '4px 8px',
    borderRadius: '4px',
  },
  logoutBtn: {
    backgroundColor: '#e74c3c',
    color: 'white',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px',
  },
  dashboardGrid: {
    flex: 1,
    padding: '30px',
    overflowY: 'auto',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
    gap: '25px',
  },
  gridItem: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    display: 'flex',
    flexDirection: 'column',
  },
  sectionHeader: {
    marginBottom: '15px',
    borderBottom: '1px solid #eee',
    paddingBottom: '10px',
  },
  calendarIcon: {
    fontSize: '48px',
    marginBottom: '10px',
    textAlign: 'center',
  },
  calendarBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  eventCard: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '10px',
    backgroundColor: '#f8f9fa',
    borderRadius: '6px',
    borderLeft: '4px solid #3498db',
  },
  eventDate: {
    fontWeight: 'bold',
    color: '#3498db',
    fontSize: '14px',
  },
  eventTitle: {
    flex: 1,
    padding: '0 10px',
    fontSize: '14px',
  },
  eventTime: {
    fontSize: '12px',
    color: '#7f8c8d',
  },
  chatPreview: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    maxHeight: '400px',
    overflowY: 'auto',
  },
  chatBubble: {
    backgroundColor: '#f1f2f6',
    padding: '10px',
    borderRadius: '8px',
    border: '1px solid #e1e2e6',
  },
  taskList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  taskItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px',
    backgroundColor: '#f8f9fa',
    borderRadius: '6px',
  },
};

export default App;