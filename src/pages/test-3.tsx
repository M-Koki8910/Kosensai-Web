import React from 'react';
import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import './test-3.css';

interface UserProfile {
    name: string;
    role: string;
}

const App: React.FC = () => {
    const [userProfile, setUserProfile] = useState<UserProfile>({
        name: '山田太郎',
        role: '学生会会長',
    });

    // メニュー遷移用の関数（ダミー実装）
    const handleNavigate = (section: string) => {
        console.log(`遷移先：${section}`);
        alert(`${section} に移動します`);
    };

    return (
        <div className="app-container">
            {/* ヘッダーエリア */}
            <header className="top-header">
                <div className="header-left">
                    <h1>学生会タスクマネージャー</h1>
                </div>
                <div className="header-right">{/*  */}
                    <div className="user-info">
                        <span>現在役職：{userProfile.role}</span>
                        <span className="separator">/</span>
                        <span>{userProfile.name}</span>
                    </div>
                    <button onClick={() => alert('ログアウト機能（ダミー）')}>
                        ログアウト
                    </button>
                </div>
            </header>

            {/* メインレイアウト */}
            <main className="main-layout">
                {/* カラムメニュー */}
                <aside className="side-menu">
                    <nav className="menu-list">
                        {[
                            { label: 'ホーム', active: true },
                            { label: '行事予定カレンダー', active: false },
                            { label: 'タスク管理', active: false },
                            { label: '役員チャット', active: false },
                            { label: '設定', active: false },
                        ].map((item, index) => (
                            <button
                                key={index}
                                className={`menu-item ${item.active ? 'active' : ''}`}
                                onClick={() => handleNavigate(item.label)}
                            >
                                {item.label}
                            </button>
                        ))}
                    </nav>
                </aside>

                {/* ダッシュボードコンテンツエリア */}
                <section className="dashboard-content">
                    <div className="content-grid">

                        {/* セクション 1：行事予定カレンダー（プレビュー） */}
                        <div className="card card-preview">
                            <h2>📅 行事予定カレンダー</h2>
                            <div className="calendar-placeholder">
                                <div className="cal-header">2024 年 10 月</div>
                                <ul className="calendar-list">
                                    <li>10/03（水）・総会<br />10/05（金）・新入生歓迎</li>
                                    <li>10/10（水）・文化祭準備</li>
                                </ul>
                            </div>
                        </div>

                        {/* セクション 2：直近の行事予定リスト */}
                        <div className="card card-preview">
                            <h2>📋 直近の行事予定</h2>
                            <ul>
                                <li><strong>10/3 (水)</strong> - 第 48 回学生総会（会議室 A）</li>
                                <li><strong>10/5 (金)</strong> - 新入生歓迎集会（体育館）</li>
                                <li><strong>10/10 (水)</strong> - 文化祭準備委員会（オンライン）</li>
                            </ul>
                        </div>

                        {/* セクション 3：タスク管理一覧 */}
                        <div className="card card-preview">
                            <h2>📝 タスク管理一覧</h2>
                            <table className="task-table">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>担当者</th>
                                        <th>タスク内容</th>
                                        <th>期限</th>
                                        <th>ステータス</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td>#1042</td>
                                        <td>鈴木花子</td>
                                        <td>予算報告書の作成</td>
                                        <td>2024/10/05</td>
                                        <td class="status-done">完了済み</td>
                                    </tr>
                                    <tr>
                                        <td>#1043</td>
                                        <td>山田太郎（あなた）</td>
                                        <td>総会議案の修正確認</td>
                                        <td>2024/10/03 18:00</td>
                                        <td class="status-progress">進行中</td>
                                    </tr>
                                    <tr>
                                        <td>#1044</td>
                                        <td>田中一郎</td>
                                        <td>文化祭告知ポスター作成</td>
                                        <td>2024/10/12</td>
                                        <td class="status-pending">未着手</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        {/* セクション 4：役員間チャットプレビュー */}
                        <div className="card card-preview">
                            <h2>💬 役員間チャット（最新）</h2>
                            <div className="chat-placeholder">
                                <div className="msg user">山田会長：明日の総会、議案を提出してからお願
                                    いします。🙆</div>
                                <div className="msg system">[システム] 山部長がファイルを共有しました。
                                    <span class="time">10:45 AM</span></div>
                                <div className="msg user-2">田中部長：了解。議案書の提出は明後日の朝ま
                                    でに行います。</div>
                            </div>
                        </div>

                    </div>
                </section>
            </main>
        </div>
    );
};

export default App;