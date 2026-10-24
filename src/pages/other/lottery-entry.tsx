import "../css/lottery-entry.css";

import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from 'react';
import { Html5Qrcode } from 'html5-qrcode';
//import './LotteryEntry.css';

import Header from '../../components/header';
import Footer from '../../components/footer';

const LOTTERY_STORAGE_KEY = 'lottery-last-issued';
const LEGACY_LOTTERY_STORAGE_KEY = 'lottery-latest-issued';
const EVENT_MASTER_URL = '/event-participants.json';

type MessageKind = 'info' | 'success' | 'error';

interface EventDefinition {
    event_id: string;
}

interface EventMaster {
    events?: EventDefinition[];
}

interface VisitorResponse {
    ok?: boolean;
    visitor_id?: string;
    error?: string;
}

interface LotteryEntryResponse {
    ok?: boolean;
    error?: string;
    existing?: boolean;
    lottery_number?: string | number;
    acquired_stamps?: number;
    total_companies?: number;
}

interface EventParticipantResponse {
    error?: string;
    existing?: boolean;
    participant?: {
        weight?: number;
    };
}

interface ScannerMessage {
    text: string;
    kind: MessageKind;
}

const PRIZES = [
    'iPad Air',
    'Nintendo Switch 2',
    'JTBトラベルギフト ３万円分',
    'ReFa ストレートアイロンプロ',
    'ReFa ビューテックドライヤーS＋',
    '抱き枕',
    '電気ケトル',
    'パネルヒーター',
    'Amazonギフトカード',
    'マックカード １万円分',
    'カタログギフト 1万円分',
    'カタログギフト（お肉）1万円分',
    'スターバックスギフトカード 1万円分',
    'ワイヤレススピーカー SoundCore 3',
    'ワイヤレスイヤホン SoundCore P42i',
    '水筒',
    'マグカップ',
    'タンブラー',
    'アイマスク',
    'タオルセット',
    'バランスボール',
    'たこ焼き器',
    'ブランケット',
    '小型冷蔵庫',
    'アロマディフューザー',
    'タイムロッキングコンテナ',
    '一蘭 カップ麺 12個',
    'モンスターエナジー ピンク 24本',
    'ごつ盛り ソース焼そば・塩焼そば 各12個',
    'ReFa ハートブラシ ローズゴールド',
    '色紙 大西先生',
    '色紙 鈴木先生',
    '色紙 神吉先生',
    '色紙 加藤先生',
    '色紙 大屋先生',
    '色紙 サマンサ先生',
    '色紙 川村先生',
    '色紙 かっつーさん',
    '色紙 かっつーさん',
    '色紙 かっつーさん',
    'お菓子詰め合わせA',
    'お菓子詰め合わせB',
    'レポート用紙（×10）',
    'レポート用紙（×10）',
    'マッサージガン',
    'スーパーファミコン',
    'Fire TV Stick 4K',
    'Brighte ELEKI LIFT',
    'KINUJO W ヘアアイロン',
    'GXTRACE ゲーミングチェア',
    'Anker Power Bank 20000',
    'Anker Soundcore Space 2',
    'Jo Malone イングリッシュ ペアー & フリージア',
    'プラモデル ガンダム＋工具セット',
    'リバプールFC オリジナルス トラックトップ（L）',
] as const;

const DEFAULT_SCANNER_MESSAGE =
    '「受付QRコード」を読み取ってください';

function readSavedLotteryNumber(): string | null {
    if (typeof window === 'undefined') return null;

    for (const key of [
        LOTTERY_STORAGE_KEY,
        LEGACY_LOTTERY_STORAGE_KEY,
    ]) {
        try {
            const saved = localStorage.getItem(key);
            if (!saved) continue;

            const parsed: unknown = JSON.parse(saved);

            if (
                typeof parsed === 'object' &&
                parsed !== null &&
                'lottery_number' in parsed
            ) {
                const number = String(
                    (parsed as { lottery_number?: unknown }).lottery_number ?? '',
                ).trim();

                if (number) return number;
            }
        } catch {
            // 壊れた保存データは無視して次のキーを確認する
        }
    }

    return null;
}

function saveLotteryNumber(number: string): void {
    const payload = JSON.stringify({ lottery_number: number });

    localStorage.setItem(LOTTERY_STORAGE_KEY, payload);
    localStorage.setItem(LEGACY_LOTTERY_STORAGE_KEY, payload);
}

async function requestJson<T>(
    url: string,
    options?: RequestInit,
): Promise<T> {
    const response = await fetch(url, {
        cache: 'no-store',
        ...options,
        headers: {
            ...(options?.body
                ? { 'Content-Type': 'application/json' }
                : {}),
            ...options?.headers,
        },
    });

    const data: unknown = await response.json().catch(() => ({}));

    if (!response.ok) {
        const error =
            typeof data === 'object' && data !== null && 'error' in data
                ? String((data as { error?: unknown }).error || '')
                : '';

        throw new Error(error || `通信に失敗した（HTTP ${response.status}）`);
    }

    return data as T;
}

// イベント QR コードのマスターを読み込む
let eventIdsPromise: Promise<Set<string>> | null = null;

function loadEventIds(): Promise<Set<string>> {
    if (!eventIdsPromise) {
        eventIdsPromise = fetch(EVENT_MASTER_URL, {
            cache: 'no-store',
        })
            .then(async (response) => {
                if (!response.ok) {
                    throw new Error('イベント定義を読み込めなかった');
                }

                return response.json() as Promise<EventMaster>;
            })
            .then((data) => {
                const events = Array.isArray(data.events)
                    ? data.events
                    : [];

                return new Set(
                    events
                        .map((event) => String(event.event_id ?? '').trim())
                        .filter(Boolean),
                );
            })
            .catch((error: unknown) => {
                console.error('イベント定義の読み込みに失敗した', error);

                // 失敗をキャッシュせず、次回の読み込みを可能にする
                eventIdsPromise = null;
                throw error;
            });
    }

    return eventIdsPromise;
}

async function parseEventQR(
    rawValue: string,
): Promise<string | null> {
    const prefix = 'Kosensai-EventCode:';
    const value = rawValue.trim();

    if (!value.startsWith(prefix)) return null;

    const eventId = value.slice(prefix.length).trim();
    if (!eventId) return null;

    const eventIds = await loadEventIds();

    return eventIds.has(eventId) ? eventId : null;
}

function isEventQR(value: string): boolean {
    return value.trim().startsWith('Kosensai-EventCode:');
}

function isLotteryQR(value: string): boolean {
    return value.trim() === 'Kosensai-LotteryCode';
}

// 訪問者 ID を取得する
async function getVisitorId(): Promise<string | null> {
    const savedVisitorId = localStorage.getItem('visitor_id');

    if (savedVisitorId) return savedVisitorId;

    const visitorData = await requestJson<VisitorResponse>(
        '/api/visitor/me',
    );

    if (!visitorData.ok || !visitorData.visitor_id) {
        return null;
    }

    const visitorId = String(visitorData.visitor_id);
    localStorage.setItem('visitor_id', visitorId);

    return visitorId;
}

// 景品一覧
function PrizeSection() {
    return (
        <section className="lottery-prize-section">
            <h2>抽選会の景品</h2>

            <p className="lottery-prize-description">
                抽選会では、以下の景品をご用意している。
            </p>

            <ul className="lottery-prize-list">
                {PRIZES.map((prize, index) => (
                    <li key={`${prize}-${index}`}>{prize}</li>
                ))}
            </ul>
        </section>
    );
}

// QR 読み取り画面
function ReaderCard({
    readerId,
    message,
    starting,
    onStart,
}: {
    readerId: string;
    message: ScannerMessage;
    starting: boolean;
    onStart: () => void;
}) {
    return (
        <section className="lottery-card lottery-reader-card">
            <p className="lottery-eyebrow">LOTTERY ENTRY</p>

            <h1>抽選会参加受付</h1>

            <p className="lottery-description">
                QRコードを読み取ると抽選番号を発行する。
            </p>

            <div className="lottery-reader-shell">
                <div className="lottery-reader" id={readerId}>
                    <div className="lottery-scan-frame" aria-hidden="true" />
                </div>
            </div>

            <p
                className={`lottery-scanner-state ${message.kind}`}
                role="status"
                aria-live="polite"
            >
                {message.text}
            </p>

            <button
                className="lottery-primary-btn"
                type="button"
                onClick={onStart}
                disabled={starting}
            >
                {starting ? 'カメラを起動中...' : 'カメラを起動'}
            </button>
        </section>
    );
}

// 抽選番号の結果画面
function LotteryResultCard({
    number,
    processing,
}: {
    number: string;
    processing: boolean;
}) {
    return (
        <section className="lottery-card lottery-result-card">
            {processing ? (
                <>
                    <p className="lottery-complete">受付処理中</p>
                    <h2>受付を確認しています</h2>
                </>
            ) : (
                <>
                    <p className="lottery-complete">受付完了</p>
                    <h2>あなたの抽選番号</h2>
                </>
            )}

            <div
                className={[
                    'lottery-number',
                    processing ? 'is-processing' : 'is-burst',
                ].join(' ')}
                aria-live="polite"
                aria-label={
                    processing ? '受付処理中' : `抽選番号 ${number}`
                }
            >
                {processing ? (
                    <span
                        className="lottery-loading-spinner"
                        aria-label="処理中"
                    />
                ) : (
                    number
                )}
            </div>

            <p className="lottery-result-text">
                {processing
                    ? '受付を確認している。そのままお待ちください。'
                    : '抽選会まで番号を保存してください。'}
            </p>
        </section>
    );
}

export default function LotteryEntry() {
    const readerId = 'lottery-qr-reader';

    const scannerRef = useRef<Html5Qrcode | null>(null);
    const scannerActiveRef = useRef(false);
    const processingRef = useRef(false);
    const mountedRef = useRef(false);

    const [lotteryNumber, setLotteryNumber] = useState<string | null>(
        () => readSavedLotteryNumber(),
    );
    const [processing, setProcessing] = useState(false);
    const [starting, setStarting] = useState(false);
    const [message, setMessage] = useState<ScannerMessage>({
        text: DEFAULT_SCANNER_MESSAGE,
        kind: 'info',
    });

    const [visible, setVisible] = useState(false);

    useEffect(() => {
        mountedRef.current = true;

        const frame = requestAnimationFrame(() => {
            setVisible(true);
        });

        return () => {
            mountedRef.current = false;
            cancelAnimationFrame(frame);

            const scanner = scannerRef.current;
            scannerRef.current = null;
            scannerActiveRef.current = false;

            if (scanner?.isScanning) {
                void scanner
                    .stop()
                    .then(() => scanner.clear())
                    .catch((error: unknown) => {
                        console.warn('カメラの停止に失敗した', error);
                    });
            } else if (scanner) {
                try {
                    scanner.clear();
                } catch {
                    // 初期化途中のインスタンスは無視する
                }
            }
        };
    }, []);

    const setScannerMessage = useCallback(
        (text: string, kind: MessageKind = 'info') => {
            if (!mountedRef.current) return;
            setMessage({ text, kind });
        },
        [],
    );

    // QR 読み取り後にカメラを停止する
    const stopScanner = useCallback(async () => {
        scannerActiveRef.current = false;

        const scanner = scannerRef.current;
        scannerRef.current = null;

        if (!scanner) return;

        try {
            if (scanner.isScanning) {
                await scanner.stop();
            }

            scanner.clear();
        } catch (error) {
            console.warn('QR リーダーの停止に失敗した', error);
        }
    }, []);

    // 受付画面を切り替え、抽選番号を表示する
    const showLotteryResult = useCallback((number: string) => {
        if (!mountedRef.current) return;

        setLotteryNumber(number);
        setProcessing(false);
        setVisible(false);

        requestAnimationFrame(() => {
            if (mountedRef.current) setVisible(true);
        });
    }, []);

    // 抽選受付をサーバーに登録する
    const registerAndIssue = useCallback(
        async (visitorId: string) => {
            if (processingRef.current) return;

            processingRef.current = true;
            setProcessing(true);
            setVisible(false);

            setScannerMessage(
                '受付中です。スタンプ履歴と連携しています...',
            );

            try {
                const entryData = await requestJson<LotteryEntryResponse>(
                    '/api/lottery/entry',
                    {
                        method: 'POST',
                        body: JSON.stringify({
                            visitor_id: visitorId,
                        }),
                    },
                );

                if (entryData.ok === false) {
                    throw new Error(
                        entryData.error || '抽選番号の発行に失敗した',
                    );
                }

                const number = String(entryData.lottery_number ?? '').trim();

                if (!number || number === '---') {
                    throw new Error('サーバーから有効な抽選番号が返されなかった');
                }

                saveLotteryNumber(number);

                setScannerMessage(
                    `${entryData.existing ? '既存の抽選番号' : '抽選番号'} ${number} を確認した。`,
                    'success',
                );

                // 元ページの演出時間を維持する
                await new Promise((resolve) => setTimeout(resolve, 3000));

                showLotteryResult(number);
            } catch (error) {
                console.error(error);

                setProcessing(false);
                setVisible(true);

                setScannerMessage(
                    error instanceof Error
                        ? error.message
                        : '受付に失敗した。',
                    'error',
                );
            } finally {
                processingRef.current = false;
            }
        },
        [setScannerMessage, showLotteryResult],
    );

    // イベント参加を記録する
    const registerEventParticipant = useCallback(
        async (visitorId: string, eventId: string) => {
            const result =
                await requestJson<EventParticipantResponse>(
                    '/api/event-participant',
                    {
                        method: 'POST',
                        body: JSON.stringify({
                            visitor_id: visitorId,
                            event_id: eventId,
                        }),
                    },
                );

            const weight = Number(result.participant?.weight ?? 3);

            setScannerMessage(
                result.existing
                    ? `イベント参加済みです（Weight +${weight}）。`
                    : `イベント参加を記録しました（Weight +${weight}）。`,
                'success',
            );
        },
        [setScannerMessage],
    );

    // 読み取った QR コードを処理する
    const handleDecodedQR = useCallback(
        async (decodedText: string) => {
            if (processingRef.current) return;

            // イベント QR コード
            if (isEventQR(decodedText)) {
                processingRef.current = true;
                await stopScanner();

                try {
                    const eventId = await parseEventQR(decodedText);

                    if (!eventId) {
                        throw new Error('未登録のイベント QR コードだ。');
                    }

                    const visitorId = await getVisitorId();

                    if (!visitorId) {
                        throw new Error(
                            '訪問者 ID を取得できなかった。ページを再読み込みしてほしい。',
                        );
                    }

                    await registerEventParticipant(visitorId, eventId);
                } catch (error) {
                    setScannerMessage(
                        error instanceof Error
                            ? error.message
                            : 'イベント参加の記録に失敗した。',
                        'error',
                    );
                } finally {
                    processingRef.current = false;
                }

                return;
            }

            // 抽選受付 QR コード以外は無視する
            if (!isLotteryQR(decodedText)) return;

            await stopScanner();

            try {
                const visitorId = await getVisitorId();

                if (!visitorId) {
                    throw new Error(
                        '訪問者 ID を取得できなかった。ページを再読み込みしてほしい。',
                    );
                }

                await registerAndIssue(visitorId);
            } catch (error) {
                setScannerMessage(
                    error instanceof Error
                        ? error.message
                        : '訪問者 ID の取得に失敗した。',
                    'error',
                );
            }
        },
        [
            registerAndIssue,
            registerEventParticipant,
            setScannerMessage,
            stopScanner,
        ],
    );

    // カメラを起動する
    const startScanner = useCallback(async () => {
        if (scannerActiveRef.current || processingRef.current || starting) {
            return;
        }

        if (!navigator.mediaDevices?.getUserMedia) {
            setScannerMessage(
                'この環境ではカメラを利用できない。HTTPS 接続を確認してほしい。',
                'error',
            );
            return;
        }

        setStarting(true);
        setScannerMessage('カメラを起動しています...');

        try {
            const scanner = new Html5Qrcode(readerId, {
                verbose: false,
                formatsToSupport: [0], // QR_CODE
            });

            scannerRef.current = scanner;
            scannerActiveRef.current = true;

            await scanner.start(
                { facingMode: 'environment' },
                {
                    fps: 10,
                    qrbox: (width, height) => {
                        const size = Math.floor(
                            Math.min(width, height) * 0.75,
                        );

                        return { width: size, height: size };
                    },
                },
                (decodedText) => {
                    void handleDecodedQR(decodedText);
                },
                () => {
                    // QR コードが検出されていない間は何もしない
                },
            );

            setScannerMessage('QR コードをかざしてください。');
        } catch (error) {
            console.error(error);

            scannerActiveRef.current = false;

            const scanner = scannerRef.current;
            scannerRef.current = null;

            if (scanner) {
                try {
                    if (scanner.isScanning) {
                        await scanner.stop();
                    }
                    scanner.clear();
                } catch {
                    // 起動に失敗したリーダーの後処理
                }
            }

            setScannerMessage(
                'カメラを起動できなかった。カメラの使用許可を確認してほしい。',
                'error',
            );
        } finally {
            if (mountedRef.current) setStarting(false);
        }
    }, [
        handleDecodedQR,
        readerId,
        setScannerMessage,
        starting,
    ]);

    // 保存済みの抽選番号があれば結果画面を表示する
    const showSavedResult = lotteryNumber !== null;

    return (
        <>
            <Header />
            <main className="lottery-page">
                <div
                    className={[
                        'lottery-main-card',
                        visible ? 'is-visible' : '',
                    ].join(' ')}
                >
                    {showSavedResult ? (
                        <LotteryResultCard
                            number={lotteryNumber}
                            processing={false}
                        />
                    ) : processing ? (
                        <LotteryResultCard
                            number=""
                            processing
                        />
                    ) : (
                        <ReaderCard
                            readerId={readerId}
                            message={message}
                            starting={starting}
                            onStart={() => void startScanner()}
                        />
                    )}
                </div>

                <PrizeSection />
            </main>
            <Footer />
        </>
    );
}
