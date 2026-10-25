import { useCallback, useEffect, useState, type FormEvent } from "react";
import "./admin.css";

type PageId =
  | "dashboard"
  | "visitors"
  | "stamps"
  | "lottery"
  | "posts"
  | "ng-rules"
  | "announcements"
  | "logs"
  | "moderation-logs"
  | "publish";
type RecordValue = Record<string, unknown>;

const navItems: { id: PageId; label: string; title: string; description: string }[] = [
  ["dashboard", "ダッシュボード", "ダッシュボード", "高専祭サイトの運用状況"],
  ["visitors", "訪問者", "訪問者", "訪問者とスタンプ操作の履歴"],
  ["stamps", "スタンプラリー", "スタンプラリー", "スタンプ操作の記録と集計"],
  ["lottery", "抽選・イベント", "抽選・イベント", "抽選エントリーとイベント参加"],
  ["posts", "投稿管理", "投稿管理", "掲示板の投稿を確認・管理する"],
  ["ng-rules", "NG判定ルール", "NG判定ルール管理", "投稿の自動判定に使用するルール"],
  ["announcements", "お知らせ管理", "お知らせ管理", "来場者向けのお知らせを作成・管理する"],
  ["logs", "操作ログ", "操作ログ", "管理操作の履歴"],
  ["moderation-logs", "審査ログ", "審査ログ", "投稿審査の履歴"],
  ["publish", "公開管理", "公開管理", "ページの公開状態を管理する"],
].map(([id, label, title, description]) => ({ id: id as PageId, label, title, description }));

const endpoints: Partial<Record<PageId, string>> = {
  dashboard: "/api/admin/summary",
  visitors: "/api/admin/visitors",
  stamps: "/api/admin/stamp-events",
  lottery: "/api/admin/lottery",
  posts: "/api/admin/posts",
  "ng-rules": "/api/admin/ng-rules",
  announcements: "/api/admin/announcements",
  logs: "/api/admin/logs",
  "moderation-logs": "/api/admin/moderation-logs",
  publish: "/api/admin/publish",
};
const dateKeys = /(?:^|_)(?:at|date|time)$/i;
const dateInput = (value: unknown) => {
  if (!value) return "";
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat("ja-JP", {
    timeZone: "Asia/Tokyo", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit",
  }).format(date);
};
function valueOf(value: unknown, key?: string): string {
  if (value === null || value === undefined || value === "") return "—";
  if (key && dateKeys.test(key)) return dateInput(value);
  if (typeof value === "boolean") return value ? "はい" : "いいえ";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}
function jsonText(value: unknown): string {
  return JSON.stringify(value, null, 2) ?? "";
}
function record(value: unknown): RecordValue {
  return value && typeof value === "object" && !Array.isArray(value) ? value as RecordValue : {};
}
function items(value: unknown): RecordValue[] {
  if (Array.isArray(value)) return value.map(record);
  const data = record(value);
  for (const key of ["items", "rows", "results", "records", "posts", "visitors", "entries", "rules", "announcements", "logs"]) {
    if (Array.isArray(data[key])) return (data[key] as unknown[]).map(record);
  }
  return [];
}
function idOf(row: RecordValue) { return String(row.id ?? row.key ?? row.visitor_key ?? ""); }
function labelOf(key: string) {
  return ({ id: "ID", title: "タイトル", content: "本文", body: "本文", status: "状態",
    created_at: "作成日時", updated_at: "更新日時", published_at: "掲示開始", expires_at: "掲示終了",
    visitor_key: "訪問者キー", stamp_id: "地点ID", action: "操作", result: "結果",
    risk_score: "リスク点数", description: "説明", enabled: "有効", is_regex: "正規表現",
    importance: "重要度", total: "合計", count: "件数" } as Record<string, string>)[key] ?? key;
}

async function api<T = unknown>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init, credentials: "same-origin",
    headers: { ...(init?.body ? { "Content-Type": "application/json" } : {}), ...init?.headers },
  });
  const text = await response.text();
  let payload: unknown;
  try { payload = text ? JSON.parse(text) : null; } catch { payload = text; }
  if (!response.ok) {
    const body = record(payload);
    throw new Error(String(body.error ?? body.message ?? payload ?? `APIエラー: ${response.status}`));
  }
  const body = record(payload);
  if (body.ok === false) throw new Error(String(body.error ?? "APIエラー"));
  return payload as T;
}
function query(params: Record<string, string | undefined>) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => { if (value) search.set(key, value); });
  const text = search.toString();
  return text ? `?${text}` : "";
}
function Table({ data, onSelect }: { data: unknown; onSelect?: (row: RecordValue) => void }) {
  const rows = items(data);
  if (!rows.length) return <div className="admin-empty">データがありません</div>;
  const keys = Array.from(new Set(rows.flatMap((row) => Object.keys(row)))).filter((key) => !/password|cookie/i.test(key));
  return <div className="admin-table-wrap"><table className="admin-table"><thead><tr>
    {keys.map((key) => <th key={key}>{labelOf(key)}</th>)}{onSelect && <th>詳細</th>}
  </tr></thead><tbody>{rows.map((row, index) => <tr key={idOf(row) || index}>
    {keys.map((key) => <td key={key} data-label={labelOf(key)}>{valueOf(row[key], key)}</td>)}
    {onSelect && <td><button type="button" className="admin-button admin-button-secondary" onClick={() => onSelect(row)}>表示</button></td>}
  </tr>)}</tbody></table></div>;
}
function Cards({ data }: { data: unknown }) {
  const row = record(data);
  const values = Object.entries(row).filter(([, value]) => typeof value === "number" || typeof value === "string");
  const nested = Object.entries(row).filter(([, value]) => value && typeof value === "object" && !Array.isArray(value));
  return <><div className="admin-stat-grid">{values.map(([key, value]) => <article className="admin-stat-card" key={key}>
    <div className="admin-stat-number">{valueOf(value)}</div><div className="admin-stat-label">{labelOf(key)}</div>
  </article>)}</div>{nested.map(([key, value]) => <section className="admin-panel" key={key}><h3>{labelOf(key)}</h3><Table data={value} /></section>)}</>;
}
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="admin-field"><span>{label}</span>{children}</label>;
}
function Pagination({ next, onNext }: { next: unknown; onNext: () => void }) {
  return next ? <div className="admin-form-actions"><button type="button" className="admin-button" onClick={onNext}>次のページ</button></div> : null;
}

export default function Admin() {
  const [page, setPage] = useState<PageId>("dashboard");
  const [data, setData] = useState<unknown>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [params, setParams] = useState<Record<string, string>>({});
  const current = navItems.find((item) => item.id === page) ?? navItems[0];
  const load = useCallback(async (nextParams = params) => {
    const endpoint = endpoints[page];
    if (!endpoint) return;
    setLoading(true); setError("");
    try { setData(await api(`${endpoint}${query(nextParams)}`)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "取得に失敗しました"); }
    finally { setLoading(false); }
  }, [page, params]);
  // 初回表示と検索条件変更時に API を再取得する。
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); }, [load]);
  const action = async (url: string, method: string, body?: RecordValue) => {
    setError(""); setNotice("");
    try { await api(url, { method, ...(body ? { body: JSON.stringify(body) } : {}) }); setNotice("操作が完了しました"); await load(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "操作に失敗しました"); }
  };
  const select = (next: PageId) => { setPage(next); setParams({}); setData(null); setError(""); setNotice(""); };
  return <div className="admin-app"><aside className="admin-sidebar"><div className="admin-sidebar-brand"><span className="admin-brand-mark">K</span><div><strong>高専祭</strong><span>ADMINISTRATION</span></div></div>
    <nav className="admin-nav" aria-label="管理メニュー">{navItems.map((item) => <button type="button" key={item.id} className={`admin-nav-item${page === item.id ? " is-active" : ""}`} onClick={() => select(item.id)}>{item.label}</button>)}
      <button type="button" className="admin-nav-item admin-nav-back" onClick={() => window.location.assign("/")}>サイトトップへ戻る</button></nav></aside>
    <div className="admin-main-column"><header className="admin-topbar"><div className="admin-topbar-title">管理コンソール</div><div className="admin-auth-note">Basic認証で保護された管理画面</div></header>
      <main className="admin-content"><div className="admin-page-header"><div><h1>{current.title}</h1><p>{current.description}</p></div></div>
        {error && <div className="admin-alert is-error" role="alert">{error}</div>}{notice && <div className="admin-alert is-success" role="status">{notice}</div>}
        <div className="admin-toolbar"><span className="admin-data-status">{loading ? "読み込み中…" : "最新データ"}</span><button type="button" className="admin-button" disabled={loading} onClick={() => void load()}>更新</button></div>
        {page === "dashboard" && <section className="admin-panel"><h2>運用サマリー</h2><Cards data={data} /></section>}
        {page === "visitors" && <Visitors data={data} onFilter={(p) => { setParams(p); void load(p); }} onSelect={(key) => void openTimeline(key, setData, setError)} />}
        {page === "stamps" && <Stamps data={data} params={params} onFilter={(p) => { setParams(p); void load(p); }} onNext={(id) => { const p = { ...params, before_id: id }; setParams(p); void load(p); }} />}
        {page === "lottery" && <section className="admin-panel"><h2>抽選エントリー</h2><Table data={data} /><h2>イベント参加</h2><EventParticipants /></section>}
        {page === "posts" && <Posts data={data} onAction={action} onFilter={(p) => { setParams(p); void load(p); }} />}
        {page === "ng-rules" && <Rules data={data} onAction={action} />}
        {page === "announcements" && <Announcements data={data} onAction={action} />}
        {page === "logs" && <Logs endpoint="/api/admin/logs" data={data} params={params} onFilter={(p) => { setParams(p); void load(p); }} />}
        {page === "moderation-logs" && <Logs endpoint="/api/admin/moderation-logs" data={data} params={params} onFilter={(p) => { setParams(p); void load(p); }} />}
        {page === "publish" && <Publish data={data} onAction={action} />}
      </main></div></div>;
}
async function openTimeline(key: string, setData: (v: unknown) => void, setError: (v: string) => void) {
  try { setData(await api(`/api/admin/visitors/${encodeURIComponent(key)}/timeline`)); }
  catch (cause) { setError(cause instanceof Error ? cause.message : "取得に失敗しました"); }
}
function Visitors({ data, onFilter, onSelect }: { data: unknown; onFilter: (p: Record<string, string>) => void; onSelect: (key: string) => void }) {
  const [limit, setLimit] = useState("100");
  return <section className="admin-panel"><h2>訪問者一覧</h2><form className="admin-form-grid" onSubmit={(e) => { e.preventDefault(); onFilter({ limit }); }}>
    <Field label="件数"><input type="number" min="1" max="500" value={limit} onChange={(e) => setLimit(e.target.value)} /></Field><button className="admin-button" type="submit">検索</button></form>
    <Table data={data} onSelect={(row) => onSelect(String(row.visitor_key ?? ""))} /></section>;
}
function Stamps({ data, params, onFilter, onNext }: { data: unknown; params: Record<string, string>; onFilter: (p: Record<string, string>) => void; onNext: (id: string) => void }) {
  const [form, setForm] = useState(params); const set = (key: string, value: string) => setForm((old) => ({ ...old, [key]: value }));
  const submit = (e: FormEvent) => { e.preventDefault(); onFilter(form); };
  const body = record(data);
  return <><section className="admin-panel"><h2>スタンプ操作</h2><form className="admin-form-grid" onSubmit={submit}>
    <Field label="開始日時 (JST)"><input type="datetime-local" onChange={(e) => set("from", e.target.value)} /></Field><Field label="終了日時 (JST)"><input type="datetime-local" onChange={(e) => set("to", e.target.value)} /></Field>
    <Field label="地点ID"><input onChange={(e) => set("stamp_id", e.target.value)} /></Field><Field label="訪問者キー"><input onChange={(e) => set("visitor_key", e.target.value)} /></Field>
    <Field label="操作"><select onChange={(e) => set("action", e.target.value)}><option value="">すべて</option><option>scan</option><option>acquire</option><option>open_link</option><option>survey</option></select></Field>
    <Field label="結果"><select onChange={(e) => set("result", e.target.value)}><option value="">すべて</option><option>success</option><option>duplicate</option><option>unknown_location</option></select></Field>
    <button className="admin-button" type="submit">絞り込む</button></form><Table data={data} /><Pagination next={body.next_before_id} onNext={() => onNext(String(body.next_before_id))} /></section>
    <section className="admin-panel"><h2>集計・CSV</h2><a className="admin-button admin-button-secondary" href="/api/admin/stamp-summary">地点別集計を表示</a>{" "}<a className="admin-button admin-button-secondary" href="/api/admin/stamp-events.csv">CSVを出力</a></section></>;
}
function EventParticipants() { const [data, setData] = useState<unknown>(null); useEffect(() => { void api("/api/admin/event-participants?limit=100").then(setData).catch(() => setData(null)); }, []); return <Table data={data} />; }
function Posts({ data, onAction, onFilter }: { data: unknown; onAction: (u: string, m: string, b?: RecordValue) => Promise<void>; onFilter: (p: Record<string, string>) => void }) {
  const [status, setStatus] = useState(""); const [search, setSearch] = useState(""); const [reason, setReason] = useState<Record<string, string>>({});
  return <section className="admin-panel"><h2>投稿一覧</h2><form className="admin-form-grid" onSubmit={(e) => { e.preventDefault(); onFilter({ status, search, limit: "100" }); }}>
    <Field label="状態"><select value={status} onChange={(e) => setStatus(e.target.value)}><option value="">すべて</option><option>pending</option><option>published</option><option>review</option><option>rejected</option><option>hidden</option></select></Field><Field label="本文検索"><input value={search} onChange={(e) => setSearch(e.target.value)} /></Field><button type="submit" className="admin-button">検索</button></form>
    {items(data).map((row, index) => { const id = idOf(row); const current = String(row.status ?? "review"); return <article className="admin-record-card" key={id || index}><div className="admin-record-meta"><span>ID: {id}</span><span>{current}</span><span>{valueOf(row.created_at, "created_at")}</span></div><p className="admin-record-content">{valueOf(row.content ?? row.body)}</p>
      <div className="admin-record-actions"><Field label="状態"><select defaultValue={current} onChange={(e) => { if (id) void onAction(`/api/admin/posts/${encodeURIComponent(id)}/status`, "PATCH", { status: e.target.value, reason: reason[id] ?? "" }); }}><option>published</option><option>review</option><option>rejected</option><option>hidden</option></select></Field><Field label="理由 (任意)"><input maxLength={200} value={reason[id] ?? ""} onChange={(e) => setReason((old) => ({ ...old, [id]: e.target.value }))} /></Field><button type="button" className="admin-button admin-button-danger" onClick={() => { if (id && window.confirm(`投稿 ${id} を削除しますか？`)) void onAction(`/api/admin/posts/${encodeURIComponent(id)}`, "DELETE"); }}>削除</button></div></article>; })}
    <p className="admin-help">本文は JSX によりエスケープして表示しています。</p></section>;
}
function Rules({ data, onAction }: { data: unknown; onAction: (u: string, m: string, b?: RecordValue) => Promise<void> }) {
  const [pattern, setPattern] = useState(""); const [regex, setRegex] = useState(false); const [risk, setRisk] = useState("10"); const [description, setDescription] = useState(""); const [test, setTest] = useState(""); const [testResult, setTestResult] = useState<unknown>(null);
  const add = (e: FormEvent) => { e.preventDefault(); void onAction("/api/admin/ng-rules", "POST", { pattern, is_regex: regex, risk_score: Number(risk), description, enabled: true }); };
  return <><section className="admin-panel"><h2>ルールを追加</h2><form className="admin-form-grid" onSubmit={add}><Field label="パターン"><input required maxLength={500} value={pattern} onChange={(e) => setPattern(e.target.value)} /></Field><Field label="正規表現"><input type="checkbox" checked={regex} onChange={(e) => setRegex(e.target.checked)} /></Field><Field label="リスク点数"><input type="number" min="0" max="100" required value={risk} onChange={(e) => setRisk(e.target.value)} /></Field><Field label="説明"><input maxLength={200} value={description} onChange={(e) => setDescription(e.target.value)} /></Field><button className="admin-button admin-button-primary" type="submit">追加</button></form></section>
    <section className="admin-panel"><h2>ルールテスト</h2><form className="admin-form-grid" onSubmit={async (e) => { e.preventDefault(); try { setTestResult(await api("/api/admin/ng-rules/test", { method: "POST", body: JSON.stringify({ content: test }) })); } catch (cause) { setTestResult({ error: cause instanceof Error ? cause.message : "判定に失敗しました" }); } }}><Field label="文章"><textarea maxLength={500} required value={test} onChange={(e) => setTest(e.target.value)} /></Field><button className="admin-button" type="submit">判定</button></form>{testResult !== null && <pre>{jsonText(testResult)}</pre>}</section>
    <section className="admin-panel"><h2>登録済みルール</h2>{items(data).map((row, index) => { const id = idOf(row); return <article className="admin-record-card" key={id || index}><h3>{valueOf(row.pattern)}</h3><p>リスク: {valueOf(row.risk_score)} / {row.enabled ? "有効" : "無効"}</p><p>{valueOf(row.description)}</p>{id && <div className="admin-record-actions"><button type="button" className="admin-button" onClick={() => void onAction(`/api/admin/ng-rules/${id}/toggle`, "POST")}>切り替え</button><button type="button" className="admin-button admin-button-danger" onClick={() => { if (window.confirm("削除しますか？")) void onAction(`/api/admin/ng-rules/${id}`, "DELETE"); }}>削除</button></div>}</article>; })}</section></>;
}
function Announcements({ data, onAction }: { data: unknown; onAction: (u: string, m: string, b?: RecordValue) => Promise<void> }) {
  const [form, setForm] = useState({ title: "", content: "", importance: "normal", always_publish: false, published_at: "", expires_at: "" }); const set = (key: string, value: string | boolean) => setForm((old) => ({ ...old, [key]: value }));
  const submit = (e: FormEvent) => { e.preventDefault(); void onAction("/api/admin/announcements", "POST", form); };
  return <><section className="admin-panel"><h2>お知らせを作成</h2><form className="admin-form-grid" onSubmit={submit}><Field label="タイトル"><input required maxLength={200} value={form.title} onChange={(e) => set("title", e.target.value)} /></Field><Field label="重要度"><select value={form.importance} onChange={(e) => set("importance", e.target.value)}><option>normal</option><option>important</option><option>urgent</option></select></Field><Field label="本文"><textarea required maxLength={5000} value={form.content} onChange={(e) => set("content", e.target.value)} /></Field><Field label="常に掲示"><input type="checkbox" checked={form.always_publish} onChange={(e) => set("always_publish", e.target.checked)} /></Field>{!form.always_publish && <><Field label="掲示開始 (JST)"><input required type="datetime-local" value={form.published_at} onChange={(e) => set("published_at", e.target.value)} /></Field><Field label="掲示終了 (JST)"><input required type="datetime-local" value={form.expires_at} onChange={(e) => set("expires_at", e.target.value)} /></Field></>}<button className="admin-button admin-button-primary" type="submit">作成</button></form></section><section className="admin-panel"><h2>お知らせ一覧</h2>{items(data).map((row, index) => { const id = idOf(row); return <article className="admin-record-card" key={id || index}><h3>{valueOf(row.title)}</h3><p>{valueOf(row.content ?? row.body)}</p><p>{valueOf(row.importance)} / {valueOf(row.published_at, "published_at")} - {valueOf(row.expires_at, "expires_at")}</p>{id && <button type="button" className="admin-button admin-button-danger" onClick={() => { if (window.confirm("削除しますか？")) void onAction(`/api/admin/announcements/${id}`, "DELETE"); }}>削除</button>}</article>; })}</section></>;
}
function Logs({ endpoint, data, params, onFilter }: { endpoint: string; data: unknown; params: Record<string, string>; onFilter: (p: Record<string, string>) => void }) {
  const [type, setType] = useState(params.type ?? ""); const [post, setPost] = useState(params.post_id ?? ""); const [from, setFrom] = useState(""); const [to, setTo] = useState("");
  return <section className="admin-panel"><h2>{endpoint.includes("moderation") ? "審査ログ" : "操作ログ"}</h2><form className="admin-form-grid" onSubmit={(e) => { e.preventDefault(); onFilter({ type, post_id: post, from, to, limit: "200" }); }}><Field label="種類"><input value={type} onChange={(e) => setType(e.target.value)} /></Field><Field label="投稿ID"><input value={post} onChange={(e) => setPost(e.target.value)} /></Field><Field label="開始 (JST)"><input type="datetime-local" onChange={(e) => setFrom(e.target.value)} /></Field><Field label="終了 (JST)"><input type="datetime-local" onChange={(e) => setTo(e.target.value)} /></Field><button className="admin-button" type="submit">絞り込む</button></form><Table data={data} /></section>;
}
function Publish({ data, onAction }: { data: unknown; onAction: (u: string, m: string, b?: RecordValue) => Promise<void> }) {
  const body = record(data); const rows = items(data);
  return <section className="admin-panel"><h2>ページ公開状態</h2><p>STATIC_MODE=express の場合のみ利用できます。</p><p>サイト全体: {valueOf(body.siteWidePublished ?? body.site_wide_published)}</p><button type="button" className="admin-button" onClick={() => void onAction("/api/admin/publish", "POST", { siteWidePublished: !(body.siteWidePublished ?? body.site_wide_published) })}>サイト全体を切り替え</button>{rows.map((row, index) => { const page = String(row.page ?? row.name ?? row.id ?? ""); const published = Boolean(row.published ?? row.is_published); return <article className="admin-record-card" key={page || index}><h3>{page}</h3><p>{published ? "公開中" : "非公開"}</p><button type="button" className="admin-button" onClick={() => void onAction("/api/admin/publish", "POST", { page, published: !published })}>{published ? "非公開にする" : "公開する"}</button></article>; })}</section>;
}
