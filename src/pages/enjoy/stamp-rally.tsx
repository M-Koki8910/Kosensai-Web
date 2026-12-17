import "../css/stamp-rally.css";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";

import Header from "../../components/header";
import Footer from "../../components/footer";

/* =========================================================
 * 1. 型定義
 * ======================================================= */

type SurveyAnswers = {
    age: string;
    discovery: string;
    area: string;
};

type StampCategory =
    | "company"
    | "contest"
    | "department"
    | "exhibition"
    | "other";

type StampLocation = {
    id: string;
    category: StampCategory;
    name: string;
    note: string;
    image?: string;
    href?: string;
    linkText?: string;
};

type StampView = StampLocation & {
    acquired: boolean;
};

type ScannerStatus = "idle" | "scanning" | "loading" | "success" | "error";

type SurveyOption = readonly [string, string];

type SurveyFieldProps = {
    label: string;
    value: string;
    options: readonly SurveyOption[];
    onChange: (value: string) => void;
};

type StampCardProps = {
    stamp: StampView;
};

type StampSheetProps = {
    stamps: StampView[];
    rewardThreshold: number | null;
};

type ScanModalProps = {
    open: boolean;
    status: ScannerStatus;
    message: string;
    onClose: () => void;
    onRetry: () => void;
    readerId: string;
};

type ErrorMessageProps = {
    message: string;
};

type StampAboutStep = {
    number: string;
    title: string;
    description: string;
};

/* =========================================================
 * 2. 定数・設定
 * ======================================================= */

const API = {
    stampScan: "/api/stamp/scan",
    stampSurvey: "/api/stamp-survey",
} as const;

const STAMP_CODE_PATTERN = /^kosen-stamp:([a-z0-9][a-z0-9-]{0,63})$/;


/**
 * 粗品の対象条件。
 * null の場合は条件未設定として扱う。
 */
const REWARD_THRESHOLD: number | null = null;

const READER_ID = "stamp-rally-qr-reader";

const STORAGE_KEY = "kosensai-stamp-acquired-ids";

const INITIAL_SCANNER_MESSAGE =
    "カメラを起動すると、読み取ったQRコードの場所を記録できる。";

const SURVEY_OPTIONS = {
    age: [
        ["", "回答しない"],
        ["under-13", "小学生以下"],
        ["13-15", "中学生"],
        ["16-18", "高校生"],
        ["student", "高専生・大学生"],
        ["20s", "20代"],
        ["30s", "30代"],
        ["40s", "40代"],
        ["50-plus", "50代以上"],
    ],
    discovery: [
        ["", "回答しない"],
        ["friend", "友人・知人から"],
        ["school", "学校・学校関係者から"],
        ["poster", "ポスター・チラシ"],
        ["sns", "SNS"],
        ["website", "公式Webサイト"],
        ["previous", "以前来たことがある"],
        ["other", "その他"],
    ],
    area: [
        ["", "回答しない"],
        ["matsue", "松江市"],
        ["izumo", "出雲市"],
        ["hamada", "浜田市"],
        ["oda", "大田市"],
        ["masuda", "安来市"],
        ["other-shimane", "その他の島根県内"],
        ["outside-shimane", "島根県外"],
    ],
} as const;

const ABOUT_STEPS: StampAboutStep[] = [
    {
        number: "01",
        title: "スタンプラリーを開始",
        description: "下のボタンからスタンプラリーを始める。",
    },
    {
        number: "02",
        title: "会場を巡る",
        description: "各スポットを探して、気になるブースを楽しもう。",
    },
    {
        number: "03",
        title: "QRコードを読み取る",
        description: "スポットのQRコードを読み取るとスタンプを獲得できる。",
    },
    {
        number: "04",
        title: "特典をゲット",
        description:
            "一定数のスタンプを獲得すると特典の対象になる。学生は抽選会での当選確率がアップ。",
    },
];

/* =========================================================
 * 3. 共通処理
 * ======================================================= */

function isRecord(value: unknown): value is Record<string, unknown> {
    return (
        typeof value === "object" &&
        value !== null &&
        !Array.isArray(value)
    );
}

function isStampCategory(value: unknown): value is StampCategory {
    return (
        value === "company" ||
        value === "contest" ||
        value === "department" ||
        value === "exhibition" ||
        value === "other"
    );
}

/**
 * サーバーAPIへのJSON送信（アンケート・QR読み取り）に使う。
 */
async function requestJson<T>(
    path: string,
    init: RequestInit = {},
): Promise<T> {
    const response = await fetch(path, {
        credentials: "same-origin",
        ...init,
        headers: {
            ...(init.body ? { "Content-Type": "application/json" } : {}),
            ...init.headers,
        },
    });

    if (!response.ok) {
        let message = `通信に失敗した（HTTP ${response.status}）`;

        try {
            const body = await response.json();

            if (typeof body?.message === "string") {
                message = body.message;
            } else if (typeof body?.error === "string") {
                message = body.error;
            }
        } catch {
            // JSON以外のエラーレスポンスはHTTPステータスで扱う。
        }

        throw new Error(message);
    }

    if (response.status === 204) {
        return undefined as T;
    }

    const text = await response.text();

    return (text ? JSON.parse(text) : undefined) as T;
}

/* =========================================================
 * 4. スポットデータ・ローカル保存
 * ======================================================= */

/**
 * locations.json の全データを読み込む。
 * exhibition などの値による絞り込みは行わない。
 */
function parseStampLocations(value: unknown): StampLocation[] {
    if (!Array.isArray(value)) {
        throw new Error("locations.json の形式が正しくない。");
    }

    const locations: StampLocation[] = [];
    const ids = new Set<string>();

    for (const item of value) {
        if (!isRecord(item)) {
            throw new Error("locations.json に不正なデータが含まれている。");
        }

        const { id, name } = item;

        if (typeof id !== "string" || typeof name !== "string") {
            throw new Error("locations.json に必須項目が不足している。");
        }

        if (ids.has(id)) {
            throw new Error(`locations.json で ID が重複している：${id}`);
        }

        const category = isStampCategory(item.category)
            ? item.category
            : "company";

        const note =
            typeof item.note === "string"
                ? item.note
                : typeof item.description === "string"
                    ? item.description
                    : "";

        const location: StampLocation = {
            id,
            category,
            name,
            note,
        };

        for (const key of ["image", "href", "linkText"] as const) {
            if (typeof item[key] === "string") {
                location[key] = item[key];
            }
        }

        locations.push(location);
        ids.add(id);
    }

    return locations;
}

/**
 * localStorage から取得済みスポットIDを読み込む。
 */
function loadAcquiredIdsFromLocal(): Set<string> {
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return new Set();

        const parsed: unknown = JSON.parse(raw);
        if (!Array.isArray(parsed)) return new Set();

        return new Set(
            parsed.filter((id): id is string => typeof id === "string"),
        );
    } catch {
        return new Set();
    }
}

/**
 * 取得済みスポットIDを localStorage に保存する。
 */
function saveAcquiredIdsToLocal(ids: Set<string>) {
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids]));
    } catch {
        // 保存に失敗しても画面表示は継続する。
    }
}

function createStampViews(
    locations: StampLocation[],
    acquiredIds: Set<string>,
): StampView[] {
    return locations.map((location) => ({
        ...location,
        acquired: acquiredIds.has(location.id),
    }));
}


/**
 * QRの値が kosen-stamp:<stamp_id> の形式なら stamp_id を返す。
 * 形式に合わない場合は null を返す。
 */
function parseStampCode(code: string): string | null {
    const match = code.trim().match(STAMP_CODE_PATTERN);
    return match ? match[1] : null;
}

/* =========================================================
 * 5. 表示コンポーネント
 * ======================================================= */

function ErrorMessage({ message }: ErrorMessageProps) {
    return (
        <p className="sr-alert" role="alert">
            {message}
        </p>
    );
}

function StampAbout() {
    return (
        <section className="sr-about">
            <h2>参加方法</h2>

            <div className="sr-howto-grid">
                {ABOUT_STEPS.map((step) => (
                    <article className="sr-howto-item" key={step.number}>
                        <span className="sr-step-number">{step.number}</span>

                        <div>
                            <h3>{step.title}</h3>
                            <p>{step.description}</p>
                        </div>
                    </article>
                ))}
            </div>

            <aside className="sr-notice">
                <h3>ご利用について</h3>

                <ul>
                    <li>
                        QRコードの読み取りには、カメラの使用を許可してください。
                    </li>
                    <li>
                        取得履歴はこのブラウザに保存されます。ブラウザのサイトデータを削除しないでください。
                    </li>
                    <li>
                        同じスポットのスタンプを複数回獲得することはできません。
                    </li>
                </ul>
            </aside>
        </section>
    );
}

function SurveyField({ label, value, options, onChange }: SurveyFieldProps) {
    return (
        <label className="sr-field">
            <span>{label}</span>

            <select
                value={value}
                onChange={(event) => onChange(event.target.value)}
            >
                {options.map(([optionValue, text]) => (
                    <option key={optionValue} value={optionValue}>
                        {text}
                    </option>
                ))}
            </select>
        </label>
    );
}

function SurveyForm({
    survey,
    onChange,
}: {
    survey: SurveyAnswers;
    onChange: (key: keyof SurveyAnswers, value: string) => void;
}) {
    return (
        <section className="sr-survey" aria-label="任意アンケート">
            <h2>
                開始前アンケート <span>任意</span>
            </h2>

            <p>20秒ほどで回答できる。未回答のまま開始することもできる。</p>

            <div className="sr-survey-grid">
                <SurveyField
                    label="年代"
                    value={survey.age}
                    options={SURVEY_OPTIONS.age}
                    onChange={(value) => onChange("age", value)}
                />

                <SurveyField
                    label="高専祭を知ったきっかけ"
                    value={survey.discovery}
                    options={SURVEY_OPTIONS.discovery}
                    onChange={(value) => onChange("discovery", value)}
                />

                <SurveyField
                    label="お住まいの地域"
                    value={survey.area}
                    options={SURVEY_OPTIONS.area}
                    onChange={(value) => onChange("area", value)}
                />
            </div>
        </section>
    );
}

function StampCard({ stamp }: StampCardProps) {
    return (
        <article
            className={`sr-stamp-card${stamp.acquired ? " is-acquired" : ""}`}
        >
            {stamp.image ? (
                <img
                    className="sr-stamp-image"
                    src={stamp.image}
                    alt=""
                    loading="lazy"
                />
            ) : (
                <div
                    className="sr-stamp-image sr-stamp-placeholder"
                    aria-hidden="true"
                >
                    KOSENSAI
                </div>
            )}

            <div className="sr-stamp-card-body">
                <div className="sr-stamp-card-status">
                    <span>{stamp.acquired ? "取得済み" : "未取得"}</span>

                    {stamp.acquired && (
                        <span className="sr-check" aria-label="取得済み">
                            ✓
                        </span>
                    )}
                </div>

                <h3>{stamp.name}</h3>
                <p>{stamp.note}</p>

                {stamp.href && (
                    <a href={stamp.href}>{stamp.linkText ?? "詳しく見る"}</a>
                )}
            </div>
        </article>
    );
}

function StampSheet({ stamps, rewardThreshold }: StampSheetProps) {
    const count = stamps.filter((stamp) => stamp.acquired).length;
    const total = stamps.length;
    const rate = total > 0 ? Math.floor((count / total) * 100) : 0;

    const rewardEligible =
        rewardThreshold !== null && count >= rewardThreshold;

    let rewardMessage = "条件未設定";

    if (rewardThreshold !== null) {
        rewardMessage = rewardEligible ? "対象" : "未達成";
    }

    return (
        <section className="sr-sheet" aria-label="スタンプラリーシート">
            <div className="sr-sheet-head">
                <div>
                    <p className="sr-eyebrow">STAMP RALLY SHEET</p>
                    <h3>達成度</h3>
                </div>

                <div className="sr-sheet-count">
                    <strong>{count}</strong>
                    <span> / {total}</span>
                    <b>{rate}%</b>
                </div>
            </div>

            <div
                className="sr-progress"
                role="progressbar"
                aria-valuenow={rate}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="スタンプ取得率"
            >
                <span style={{ width: `${rate}%` }} />
            </div>

            <div className="sr-reward-status" aria-live="polite">
                <span>粗品の受取対象</span>
                <strong>{rewardMessage}</strong>
            </div>

            <div className="sr-sheet-grid">
                {stamps.map((stamp) => (
                    <div
                        className={`sr-sheet-cell${stamp.acquired ? " is-acquired" : ""}`}
                        key={stamp.id}
                        title={stamp.name}
                    >
                        <span>{stamp.acquired ? "✓" : "○"}</span>
                        <small>{stamp.name}</small>
                    </div>
                ))}
            </div>
        </section>
    );
}

function ScanModal({
    open,
    status,
    message,
    onClose,
    onRetry,
    readerId,
}: ScanModalProps) {
    if (!open) return null;

    return (
        <div
            className={`sr-modal ${status === "success" ? "is-success" : ""}`}
            role="presentation"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            <section
                className="sr-modal-panel"
                role="dialog"
                aria-modal="true"
                aria-labelledby="sr-scan-title"
            >
                <div className="sr-modal-head">
                    <div>
                        <p className="sr-eyebrow">SCAN MODE</p>
                        <h2 id="sr-scan-title">QRコードを読み取る</h2>
                    </div>

                    <button
                        className="sr-button sr-button-secondary"
                        type="button"
                        onClick={onClose}
                    >
                        閉じる
                    </button>
                </div>

                <div className={`sr-reader-wrap is-${status}`}>
                    <div id={readerId} className="sr-reader" />

                    <div className="sr-guide-frame" aria-hidden="true">
                        <span />
                    </div>

                    {status === "success" && (
                        <div className="sr-success-mark" aria-hidden="true">
                            ✓
                        </div>
                    )}

                    {status === "loading" && (
                        <div className="sr-loading-overlay" aria-label="記録中">
                            <span />
                        </div>
                    )}
                </div>

                <p
                    className={`sr-scan-status is-${status}`}
                    role="status"
                    aria-live="polite"
                >
                    {message}
                </p>

                <div className="sr-modal-actions">
                    {(status === "error" || status === "success") && (
                        <button
                            className="sr-button sr-button-primary"
                            type="button"
                            onClick={onRetry}
                        >
                            再試行
                        </button>
                    )}
                </div>
            </section>
        </div>
    );
}

function StampHero() {
    return (
        <section className="sr-hero">
            <div className="sr-hero-inner">
                <p className="sr-eyebrow">KOSENSAI STAMP RALLY</p>

                <h1>
                    会場を巡って
                    <br />
                    スタンプを集めよう
                </h1>

                <p>QRコードを読み取り、スタンプを集めて景品をゲット。</p>
            </div>
        </section>
    );
}

function StampStartSection({
    survey,
    onSurveyChange,
    pageError,
    canStart,
    onStart,
}: {
    survey: SurveyAnswers;
    onSurveyChange: (key: keyof SurveyAnswers, value: string) => void;
    pageError: string;
    canStart: boolean;
    onStart: () => void;
}) {
    return (
        <>
            <StampAbout />

            <SurveyForm survey={survey} onChange={onSurveyChange} />

            {pageError && <ErrorMessage message={pageError} />}

            <div className="sr-start-wrap">
                <button
                    className="sr-button sr-button-primary sr-start-button"
                    type="button"
                    disabled={!canStart}
                    onClick={onStart}
                >
                    スタンプラリーを始める
                </button>
            </div>
        </>
    );
}

function StampRallySection({
    stamps,
    acquiredCount,
    pageError,
    onOpenScanner,
    onRefresh,
}: {
    stamps: StampView[];
    acquiredCount: number;
    pageError: string;
    onOpenScanner: () => void;
    onRefresh: () => void;
}) {
    return (
        <section id="sr-stamp-content" className="sr-rally">
            <header className="sr-section-heading">
                <p className="sr-eyebrow">COLLECT STAMPS</p>

                <h2>スタンプを集める</h2>

                <p>会場に設置されたQRコードを読み取ると、スタンプを獲得できる。</p>

                <p>
                    取得済みスタンプ：
                    <strong>{acquiredCount}</strong>
                    {" / "}
                    {stamps.length}
                </p>
            </header>

            {pageError && <ErrorMessage message={pageError} />}

            <div className="sr-scan-control">
                <button
                    className="sr-button sr-button-primary"
                    type="button"
                    onClick={onOpenScanner}
                >
                    カメラでQRを読み取る
                </button>

                <button
                    className="sr-button sr-button-secondary"
                    type="button"
                    onClick={onRefresh}
                >
                    取得状況を更新
                </button>
            </div>

            <div className="sr-stamp-grid">
                {stamps.map((stamp) => (
                    <StampCard key={stamp.id} stamp={stamp} />
                ))}
            </div>

            <StampSheet stamps={stamps} rewardThreshold={REWARD_THRESHOLD} />

            <p className="sr-history-note">
                スタンプ取得履歴はこのブラウザに保存される。
                ブラウザのサイトデータを削除しないこと。
            </p>
        </section>
    );
}

/* =========================================================
 * 6. 状態管理・ビジネスロジック
 * ======================================================= */

function useStampRally() {
    const [started, setStarted] = useState(false);
    const [scanOpen, setScanOpen] = useState(false);

    const [survey, setSurvey] = useState<SurveyAnswers>({
        age: "",
        discovery: "",
        area: "",
    });

    const [locations, setLocations] = useState<StampLocation[]>([]);
    const [locationsLoading, setLocationsLoading] = useState(true);
    const [locationsError, setLocationsError] = useState("");
    const [stamps, setStamps] = useState<StampView[]>([]);

    const [pageError, setPageError] = useState("");

    const [scannerStatus, setScannerStatus] =
        useState<ScannerStatus>("idle");

    const [scannerMessage, setScannerMessage] =
        useState(INITIAL_SCANNER_MESSAGE);

    const scannerRef = useRef<Html5Qrcode | null>(null);
    const processingRef = useRef(false);

    useEffect(() => {
        let cancelled = false;

        async function loadLocations() {
            try {
                const response = await fetch("/data/locations.json");
                if (!response.ok) {
                    throw new Error(
                        `スポット情報を取得できませんでした（HTTP ${response.status}）`,
                    );
                }

                const parsedLocations = parseStampLocations(
                    await response.json(),
                );

                if (!cancelled) {
                    setLocations(parsedLocations);
                    setStamps(
                        createStampViews(
                            parsedLocations,
                            loadAcquiredIdsFromLocal(),
                        ),
                    );
                }
            } catch (error) {
                console.error(error);
                if (!cancelled) {
                    setLocationsError("スポット情報を読み込めなかった。");
                }
            } finally {
                if (!cancelled) {
                    setLocationsLoading(false);
                }
            }
        }

        void loadLocations();

        return () => {
            cancelled = true;
        };
    }, []);

    const acquiredCount = useMemo(
        () => stamps.filter((stamp) => stamp.acquired).length,
        [stamps],
    );

    /**
     * localStorage の取得済みIDから表示を作り直す。
     */
    const refreshStamps = useCallback(() => {
        setStamps(createStampViews(locations, loadAcquiredIdsFromLocal()));
    }, [locations]);

    /**
     * QRスキャナーを停止・破棄する。
     */
    const stopScanner = useCallback(async () => {
        const scanner = scannerRef.current;

        scannerRef.current = null;

        if (!scanner) return;

        try {
            if (scanner.isScanning) {
                await scanner.stop();
            }
        } catch {
            // 停止処理が重複しても画面を継続できるようにする。
        }

        try {
            scanner.clear();
        } catch {
            // DOMが既に破棄されている場合は無視する。
        }
    }, []);

    /**
     * QRコードの読み取り結果を処理する。
     *
     * 注意：
     * { qrCode: decodedText } は暫定的なリクエスト形式。
     * サーバーの正式なAPI仕様に合わせて変更する。
     */
    const handleDecoded = useCallback(
        async (decodedText: string) => {
            if (processingRef.current) return;

            processingRef.current = true;

            setScannerStatus("loading");
            setScannerMessage("スタンプを記録している…");

            await stopScanner();

            try {
                const code = decodedText.trim();

                const response = await requestJson<unknown>(API.stampScan, {
                    method: "POST",
                    body: JSON.stringify({ code }),
                });

                const result = isRecord(response) ? response : {};

                // サーバーの scan_result / acquire_result で判定する
                if (result.scan_result === "unknown_location") {
                    throw new Error("登録されていないQRコードだ。");
                }

                // 再送リクエストなどで結果がない場合は、そのまま成功扱いにしない
                if (result.scan_result !== "success") {
                    throw new Error("スタンプを記録できなかった。");
                }

                const stamp = isRecord(result.stamp) ? result.stamp : {};
                const stampId =
                    typeof stamp.id === "string"
                        ? stamp.id
                        : parseStampCode(code);

                if (!stampId) {
                    throw new Error("スタンプIDを取得できなかった。");
                }

                const acquired = loadAcquiredIdsFromLocal();
                acquired.add(stampId);
                saveAcquiredIdsToLocal(acquired);

                setStamps(createStampViews(locations, acquired));

                setScannerStatus("success");
                setScannerMessage(
                    result.acquire_result === "duplicate"
                        ? "このスポットのスタンプは取得済みだ。"
                        : "スタンプを記録した。",
                );
            } catch (error) {
                setScannerStatus("error");
                setScannerMessage(
                    error instanceof Error
                        ? error.message
                        : "スタンプを記録できなかった。",
                );
            } finally {
                processingRef.current = false;
            }
        },
        [locations, stopScanner],
    );

    /**
     * スキャナーモーダルの開閉に応じてカメラを制御する。
     */
    useEffect(() => {
        if (!scanOpen) {
            void stopScanner();
            return;
        }

        let cancelled = false;

        async function startScanner() {
            setScannerStatus("scanning");
            setScannerMessage("QRコードを枠内に合わせてください。");

            let scanner: Html5Qrcode | null = null;

            try {
                // reader要素が描画されるまで1フレーム待つ。
                await new Promise<void>((resolve) => {
                    requestAnimationFrame(() => resolve());
                });

                if (cancelled) return;

                scanner = new Html5Qrcode(READER_ID);
                scannerRef.current = scanner;

                await scanner.start(
                    { facingMode: "environment" },
                    {
                        fps: 10,
                        qrbox: { width: 220, height: 220 },
                        aspectRatio: 1,
                    },
                    (decodedText) => {
                        if (!cancelled) {
                            void handleDecoded(decodedText);
                        }
                    },
                    () => undefined,
                );

                // 起動待機中にモーダルが閉じられた場合の後始末。
                if (cancelled) {
                    if (scannerRef.current === scanner) {
                        await stopScanner();
                    } else {
                        try {
                            if (scanner.isScanning) {
                                await scanner.stop();
                            }
                        } catch {
                            // 既に停止済みの場合は無視する。
                        }

                        try {
                            scanner.clear();
                        } catch {
                            // DOMが破棄済みの場合は無視する。
                        }
                    }
                }
            } catch {
                if (!cancelled) {
                    setScannerStatus("error");
                    setScannerMessage(
                        "カメラを起動できない。カメラの使用許可とHTTPS接続を確認してほしい。",
                    );
                }

                if (scannerRef.current === scanner) {
                    await stopScanner();
                }
            }
        }

        void startScanner();

        return () => {
            cancelled = true;
            void stopScanner();
        };
    }, [scanOpen, handleDecoded, stopScanner]);

    /**
     * アンケートの入力を更新する。
     */
    const updateSurvey = useCallback(
        (key: keyof SurveyAnswers, value: string) => {
            setSurvey((previous) => ({
                ...previous,
                [key]: value,
            }));
        },
        [],
    );

    /**
     * スタンプラリーを開始する。
     * 回答がある場合はアンケートを送信してから開始する。
     */
    const beginRally = useCallback(async () => {
        setPageError("");

        const hasAnswers = Boolean(
            survey.age || survey.discovery || survey.area,
        );

        if (hasAnswers) {
            try {
                await requestJson<unknown>(API.stampSurvey, {
                    method: "POST",
                    body: JSON.stringify(survey),
                });
            } catch (error) {
                setPageError(
                    error instanceof Error
                        ? `アンケートを送信できなかった：${error.message}`
                        : "アンケートを送信できなかった。",
                );

                return;
            }
        }

        setStarted(true);

        window.setTimeout(() => {
            document
                .getElementById("sr-stamp-content")
                ?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                });
        }, 0);
    }, [survey]);

    const openScanner = useCallback(() => {
        setScannerStatus("idle");
        setScannerMessage(INITIAL_SCANNER_MESSAGE);
        setScanOpen(true);
    }, []);

    const closeScanner = useCallback(() => {
        setScanOpen(false);
        void stopScanner();
    }, [stopScanner]);

    const retryScanner = useCallback(() => {
        void stopScanner();

        setScanOpen(false);
        setScannerStatus("idle");
        setScannerMessage(INITIAL_SCANNER_MESSAGE);

        window.setTimeout(() => {
            setScanOpen(true);
        }, 0);
    }, [stopScanner]);

    return {
        started,
        scanOpen,
        survey,
        stamps,
        acquiredCount,
        pageError,
        locationsLoading,
        locationsError,
        scannerStatus,
        scannerMessage,
        updateSurvey,
        beginRally,
        refreshStamps,
        openScanner,
        closeScanner,
        retryScanner,
    };
}

/* =========================================================
 * 7. ページコンポーネント
 * ======================================================= */

/**
 * 第61回 高専祭 スタンプラリー
 *
 * ヘッダー・フッターは親レイアウトで管理する。
 * このコンポーネントはページ本体のみを返す。
 */
function StampRallyPage() {
    const {
        started,
        scanOpen,
        survey,
        stamps,
        acquiredCount,
        pageError,
        locationsLoading,
        locationsError,
        scannerStatus,
        scannerMessage,
        updateSurvey,
        beginRally,
        refreshStamps,
        openScanner,
        closeScanner,
        retryScanner,
    } = useStampRally();

    return (
        <>
            <Header />
            <main className="sr-page">
                <StampHero />

                <div className="sr-content">
                    {locationsLoading && (
                        <p role="status">スポット情報を読み込み中…</p>
                    )}
                    {locationsError && (
                        <ErrorMessage message={locationsError} />
                    )}
                    {!started ? (
                        <StampStartSection
                            survey={survey}
                            onSurveyChange={updateSurvey}
                            pageError={pageError}
                            canStart={!locationsLoading && !locationsError}
                            onStart={() => void beginRally()}
                        />
                    ) : (
                        <StampRallySection
                            stamps={stamps}
                            acquiredCount={acquiredCount}
                            pageError={pageError}
                            onOpenScanner={openScanner}
                            onRefresh={refreshStamps}
                        />
                    )}
                </div>

                <ScanModal
                    open={scanOpen}
                    status={scannerStatus}
                    message={scannerMessage}
                    onClose={closeScanner}
                    onRetry={retryScanner}
                    readerId={READER_ID}
                />
            </main>
            <Footer />
        </>
    );
}

export default StampRallyPage;