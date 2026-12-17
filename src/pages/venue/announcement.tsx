import "../css/announcement.css";

import { useEffect, useState } from 'react';
//import './Announcements.css';

import Header from '../../components/header';
import Footer from '../../components/footer';

type AnnouncementImportance = 'normal' | 'important' | 'urgent';

type Announcement = {
    id: number | string;
    title: string;
    content: string;
    importance?: AnnouncementImportance;
    created_at?: string;
};

type AnnouncementResponse =
    | Announcement[]
    | {
        announcements: Announcement[];
    };

function AnnouncementItem({
    announcement,
}: {
    announcement: Announcement;
}) {
    const importance = ['normal', 'important', 'urgent'].includes(
        announcement.importance ?? 'normal',
    )
        ? announcement.importance ?? 'normal'
        : 'normal';

    const formattedDate = announcement.created_at
        ? new Date(announcement.created_at).toLocaleString('ja-JP', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
        })
        : null;

    return (
        <article className={`announcement-item ${importance}`}>
            <h3>{announcement.title}</h3>

            <p>{announcement.content}</p>

            {formattedDate && (
                <small>
                    投稿日：{formattedDate}
                </small>
            )}
        </article>
    );
}

export default function Announcements() {
    const [announcements, setAnnouncements] = useState<Announcement[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const controller = new AbortController();

        async function loadAnnouncements() {
            try {
                setLoading(true);
                setError('');

                const response = await fetch('/api/announcements', {
                    signal: controller.signal,
                });

                if (!response.ok) {
                    throw new Error('お知らせの取得に失敗しました。');
                }

                const data: AnnouncementResponse = await response.json();

                const items = Array.isArray(data)
                    ? data
                    : data.announcements;

                setAnnouncements(items);
            } catch (err) {
                if (err instanceof Error && err.name === 'AbortError') {
                    return;
                }

                setError(
                    err instanceof Error
                        ? err.message
                        : 'お知らせの取得中にエラーが発生しました。',
                );
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        loadAnnouncements();

        return () => controller.abort();
    }, []);

    /* async function handlePostButtonClick() {
        try {
            const response = await fetch(
                '/api/auth/check-announcement-access',
                {
                    method: 'GET',
                    credentials: 'include',
                },
            );

            const data = await response.json().catch(() => ({}));

            if (response.ok && data.ok) {
                window.location.href = '/announcements-post';
                return;
            }

            if (response.status === 401) {
                window.location.href =
                    '/announcement-login?redirect=' +
                    encodeURIComponent('/announcements-post');
                return;
            }

            if (response.status === 403) {
                window.alert(
                    'お知らせ投稿権限がないようです。管理者に問い合わせてください。',
                );
                return;
            }

            window.alert(
                data.error ?? '投稿権限の確認に失敗しました。',
            );
        } catch (err) {
            console.error('お知らせ投稿権限の確認に失敗しました。', err);
            window.alert('アクセス確認中にエラーが発生しました。');
        }
    } */

    return (
        <>
            <Header />
            <main className="announcements-page">
                <div className="announcement-container">
                    <h1 className="announcements-title">お知らせ</h1>

                    <section className="postcard">
                        <div className="section-header">
                            <h2>現在のお知らせ</h2>

                            {/* <button
                                type="button"
                                className="announcement-btn"
                                onClick={handlePostButtonClick}
                            >
                                お知らせを投稿
                            </button> */}
                        </div>

                        {loading ? (
                            <p className="announcements-state" role="status">
                                お知らせを読み込み中...
                            </p>
                        ) : error ? (
                            <div className="announcements-error" role="alert">
                                <p>{error}</p>
                                <button
                                    type="button"
                                    className="announcement-btn"
                                    onClick={() => window.location.reload()}
                                >
                                    再読み込み
                                </button>
                            </div>
                        ) : announcements.length === 0 ? (
                            <p className="announcements-state">
                                現在お知らせはありません。
                            </p>
                        ) : (
                            <div className="announcements-list">
                                {announcements.map((announcement) => (
                                    <AnnouncementItem
                                        key={announcement.id}
                                        announcement={announcement}
                                    />
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </main>
            <Footer />
        </>
    );
}
