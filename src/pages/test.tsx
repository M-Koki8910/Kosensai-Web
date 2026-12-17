import React, { useState } from 'react';

// --- 型定義 (Type Definitions) ---

interface UserProfile {
  name: string;
  position: string; // e.g., "学生委員長", "会計担当"
}

interface TaskItem {
  id: number;
  title: string;
  deadline: string;
  status: 'todo' | 'doing' | 'done';
}

interface EventItem {
  date: string;
  event: string;
  time: string;
}

interface ChatMessage {
  senderName: string;
  content: string;
  timestamp: string;
}

// --- サンプルデータ (Mock Data) ---

const MOCK_USER: UserProfile = {
  name: "山田 太郎",
  position: "副委員長",
};

const MOCK_TASKS: TaskItem[] = [
  { id: 1, title: "総選挙準備資料作成", deadline: "2023/11/30", status: 'doing' },
  { id: 2, title: "予算書提出", deadline: "2023/12/05", status: 'todo' },
  { id: 3, title: "役員会開催準備", deadline: "2023/11/28", status: 'done' },
];

const MOCK_EVENTS: EventItem[] = [
  { date: "今日", event: "学生委員長会議", time: "17:00 - 19:00" },
  { date: "明日", event: "年度計画書提出期限", time: "23:59 まで" },
  { date: "12/10", event: "総選挙当日", time: "全日" },
];

const MOCK_CHAT: ChatMessage[] = [
  { senderName: "山田太郎 (自分)", content: "今日の資料、進んでいますか？",
timestamp: "14:30" },
  { senderName: "佐藤花子", content: "もうほぼ完成です！確認します", timestamp:
"14:35" },
];

// --- スタイル定義 (CSS-in-JS / Tailwind-like CSS) ---
// Tailwind を導入していない場合は、スタイルとしてインライン処理しています。
const styles = {
  container: {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica,Arial, sans-serif',
    minHeight: '100vh',
    display: 'flex',
    backgroundColor: '#f3f4f6', // 全体的な背景色
    color: '#1f2937',
  },
  sidebar: {
    width: '250px',
    backgroundColor: '#1e293b', // Navy Blue-ish
    color: 'white',
    display: 'flex',
    flexDirection: 'column',
    padding: '20px',
    boxShadow: '4px 0 10px rgba(0,0,0,0.1)',
    zIndex: 10,
  },
  logo: {
    fontSize: '1.5rem',
    fontWeight: 'bold',
    marginBottom: '30px',
    color: '#60a5fa', // Blue-400
  },
  menuButton: (isActive: boolean) => ({
    background: isActive ? 'rgba(96, 165, 250, 0.2)' : 'transparent',
    color: isActive ? '#60a5fa' : '#cbd5e1',
    padding: '12px',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    display: 'flex',
    alignItems: 'center',
    fontSize: '0.9rem',
    textDecoration: 'none',
    whiteSpace: 'nowrap' as const,
    marginBottom: '5px',
  }),
  mainContent: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden', // スクロールをメインエリアに制限
  },
  header: {
    height: '64px',
    backgroundColor: 'white',
    borderBottom: '1px solid #e5e7eb',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0 24px',
    flexShrink: 0,
  },
  headerUserInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  avatar: {
    width: '36px',
    height: '36px',
    backgroundColor: '#93c5fd',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#1e40af',
    fontWeight: 'bold',
  },
  username: {
    display: 'flex',
    flexDirection: 'column',
  },
  name: { fontSize: '1rem', fontWeight: '600' },
  role: { fontSize: '0.75rem', color: '#6b7280' },
  logoutBtn: {
    backgroundColor: '#ef4444', // Red-500
    color: 'white',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '0.85rem',
  },
  dashboardGrid: {
    flex: 1,
    padding: '24px',
    overflowY: 'auto' as const,
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', // レスポンシブなグリッド
    gap: '24px',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    transition: 'transform 0.2s',
  },
  sectionTitle: {
    fontSize: '1.25rem',
    fontWeight: 'bold',
    marginBottom: '16px',
    color: '#374151',
    borderBottom: '2px solid #f3f4f6',
    paddingBottom: '8px',
  },
  calendarBlock: {
    flex: 1,
    position: 'relative' as const,
    overflow: 'hidden',
    color: '#cbd5e1',
    fontSize: '2rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskItem: (status: string) => ({
    backgroundColor: status === 'done' ? '#d1fae5' : status === 'doing' ? '#fef9c3' :
'#f3f4f6',
    borderLeft: `4px solid ${status === 'done' ? '#10b981' : status === 'doing' ?
'#ca8a04' : '#cbd5e1'}`,
    padding: '12px',
    marginBottom: '8px',
    borderRadius: '4px',
    fontSize: '0.9rem',
  }),
  chatBubble: {
    backgroundColor: '#f1f5f9',
    padding: '10px 14px',
    borderRadius: '12px',
    marginBottom: '8px',
    maxWidth: '100%',
    fontSize: '0.9rem',
  },
};

// --- コンポーネント本体 ---

const Home: React.FC = () => {
  // レイアウト制御用のステート (例：現在表示中のセクションなど)
  const [activeMenu, setActiveMenu] = useState('dashboard');

  return (
    <div style={styles.container}>
      {/* 1. 左サイドバー (カラムメニュー) */}
      <aside style={styles.sidebar}>
        <div style={styles.logo}>🔹 学生会タスクマネージャー</div>

        <nav style={{ display: 'flex', flexDirection: 'column' }}>
          { [
            { id: 'dashboard', label: 'ダッシュボード (ホーム)' },
            { id: 'calendar', label: '行事・カレンダー' },
            { id: 'tasks', label: 'タスク管理' },
            { id: 'members', label: '役員メンバー' },
            { id: 'chat', label: 'チャットルーム' },
            { id: 'settings', label: '設定' },
          ].map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`} // ロジック的にリンク先を設定
              style={styles.menuButton(activeMenu === item.id)}
              onClick={() => setActiveMenu(item.id)}
            >
              {item.label}
            </a>
          ))}

          <div style={{ flex: 1 }} /> {/* フラックスパッダ */}

          <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: 'auto',
marginBottom: '10px' }}>
            © 2023 Student Council
          </div>
        </nav>
      </aside>

      {/* 2. メインエリア */}
      <main style={styles.mainContent}>

        {/* ヘッダー (右上にユーザー情報・ログアウトボタン) */}
        <header style={styles.header}>
          <h1 style={{ margin: 0, fontSize: '1.5rem' }}>
            {activeMenu === 'dashboard' ? 'ホームダッシュボード' :
activeMenu.toUpperCase()}
          </h1>

          <div style={styles.headerUserInfo}>
            <div style={styles.avatar}>
              {MOCK_USER.name.charAt(0)}
            </div>
            <div style={styles.username}>
              <span style={styles.name}>{MOCK_USER.name}</span>
              <span style={styles.role}>{MOCK_USER.position}</span>
            </div>
            {/* ログアウトボタン */}
            <button style={styles.logoutBtn}>ログアウト</button>
          </div>
        </header>

        {/* コンテンツダッシュボード (カレンダー、タスクなど) */}
        <div style={styles.dashboardGrid}>

          {/* カラム 1: カレンダー & 予定 */}
          <div style={{ ...styles.card, gridColumn: 'span' }} >
            <h3 style={styles.sectionTitle}>行事予定</h3>
            <p style={{ fontSize: '0.85rem', color: '#666' }}>
              ここには日付付きの背景画像などを配置するのが理想ですが、シンプルに文字
列のみ
            </p>
            <div style={{...styles.calendarBlock, height: '200px'}}>
              <div>Calendar View<br/>(画像なし)</div>
            </div>

            <h4 style={{marginTop: '15px', fontSize: '0.9rem', color: '#666'}}>- 直近の
予定 -</h4>
            {MOCK_EVENTS.map((evt, index) => (
              <div key={index} style={{fontSize: '0.85rem', borderBottom: '1px dashed#eee', paddingBottom: '5px', marginBottom: '5px'}}>
                <span style={{fontWeight: 'bold', color:'#374151'}}>{evt.date}</span> {evt.event} ({evt.time})
              </div>
            ))}
          </div>

          {/* カラム 2: タスクリスト */}
          <div style={styles.card}>
            <h3 style={styles.sectionTitle}>タスク管理</h3>
            {MOCK_TASKS.map((task) => (
              <div key={task.id} style={styles.taskItem(task.status)}>
                <div style={{display:'flex', justifyContent:'space-between'}}>
                  <span>{task.title}</span>
                  <span style={{fontSize: '0.8rem',
color:'#6b7280'}}>{task.deadline}</span>
                </div>
                <div style={{fontSize: '0.75rem', marginTop:'4px'}}>
                  {task.status === 'todo' && '⏳ 待機中'}
                  {task.status === 'doing' && '🚧 進行中'}
                  {task.status === 'done' && '✅ 完了'}
                </div>
              </div>
            ))}

            <button style={{marginTop:'auto', padding: '8px', background:'#e0e7ff',
border:'none', borderRadius:'4px', cursor:'pointer'}}>
              + 新しいタスク追加
            </button>
          </div>

          {/* カラム 3: チャットプレビュー */}
          <div style={styles.card}>
             <h3 style={styles.sectionTitle}>役員間チャット</h3>
             <div style={{display:'flex', flexDirection:'column', height:'100%'}}>
               {MOCK_CHAT.map((msg, index) => (
                 <div key={index} style={styles.chatBubble}>
                   <span style={{fontWeight:'bold', fontSize:
'0.8rem'}}>{msg.senderName}</span>
                   {msg.content}
                 </div>
               ))}
             </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default Home;