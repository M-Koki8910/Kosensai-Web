import "../css/sponsors.css";
import { useEffect, useState } from "react";

import Header from "../../components/header";
import Footer from "../../components/footer";

import type { Company } from "../../types/company";

/* =========================
   企業名の整形
========================= */

function formatCompanyName(name: string) {
  const normalizedName = name.replace(/\s+/g, "");

  const prefix = normalizedName.startsWith("株式会社")
    ? "株式会社"
    : "";

  const suffix = normalizedName.endsWith("株式会社")
    ? "株式会社"
    : "";

  const middleAffixIndex = normalizedName.indexOf(
    "株式会社",
    prefix.length
  );

  // 企業名の途中に株式会社がある場合
  if (middleAffixIndex !== -1 && !suffix) {
    return (
      <>
        <span className="company-name-body">
          {normalizedName.slice(0, middleAffixIndex)}
        </span>

        <span className="company-name-affix">
          株式会社
        </span>

        <span className="company-name-body">
          {normalizedName.slice(
            middleAffixIndex + "株式会社".length
          )}
        </span>
      </>
    );
  }

  const companyBody = normalizedName.slice(
    prefix.length,
    normalizedName.length - suffix.length
  );

  // 短い企業名は1行にまとめる
  if (companyBody.length < 14) {
    return (
      <>
        {prefix && (
          <span className="company-name-affix">
            {prefix}
          </span>
        )}

        <span className="company-name-body">
          {companyBody}
        </span>

        {suffix && (
          <span className="company-name-affix">
            {suffix}
          </span>
        )}
      </>
    );
  }

  // 長い企業名は中央で分割する
  const splitAt = Math.ceil(companyBody.length / 2);

  return (
    <>
      {prefix && (
        <span className="company-name-affix">
          {prefix}
        </span>
      )}

      <span className="company-name-body">
        {companyBody.slice(0, splitAt)}
      </span>

      <span className="company-name-body">
        {companyBody.slice(splitAt)}
      </span>

      {suffix && (
        <span className="company-name-affix">
          {suffix}
        </span>
      )}
    </>
  );
}

/* =========================
   企業カード
========================= */

type CompanyCardProps = {
  company: Company;
  onSelect: (company: Company) => void;
};

function CompanyCard({
  company,
  onSelect,
}: CompanyCardProps) {
  return (
    <article className="company-card">
      <button
        type="button"
        className="company-card-button"
        onClick={() => onSelect(company)}
        aria-label={`${company.name}の詳細を見る`}
      >
        <div className="company-card-image">
          <img
            src={company.image}
            alt={`${company.name} ロゴ`}
            onError={(event) => {
              event.currentTarget.style.visibility = "hidden";
            }}
          />
        </div>

        <div className="company-card-body">
          <h3>{formatCompanyName(company.name)}</h3>

          <span className="company-detail-button">
            詳しく見る
          </span>
        </div>
      </button>
    </article>
  );
}

/* =========================
   企業一覧セクション
========================= */

type CompanySectionProps = {
  title: string;
  companies: Company[];
  onSelect: (company: Company) => void;
};

function CompanySection({
  title,
  companies,
  onSelect,
}: CompanySectionProps) {
  return (
    <section className="company-subsection">
      <h3>{title}</h3>

      {companies.length > 0 ? (
        <div className="company-grid">
          {companies.map((company) => (
            <CompanyCard
              key={company.id}
              company={company}
              onSelect={onSelect}
            />
          ))}
        </div>
      ) : (
        <p>該当する企業はありません。</p>
      )}
    </section>
  );
}

/* =========================
   企業詳細モーダル
========================= */

type CompanyModalProps = {
  company: Company;
  onClose: () => void;
};

function CompanyModal({
  company,
  onClose,
}: CompanyModalProps) {
  const showDescription =
    company.description.trim() !== "" &&
    company.description !== "none";

  return (
    <div
      className="company-modal"
      onClick={onClose}
    >
      <div className="company-modal-overlay" />

      <div
        className="company-modal-content"
        role="dialog"
        aria-modal="true"
        aria-labelledby="company-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="company-modal-close"
          aria-label="閉じる"
          onClick={onClose}
        >
          ×
        </button>

        <div className="company-modal-body">
          <div className="company-detail">
            <div className="company-detail-header">
              <img
                src={company.image}
                alt={`${company.name} ロゴ`}
                onError={(event) => {
                  event.currentTarget.style.visibility =
                    "hidden";
                }}
              />

              <h2 id="company-modal-title">
                {formatCompanyName(company.name)}
              </h2>
            </div>

            {showDescription && (
              <section className="company-detail-section">
                <h3>企業紹介</h3>
                <p>{company.description}</p>
              </section>
            )}

            <section className="company-detail-section company-info">
              <h3>企業情報</h3>

              <dl>
                <dt>所在地</dt>
                <dd>{company.address || "未登録"}</dd>
              </dl>
            </section>

            {company.website && (
              <div className="company-detail-link">
                <a
                  href={company.website}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  公式サイトを見る
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================
   企業ページのコンテンツ
========================= */

function SponsorsContent() {
  const [companies, setCompanies] = useState<Company[]>([]);

  const [selectedCompany, setSelectedCompany] =
    useState<Company | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /* JSONを取得 */

  useEffect(() => {
    fetch("../data/companies.json")
      .then((response) => {
        if (!response.ok) {
          throw new Error(
            "企業データを取得できませんでした"
          );
        }

        return response.json();
      })
      .then((data: unknown) => {
        if (!Array.isArray(data)) {
          throw new Error(
            "企業データの形式が正しくありません"
          );
        }

        setCompanies(data as Company[]);
      })
      .catch((error: unknown) => {
        console.error(error);
        setError(
          "企業情報を読み込めませんでした。"
        );
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  /* URLから企業を指定 */

  useEffect(() => {
    if (loading || error) {
      return;
    }

    const params = new URLSearchParams(
      window.location.search
    );

    const companyId = params.get("id");

    if (companyId) {
      const company = companies.find(
        (item) => item.id === companyId
      );

      if (company) {
        setSelectedCompany(company);
      }
    }
  }, [loading, error, companies]);

  /* モーダル表示中の操作 */

  useEffect(() => {
    if (!selectedCompany) {
      return;
    }

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedCompany(null);
      }
    };

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.removeEventListener(
        "keydown",
        handleKeyDown
      );

      document.body.style.overflow =
        previousOverflow;
    };
  }, [selectedCompany]);

  /* 読み込み状態 */

  if (loading) {
    return (
      <main className="container-section company-section">
        <p>読み込み中...</p>
      </main>
    );
  }

  /* エラー状態 */

  if (error) {
    return (
      <main className="container-section company-section">
        <p>{error}</p>
      </main>
    );
  }

  /* 企業を分類 */

  const exhibitionCompanies = companies.filter(
    (company) => company.exhibition === true
  );

  const sponsorCompanies = companies.filter(
    (company) => company.exhibition !== true
  );

  /* ページ本体 */

  return (
    <>
      <main className="container-section company-section">
        <h2>企業紹介</h2>

        <p className="company-intro">
          高専祭にご協力いただいている企業をご紹介します。
        </p>

        <CompanySection
          title="ご出展企業様"
          companies={exhibitionCompanies}
          onSelect={setSelectedCompany}
        />

        <CompanySection
          title="ご協賛企業様"
          companies={sponsorCompanies}
          onSelect={setSelectedCompany}
        />
      </main>

      {selectedCompany && (
        <CompanyModal
          company={selectedCompany}
          onClose={() => setSelectedCompany(null)}
        />
      )}
    </>
  );
}

/* =========================
   ページ全体
========================= */

function Sponsors() {
  return (
    <>
      <Header />
      <SponsorsContent />
      <Footer />
    </>
  );
}

export default Sponsors;