import "../css/bulletin.css";

import { useCallback, useEffect, useState } from 'react';
//import './Bulletin.css';

import Header from '../../components/header';
import Footer from '../../components/footer';

// API のデータ型
type PostStatus =
    | 'pending'
    | 'published'
    | 'review'
    | 'rejected'
    | 'hidden';

type ReactionType = 'thumbs_up' | 'heart';

interface Post {
    id: number | string;
    content: string;
    status: PostStatus;
    created_at: string;
    thumbs_up_count: number;
    heart_count: number;
    my_reactions?: ReactionType[];
}

type MessageType = 'success' | 'error' | 'info';

interface Message {
    type: MessageType;
    text: string;
}

const API_BASE = '/api';
const MAX_LENGTH = 500;

// 共通 API リクエスト
async function apiRequest<T>(
    path: string,
    options: RequestInit = {},
): Promise<T> {
    const response = await fetch(`${API_BASE}${path}`, {
        credentials: 'same-origin',
        ...options,
        headers: {
            ...(options.body ? { 'Content-Type': 'application/json' } : {}),
            ...options.headers,
        },
    });

    if (!response.ok) {
        let errorMessage = `通信に失敗した（HTTP ${response.status}）`;

        try {
            const body = await response.json();
            if (typeof body.message === 'string') {
                errorMessage = body.message;
            } else if (typeof body.error === 'string') {
                errorMessage = body.error;
            }
        } catch {
            // JSON 以外のエラーレスポンスは既定のメッセージを使用
        }

        throw new Error(errorMessage);
    }

    if (response.status === 204) {
        return undefined as T;
    }

    return response.json() as Promise<T>;
}

// 投稿一覧のレスポンス形式を吸収する
function normalizePosts(data: Post[] | { posts: Post[] }): Post[] {
    return Array.isArray(data) ? data : data.posts;
}

// 日時表示
function formatDate(dateString: string): string {
    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) {
        return dateString;
    }

    return new Intl.DateTimeFormat('ja-JP', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
    }).format(date);
}

// ステータス表示
function getStatusLabel(status: PostStatus): string {
    const labels: Record<PostStatus, string> = {
        pending: '審査待ち',
        published: '公開中',
        review: '確認中',
        rejected: '非公開',
        hidden: '非公開',
    };

    return labels[status] ?? '不明';
}

// メッセージ表示
function BulletinMessage({
    message,
}: {
    message: Message | null;
}) {
    if (!message) return null;

    return (
        <div
            className={`message show ${message.type}`}
            role={message.type === 'error' ? 'alert' : 'status'}
            aria-live="polite"
        >
            {message.text}
        </div>
    );
}

// 投稿フォーム
function PostForm({
    onSubmit,
    submitting,
}: {
    onSubmit: (content: string) => Promise<boolean>;
    submitting: boolean;
}) {
    const [content, setContent] = useState('');

    /* const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
  
      const trimmedContent = content.trim();
  
      if (!trimmedContent) return;
      if (trimmedContent.length > MAX_LENGTH) return;
  
      await onSubmit(trimmedContent);
      setContent('');
    }; */
    const handleSubmit = async (
        event: React.FormEvent<HTMLFormElement>,
    ) => {
        event.preventDefault();

        const trimmedContent = content.trim();

        if (!trimmedContent || trimmedContent.length > MAX_LENGTH) {
            return;
        }

        const succeeded = await onSubmit(trimmedContent);

        if (succeeded) {
            setContent('');
        }
    };

    return (
        <section className="postcard">
            <h2>投稿する</h2>

            <form onSubmit={handleSubmit}>
                <label className="sr-only" htmlFor="postContent">
                    投稿内容
                </label>

                <textarea
                    id="postContent"
                    value={content}
                    onChange={(event) => setContent(event.target.value)}
                    maxLength={MAX_LENGTH}
                    minLength={1}
                    placeholder="高専祭の情報を共有しよう"
                    required
                    disabled={submitting}
                />

                <div className="char-count">
                    <span>{content.length}</span>/{MAX_LENGTH}
                </div>

                <button
                    className="btn"
                    type="submit"
                    disabled={submitting || !content.trim()}
                >
                    {submitting ? '投稿中...' : '投稿'}
                </button>
            </form>

            <p className="post-note">
                投稿内容は審査後に公開される場合がございます。
            </p>
        </section>
    );
}

// リアクションボタン
function ReactionButton({
    type,
    count,
    active,
    disabled,
    onClick,
}: {
    type: ReactionType;
    count: number;
    active: boolean;
    disabled: boolean;
    onClick: () => void;
}) {
    const isHeart = type === 'heart';
    const label = isHeart ? 'いいね' : '参考になった';

    return (
        <button
            type="button"
            className={[
                'reaction-btn',
                isHeart ? 'heart' : '',
                active ? 'active' : '',
            ]
                .filter(Boolean)
                .join(' ')}
            onClick={onClick}
            disabled={disabled}
            aria-pressed={active}
            aria-label={`${label} ${count}件`}
        >
            <span aria-hidden="true">{isHeart ? '♥' : '👍'}</span>
            <span>{label}</span>
            <span>{count}</span>
        </button>
    );
}

// 投稿カード
function PostItem({
    post,
    reacting,
    onReact,
}: {
    post: Post;
    reacting: boolean;
    onReact: (postId: Post['id'], type: ReactionType) => Promise<void>;
}) {
    const myReactions = post.my_reactions ?? [];

    return (
        <article className="post-item">
            <div className="post-header">
                <time dateTime={post.created_at}>
                    {formatDate(post.created_at)}
                </time>

                <span className={`post-status ${post.status}`}>
                    {getStatusLabel(post.status)}
                </span>
            </div>

            <div className="post-body">
                <p className="post-content">{post.content}</p>

                <div className="post-reactions">
                    <ReactionButton
                        type="thumbs_up"
                        count={post.thumbs_up_count ?? 0}
                        active={myReactions.includes('thumbs_up')}
                        disabled={reacting}
                        onClick={() => onReact(post.id, 'thumbs_up')}
                    />

                    <ReactionButton
                        type="heart"
                        count={post.heart_count ?? 0}
                        active={myReactions.includes('heart')}
                        disabled={reacting}
                        onClick={() => onReact(post.id, 'heart')}
                    />
                </div>
            </div>
        </article>
    );
}

// 投稿一覧
function PostList({
    posts,
    loading,
    reactingPostId,
    onReact,
}: {
    posts: Post[];
    loading: boolean;
    reactingPostId: Post['id'] | null;
    onReact: (postId: Post['id'], type: ReactionType) => Promise<void>;
}) {
    if (loading) {
        return (
            <div className="loading" role="status">
                <div className="spinner" aria-hidden="true" />
                <p>投稿を読み込み中...</p>
            </div>
        );
    }

    if (posts.length === 0) {
        return <p className="empty-posts">投稿はありません。</p>;
    }

    return (
        <div className="post-list">
            {posts.map((post) => (
                <PostItem
                    key={post.id}
                    post={post}
                    reacting={reactingPostId === post.id}
                    onReact={onReact}
                />
            ))}
        </div>
    );
}

// ページ本体
export default function Bulletin() {
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [reactingPostId, setReactingPostId] =
        useState<Post['id'] | null>(null);
    const [message, setMessage] = useState<Message | null>(null);

    // 投稿一覧を取得
    const loadPosts = useCallback(async () => {
        setLoading(true);

        try {
            const data = await apiRequest<Post[] | { posts: Post[] }>('/posts');
            setPosts(normalizePosts(data));
        } catch (error) {
            setMessage({
                type: 'error',
                text:
                    error instanceof Error
                        ? error.message
                        : '投稿一覧の取得に失敗しました。',
            });
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadPosts();
    }, [loadPosts]);

    // 投稿する
    /* const handleSubmit = async (content: string) => {
        setSubmitting(true);
        setMessage(null);

        try {
            await apiRequest('/posts', {
                method: 'POST',
                body: JSON.stringify({ content }),
            });

            setMessage({
                type: 'success',
                text: '投稿を受け付けた。',
            });

            await loadPosts();
        } catch (error) {
            setMessage({
                type: 'error',
                text:
                    error instanceof Error
                        ? error.message
                        : '投稿に失敗した。',
            });
        } finally {
            setSubmitting(false);
        }
    }; */

    const handleSubmit = async (content: string): Promise<boolean> => {
        setSubmitting(true);
        setMessage(null);

        try {
            await apiRequest('/posts', {
                method: 'POST',
                body: JSON.stringify({ content }),
            });

            setMessage({
                type: 'success',
                text: '投稿を受け付けました。',
            });

            await loadPosts();
            return true;
        } catch (error) {
            setMessage({
                type: 'error',
                text:
                    error instanceof Error
                        ? error.message
                        : '投稿に失敗しました。',
            });

            return false;
        } finally {
            setSubmitting(false);
        }
    };

    // リアクションを追加・取消
    const handleReact = async (
        postId: Post['id'],
        type: ReactionType,
    ) => {
        setReactingPostId(postId);
        setMessage(null);

        try {
            await apiRequest(`/posts/${encodeURIComponent(String(postId))}/reactions`, {
                method: 'POST',
                body: JSON.stringify({ type }),
            });

            // サーバー側の集計結果を再取得する
            await loadPosts();
        } catch (error) {
            setMessage({
                type: 'error',
                text:
                    error instanceof Error
                        ? error.message
                        : 'リアクションに失敗しました。',
            });
        } finally {
            setReactingPostId(null);
        }
    };

    return (
        <>
        <Header />
        <main className="bulletin-page">
            <h1 className="bulletin-title">掲示板</h1>

            <div className="post-container">
                <BulletinMessage message={message} />

                <PostForm
                    onSubmit={handleSubmit}
                    submitting={submitting}
                />

                <section className="postcard">
                    <div className="post-list-heading">
                        <h2>最新投稿</h2>
                        <button
                            type="button"
                            className="refresh-btn"
                            onClick={() => void loadPosts()}
                            disabled={loading}
                        >
                            再読み込み
                        </button>
                    </div>

                    <PostList
                        posts={posts}
                        loading={loading}
                        reactingPostId={reactingPostId}
                        onReact={handleReact}
                    />
                </section>
            </div>
        </main>
        <Footer />
        </>
    );
}
