import React from 'react';
import './home-2.css';

const Home: React.FC = () => {
  return (
    <div className="home-container">
      <div className="sidebar">
        <ul>
          <li><a href="#dashboard">ダッシュボード</a></li>
          <li><a href="#events">直近の行事予定</a></li>
          <li><a href="#tasks">タスク</a></li>
          <li><a href="#chat">役員間チャット</a></li>
        </ul>
      </div>
      <div className="dashboard">
        <h2>ダッシュボード</h2>
        <div className="dashboard-content">
          <div className="calendar">
            <h3>カレンダー</h3>
            {/* カレンダーのコンテンツ */}
          </div>
          <div className="upcoming-events">
            <h3>直近の行事予定</h3>
            {/* 行事予定のコンテンツ */}
          </div>
          <div className="tasks">
            <h3>タスク</h3>
            {/* タスクのコンテンツ */}
          </div>
          <div className="chat-preview">
            <h3>役員間チャットの内容プレビュー</h3>
            {/* チャットプレビューのコンテンツ */}
          </div>
        </div>
      </div>
      <div className="user-info">
        <div className="user-name">John Doe</div>
        <div className="user-position">学生会長</div>
        <button className="logout-button">ログアウト</button>
      </div>
    </div>
  );
};

export default Home;