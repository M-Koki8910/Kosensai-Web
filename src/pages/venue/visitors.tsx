import "../css/visitors.css";
//import './Visitors.css';

import Header from '../../components/header';
import Footer from '../../components/footer';

type NoticeItem = {
    number: string;
    title: string;
    content: React.ReactNode;
};

const notices: NoticeItem[] = [
    {
        number: '01',
        title: '安全にご注意ください',
        content: (
            <>
                会場内ではスタッフの案内や掲示に従ってください。
                混雑時には、通行や入場を制限する場合があります。
            </>
        ),
    },
    {
        number: '02',
        title: 'ゴミについて',
        content: (
            <>
                会場内の各所にゴミ箱を設置しております。
                ゴミの分別・廃棄にご協力いただき、
                ポイ捨て等はおやめください。
                <br />
                会場をきれいに保つため、皆様のご協力をお願いいたします。
            </>
        ),
    },
    {
        number: '03',
        title: '貴重品について',
        content: (
            <>
                貴重品は各自で管理してください。
                会場内での紛失・盗難について、
                主催者は責任を負いかねます。
            </>
        ),
    },
    {
        number: '04',
        title: '写真・動画撮影について',
        content: (
            <>
                会場内では写真・動画撮影を行う場合があります。
                撮影した映像や写真を高専祭の広報活動等に
                使用する場合がありますので、あらかじめご了承ください。
            </>
        ),
    },
    {
        number: '05',
        title: 'その他',
        content: (
            <>
                会場内では、スタッフの指示および会場のルールに従ってください。
                他の来場者の迷惑となる行為はお控えください。
            </>
        ),
    },
];

function PageTitle() {
    return (
        <section className="visitors-page-title">
            <p className="visitors-page-eyebrow">VISITOR INFORMATION</p>

            <h1>ご来場のみなさまへ</h1>

            <p>
                会場へのアクセス・交通手段・駐車場・
                <br className="visitors-mobile-only" />
                ご来場にあたっての注意事項をご案内します。
            </p>
        </section>
    );
}

function AccessSection() {
    return (
        <section className="visitors-section visitors-access" id="access">
            <h2>会場</h2>

            <div className="visitors-access-container">
                <div className="visitors-access-info">
                    <h3>国立松江工業高等専門学校</h3>

                    <p className="visitors-address">
                        〒690-0865
                        <br />
                        島根県松江市西生馬町14-4
                    </p>

                    <a
                        className="visitors-map-link"
                        href="https://www.google.com/maps/search/?api=1&query=島根県松江市西生馬町14-4"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        Google Mapで開く
                        <span aria-hidden="true">↗</span>
                    </a>
                </div>

                <div className="visitors-map">
                    <iframe
                        src="https://www.google.com/maps?q=島根県松江市西生馬町14-4&z=15&output=embed"
                        title="国立松江工業高等専門学校の地図"
                        width="100%"
                        height="300"
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                    />
                </div>
            </div>
        </section>
    );
}

function InfoCard({
    label,
    title,
    children,
}: {
    label: string;
    title: string;
    children: React.ReactNode;
}) {
    return (
        <article className="visitors-info-card">
            <div className="visitors-card-icon">{label}</div>
            <h3>{title}</h3>
            {children}
        </article>
    );
}

function TransportSection() {
    return (
        <section className="visitors-section visitors-transport" id="transport">
            <h2>交通アクセス</h2>

            <div className="visitors-transport-grid">
                <InfoCard label="BUS" title="公共交通機関でお越しの方">
                    <p>JR松江駅から一畑バスをご利用いただけます。</p>

                    <div className="visitors-route-info">
                        <strong>一畑バス 恵曇行き</strong>
                        <span>所要時間：約30分</span>
                    </div>

                    <p className="visitors-small-note">
                        ※当日の運行状況・時刻表については、
                        各交通機関の案内をご確認ください。
                    </p>
                </InfoCard>

                <InfoCard label="CAR" title="車でお越しの方">
                    <p>
                        高専祭当日は、グラウンドに駐車場を設けております。
                        誘導員の指示に従って駐車してください。
                    </p>

                    <p>
                        駐車場には限りがあります。
                        できるだけ公共交通機関や乗り合わせでの
                        ご来場にご協力ください。
                    </p>

                    <p className="visitors-small-note">
                        グラウンド駐車場が満車の場合、
                        近隣の提携駐車場へご案内する場合があります。
                    </p>
                </InfoCard>

                <aside className="visitors-important-notice">
                    <strong>駐車場についてのお願い</strong>
                    <p>
                        指定場所以外への駐車や、近隣施設・道路への
                        無断駐車はご遠慮ください。
                    </p>
                </aside>
            </div>
        </section>
    );
}

function NoticeSection() {
    return (
        <section className="visitors-section visitors-notice" id="notice">
            <h2>ご来場にあたって</h2>

            <div className="visitors-notice-list">
                {notices.map((notice) => (
                    <article className="visitors-notice-item" key={notice.number}>
                        <div className="visitors-notice-number">{notice.number}</div>

                        <div>
                            <h3>{notice.title}</h3>
                            <p>{notice.content}</p>
                        </div>
                    </article>
                ))}
            </div>
        </section>
    );
}

export default function Visitors() {
    return (
        <>
            <Header />
            <main className="visitors-page">
                <PageTitle />
                <AccessSection />
                <TransportSection />
                <NoticeSection />
            </main>
            <Footer />
        </>
    );
}
