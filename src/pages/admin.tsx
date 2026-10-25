
import { useCallback, useEffect, useState } from "react";
import "./admin.css";

type PageId =
  | "dashboard"
  | "posts"
  | "ng-rules"
  | "announcements"
  | "analytics"
  | "logs"
  | "moderation-logs"
  | "publish";

type ApiRecord = Record<string, unknown>;

type NavItem = {
  id: PageId;
  label: string;
  title: string;
  description: string;
};

const navItems: NavItem[] = [
  {
    id: "dashboard",
    label: "ダッシュボード",
    title: "ダッシュボード",
    description: "高専祭サイトの運用状況",
  },
  {
    id: "posts",
    label: "投稿管理",
    title: "投稿管理",
    description: "掲示板の投稿を確認・管理する",
  },
  {
    id: "ng-rules",
    label: "NG判定ルール",
    title: "NG判定ルール管理",
    description: "投稿の自動判定に使用するルール",
  },
  {
    id: "announcements",
    label: "お知らせ管理",
    title: "お知らせ管理",
    description: "来場者向けのお知らせを作成・管理する",
  },
  {
    id: "analytics",
    label: "アナリティクス",
    title: "アナリティクス",
    description: "訪問者・スタンプ・抽選・イベント参加の状況",
  },
  {
    id: "logs",
    label: "操作ログ",
    title: "操作ログ",
    description: "管理操作の履歴",
  },
  {
    id: "moderation-logs",
    label: "審査ログ",
    title: "審査ログ",
    description: "投稿審査の履歴",
  },
  {
    id: "publish",
    label: "公開管理",
    title: "公開管理",
    description: "ページの公開状態を管理する",
  },
];

const endpointByPage: Partial<Record<PageId, string>> = {
  dashboard: "/api/admin/summary",
  posts: "/api/admin/posts",
  "ng-rules": "/api/admin/ng-rules",
  announcements: "/api/admin/announcements",
  logs: "/api/admin/logs",
  "moderation-logs": "/api/admin/moderation-logs",
  publish: "/api/admin/publish",
};

const analyticsEndpoints = [
  { label: "訪問者", endpoint: "/api/admin/visitors" },
  { label: "スタンプ記録", endpoint: "/api/admin/stamp-events" },
  { label: "地点別集計", endpoint: "/api/admin/stamp-summary" },
  { label: "抽選エントリー", endpoint: "/api/admin/lottery" },
  { label: "イベント参加", endpoint: "/api/admin/event-participants" },
  { label: "投稿集約", endpoint: "/api/admin/post-aggregations" },
];

async function apiRequest<T = unknown>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(endpoint, {
    ...options,
    credentials: "same-origin",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(
      message || `APIエラー: ${response.status} ${response.statusText}`,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

function asRecord(value: unknown): ApiRecord {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as ApiRecord;
  }

  return {};
}

function asArray(value: unknown): ApiRecord[] {
  if (Array.isArray(value)) {
    return value.map(asRecord);
  }

  const record = asRecord(value);

  for (const key of ["items", "rows", "results", "data", "records"]) {
    if (Array.isArray(record[key])) {
      return (record[key] as unknown[]).map(asRecord);
    }
  }

  return [];
}

function displayValue(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "boolean") return value ? "はい" : "いいえ";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function formatLabel(key: string): string {
  const labels: Record<string, string> = {
    id: "ID",
    title: "タイトル",
    content: "内容",
    body: "本文",
    status: "状態",
    created_at: "作成日時",
    updated_at: "更新日時",
    published_at: "公開日時",
    visitor_key: "訪問者キー",
    stamp_id: "スタンプID",
    action: "操作",
    result: "結果",
    location: "地点",
    type: "種類",
    pattern: "パターン",
    risk_score: "危険度",
    description: "説明",
    enabled: "有効",
    is_active: "有効",
    severity: "重要度",
    starts_at: "公開開始",
    ends_at: "公開終了",
    created_by: "作成者",
  };

  return labels[key] ?? key;
}

function getIdentifier(record: ApiRecord): string {
  return String(record.id ?? record.key ?? record.visitor_key ?? "");
}

function JsonTable({
  rows,
  emptyMessage = "データがありません",
}: {
  rows: ApiRecord[];
  emptyMessage?: string;
}) {
  if (rows.length === 0) {
    return <div className="admin-empty">{emptyMessage}</div>;
  }

  const keys = Array.from(
    new Set(rows.flatMap((row) => Object.keys(row))),
  ).filter((key) => !key.toLowerCase().includes("password"));

  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            {keys.map((key) => (
              <th key={key}>{formatLabel(key)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={getIdentifier(row) || index}>
              {keys.map((key) => (
                <td key={key} data-label={formatLabel(key)}>
                  <span className="admin-cell-value">
                    {displayValue(row[key])}
                  </span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StatCards({ data }: { data: ApiRecord }) {
  const entries = Object.entries(data).filter(
    ([, value]) =>
      typeof value === "number" || typeof value === "string",
  );

  if (entries.length === 0) {
    return (
      <div className="admin-empty">
        集計データがありません。APIのレスポンス形式を確認すること。
      </div>
    );
  }

  return (
    <div className="admin-stat-grid">
      {entries.map(([key, value]) => (
        <article className="admin-stat-card" key={key}>
          <div className="admin-stat-number">{displayValue(value)}</div>
          <div className="admin-stat-label">{formatLabel(key)}</div>
        </article>
      ))}
    </div>
  );
}

function PageHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="admin-page-header">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
    </div>
  );
}

export default function Admin() {
  const [page, setPage] = useState<PageId>("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [data, setData] = useState<unknown>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [analyticsEndpoint, setAnalyticsEndpoint] = useState(
    analyticsEndpoints[0].endpoint,
  );

  const currentPage =
    navItems.find((item) => item.id === page) ?? navItems[0];

  const loadPage = useCallback(async () => {
    const endpoint =
      page === "analytics"
        ? analyticsEndpoint
        : endpointByPage[page];

    if (!endpoint) return;

    setLoading(true);
    setError("");

    try {
      const result = await apiRequest(endpoint);
      setData(result);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "データの取得に失敗した",
      );
    } finally {
      setLoading(false);
    }
  }, [page, analyticsEndpoint]);

  useEffect(() => {
    void loadPage();
  }, [loadPage]);

  const runAction = async (
    endpoint: string,
    method: string,
    body?: ApiRecord,
  ) => {
    setError("");
    setNotice("");

    try {
      await apiRequest(endpoint, {
        method,
        ...(body ? { body: JSON.stringify(body) } : {}),
      });

      setNotice("操作が完了した");
      await loadPage();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "操作に失敗した",
      );
    }
  };

  const selectPage = (nextPage: PageId) => {
    setPage(nextPage);
    setMobileMenuOpen(false);
    setNotice("");
    setError("");
  };

  const exportStampCsv = () => {
    window.open(
      "/api/admin/stamp-events.csv",
      "_blank",
      "noopener,noreferrer",
    );
  };

  return (
    <div className="admin-app">
      <aside
        className={`admin-sidebar${mobileMenuOpen ? " is-open" : ""}`}
      >
        <div className="admin-sidebar-brand">
          <span className="admin-brand-mark">K</span>
          <div>
            <strong>高専祭</strong>
            <span>ADMINISTRATION</span>
          </div>
        </div>

        <nav className="admin-nav" aria-label="管理メニュー">
          {navItems.map((item) => (
            <button
              type="button"
              key={item.id}
              className={`admin-nav-item${page === item.id ? " is-active" : ""}`}
              onClick={() => selectPage(item.id)}
            >
              {item.label}
            </button>
          ))}

          <button
            type="button"
            className="admin-nav-item admin-nav-back"
            onClick={() => window.location.assign("/")}
          >
            サイトトップへ戻る
          </button>
        </nav>
      </aside>

      {mobileMenuOpen && (
        <button
          type="button"
          className="admin-sidebar-overlay"
          aria-label="メニューを閉じる"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <div className="admin-main-column">
        <header className="admin-topbar">
          <button
            type="button"
            className="admin-menu-toggle"
            aria-label="メニューを開く"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            ☰
          </button>

          <div className="admin-topbar-title">管理コンソール</div>

          <div className="admin-auth-note">
            Basic認証で保護された管理画面
          </div>
        </header>

        <main className="admin-content">
          <PageHeader
            title={currentPage.title}
            description={currentPage.description}
          />

          {error && (
            <div className="admin-alert is-error" role="alert">
              {error}
            </div>
          )}

          {notice && (
            <div className="admin-alert is-success" role="status">
              {notice}
            </div>
          )}

          <div className="admin-toolbar">
            <span className="admin-data-status">
              {loading ? "読み込み中…" : "最新データ"}
            </span>
            <button
              type="button"
              className="admin-button"
              onClick={() => void loadPage()}
              disabled={loading}
            >
              更新
            </button>
          </div>

          {page === "dashboard" && (
            <section className="admin-panel">
              <h2>運用サマリー</h2>
              <StatCards data={asRecord(data)} />
              <p className="admin-help">
                集計項目は <code>GET /api/admin/summary</code> のレスポンスに応じて表示される。
              </p>
            </section>
          )}

          {page === "posts" && (
            <PostsPanel
              data={data}
              onAction={runAction}
            />
          )}

          {page === "ng-rules" && (
            <NgRulesPanel data={data} onAction={runAction} />
          )}

          {page === "announcements" && (
            <AnnouncementsPanel data={data} onAction={runAction} />
          )}

          {page === "analytics" && (
            <section className="admin-panel">
              <div className="admin-panel-heading">
                <h2>分析データ</h2>
                <button
                  type="button"
                  className="admin-button admin-button-secondary"
                  onClick={exportStampCsv}
                >
                  スタンプ記録CSV
                </button>
              </div>

              <label className="admin-field admin-analytics-select">
                <span>表示するデータ</span>
                <select
                  value={analyticsEndpoint}
                  onChange={(event) =>
                    setAnalyticsEndpoint(event.target.value)
                  }
                >
                  {analyticsEndpoints.map((item) => (
                    <option value={item.endpoint} key={item.endpoint}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>

              <JsonTable rows={asArray(data)} />
            </section>
          )}

          {page === "logs" && (
            <section className="admin-panel">
              <h2>操作ログ</h2>
              <JsonTable rows={asArray(data)} />
            </section>
          )}

          {page === "moderation-logs" && (
            <section className="admin-panel">
              <h2>審査ログ</h2>
              <JsonTable rows={asArray(data)} />
            </section>
          )}

          {page === "publish" && (
            <PublishPanel data={data} onAction={runAction} />
          )}
        </main>
      </div>
    </div>
  );
}

function PostsPanel({
  data,
  onAction,
}: {
  data: unknown;
  onAction: (
    endpoint: string,
    method: string,
    body?: ApiRecord,
  ) => Promise<void>;
}) {
  const [filter, setFilter] = useState("all");

  const rows = asArray(data).filter((row) => {
    if (filter === "all") return true;
    return String(row.status ?? "") === filter;
  });

  return (
    <section className="admin-panel">
      <div className="admin-panel-heading">
        <h2>投稿一覧</h2>
        <label className="admin-inline-field">
          <span>状態</span>
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="all">すべて</option>
            <option value="published">公開済み</option>
            <option value="pending">確認中</option>
            <option value="review">要確認</option>
            <option value="rejected">拒否</option>
          </select>
        </label>
      </div>

      {rows.length === 0 ? (
        <div className="admin-empty">投稿がありません</div>
      ) : (
        <div className="admin-record-list">
          {rows.map((row, index) => {
            const id = getIdentifier(row);
            const content = String(row.content ?? row.body ?? "");
            const status = String(row.status ?? "unknown");

            return (
              <article
                className="admin-record-card"
                key={id || index}
              >
                <div className="admin-record-meta">
                  <span>ID: {id || "—"}</span>
                  <span className="admin-status">{status}</span>
                  <span>{displayValue(row.created_at)}</span>
                </div>

                <p className="admin-record-content">
                  {content || "本文なし"}
                </p>

                <div className="admin-record-actions">
                  <label className="admin-inline-field">
                    <span>状態変更</span>
                    <select
                      defaultValue={status}
                      onChange={(event) => {
                        const nextStatus = event.target.value;
                        if (!id) return;
                        void onAction(
                          `/api/admin/posts/${encodeURIComponent(id)}/status`,
                          "PATCH",
                          { status: nextStatus },
                        );
                      }}
                    >
                      <option value="published">公開済み</option>
                      <option value="pending">確認中</option>
                      <option value="review">要確認</option>
                      <option value="rejected">拒否</option>
                    </select>
                  </label>

                  <button
                    type="button"
                    className="admin-button admin-button-danger"
                    onClick={() => {
                      if (!id) return;
                      if (!window.confirm(`投稿 ${id} を削除するか？`)) {
                        return;
                      }
                      void onAction(
                        `/api/admin/posts/${encodeURIComponent(id)}`,
                        "DELETE",
                      );
                    }}
                  >
                    削除
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

function NgRulesPanel({
  data,
  onAction,
}: {
  data: unknown;
  onAction: (
    endpoint: string,
    method: string,
    body?: ApiRecord,
  ) => Promise<void>;
}) {
  const [pattern, setPattern] = useState("");
  const [type, setType] = useState("text");
  const [riskScore, setRiskScore] = useState("10");
  const [description, setDescription] = useState("");

  const addRule = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    await onAction("/api/admin/ng-rules", "POST", {
      pattern,
      type,
      risk_score: Number(riskScore),
      description,
    });

    setPattern("");
    setDescription("");
  };

  return (
    <>
      <section className="admin-panel">
        <h2>ルールを追加</h2>
        <form className="admin-form-grid" onSubmit={addRule}>
          <label className="admin-field">
            <span>判定パターン</span>
            <input
              value={pattern}
              onChange={(event) => setPattern(event.target.value)}
              required
            />
          </label>

          <label className="admin-field">
            <span>種類</span>
            <select
              value={type}
              onChange={(event) => setType(event.target.value)}
            >
              <option value="text">テキスト</option>
              <option value="regex">正規表現</option>
            </select>
          </label>

          <label className="admin-field">
            <span>危険度</span>
            <input
              type="number"
              min="0"
              value={riskScore}
              onChange={(event) => setRiskScore(event.target.value)}
              required
            />
          </label>

          <label className="admin-field">
            <span>説明</span>
            <input
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </label>

          <div className="admin-form-actions">
            <button className="admin-button admin-button-primary" type="submit">
              ルール追加
            </button>
          </div>
        </form>
      </section>

      <section className="admin-panel">
        <h2>登録済みルール</h2>
        <div className="admin-record-list">
          {asArray(data).map((rule, index) => {
            const id = getIdentifier(rule);
            const enabled = Boolean(rule.enabled ?? rule.is_active);

            return (
              <article
                className="admin-record-card"
                key={id || index}
              >
                <div className="admin-record-meta">
                  <span>ID: {id || "—"}</span>
                  <span>{displayValue(rule.type)}</span>
                  <span>危険度: {displayValue(rule.risk_score)}</span>
                  <span>{enabled ? "有効" : "無効"}</span>
                </div>

                <h3>{displayValue(rule.pattern)}</h3>
                <p>{displayValue(rule.description)}</p>

                {id && (
                  <div className="admin-record-actions">
                    <button
                      type="button"
                      className="admin-button admin-button-secondary"
                      onClick={() =>
                        void onAction(
                          `/api/admin/ng-rules/${encodeURIComponent(id)}/toggle`,
                          "POST",
                        )
                      }
                    >
                      有効・無効を切り替え
                    </button>

                    <button
                      type="button"
                      className="admin-button admin-button-danger"
                      onClick={() => {
                        if (!window.confirm(`ルール ${id} を削除するか？`)) {
                          return;
                        }

                        void onAction(
                          `/api/admin/ng-rules/${encodeURIComponent(id)}`,
                          "DELETE",
                        );
                      }}
                    >
                      削除
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}

function AnnouncementsPanel({
  data,
  onAction,
}: {
  data: unknown;
  onAction: (
    endpoint: string,
    method: string,
    body?: ApiRecord,
  ) => Promise<void>;
}) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [severity, setSeverity] = useState("normal");

  const createAnnouncement = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    await onAction("/api/admin/announcements", "POST", {
      title,
      body,
      severity,
    });

    setTitle("");
    setBody("");
    setSeverity("normal");
  };

  return (
    <>
      <section className="admin-panel">
        <h2>お知らせを作成</h2>
        <form className="admin-form-grid" onSubmit={createAnnouncement}>
          <label className="admin-field">
            <span>タイトル</span>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
            />
          </label>

          <label className="admin-field">
            <span>重要度</span>
            <select
              value={severity}
              onChange={(event) => setSeverity(event.target.value)}
            >
              <option value="normal">通常</option>
              <option value="important">重要</option>
              <option value="urgent">緊急</option>
            </select>
          </label>

          <label className="admin-field admin-field-full">
            <span>本文</span>
            <textarea
              value={body}
              onChange={(event) => setBody(event.target.value)}
              rows={5}
              required
            />
          </label>

          <div className="admin-form-actions">
            <button className="admin-button admin-button-primary" type="submit">
              お知らせを作成
            </button>
          </div>
        </form>
      </section>

      <section className="admin-panel">
        <h2>お知らせ一覧</h2>
        <div className="admin-record-list">
          {asArray(data).map((announcement, index) => {
            const id = getIdentifier(announcement);

            return (
              <article
                className="admin-record-card"
                key={id || index}
              >
                <div className="admin-record-meta">
                  <span>ID: {id || "—"}</span>
                  <span>{displayValue(announcement.severity)}</span>
                  <span>{displayValue(announcement.created_at)}</span>
                </div>

                <h3>{displayValue(announcement.title)}</h3>
                <p className="admin-record-content">
                  {displayValue(announcement.body ?? announcement.content)}
                </p>

                {id && (
                  <div className="admin-record-actions">
                    <button
                      type="button"
                      className="admin-button admin-button-danger"
                      onClick={() => {
                        if (!window.confirm(`お知らせ ${id} を削除するか？`)) {
                          return;
                        }

                        void onAction(
                          `/api/admin/announcements/${encodeURIComponent(id)}`,
                          "DELETE",
                        );
                      }}
                    >
                      削除
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}

function PublishPanel({
  data,
  onAction,
}: {
  data: unknown;
  onAction: (
    endpoint: string,
    method: string,
    body?: ApiRecord,
  ) => Promise<void>;
}) {
  const rows = asArray(data);

  return (
    <section className="admin-panel">
      <h2>ページ公開状態</h2>
      <p className="admin-help">
        公開状態の変更APIは STATIC_MODE=express の場合のみ利用できる。
      </p>

      {rows.length === 0 ? (
        <div className="admin-empty">
          公開状態データがありません。APIのレスポンス形式を確認すること。
        </div>
      ) : (
        <div className="admin-record-list">
          {rows.map((row, index) => {
            const id = getIdentifier(row);
            const isPublished = Boolean(
              row.published ?? row.is_published ?? row.enabled,
            );

            return (
              <article
                className="admin-record-card admin-publish-row"
                key={id || index}
              >
                <div>
                  <h3>{displayValue(row.title ?? row.page ?? row.name ?? id)}</h3>
                  <p>{isPublished ? "公開中" : "非公開"}</p>
                </div>

                <button
                  type="button"
                  className={`admin-button ${
                    isPublished
                      ? "admin-button-danger"
                      : "admin-button-primary"
                  }`}
                  onClick={() =>
                    void onAction("/api/admin/publish", "POST", {
                      id: row.id,
                      page: row.page ?? row.name,
                      published: !isPublished,
                    })
                  }
                >
                  {isPublished ? "非公開にする" : "公開する"}
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
