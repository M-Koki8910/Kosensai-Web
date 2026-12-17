import { useEffect, useRef, useState } from "react";

type NavigationLink = {
  label: string;
  href: string;
};

type NavigationGroup = {
  title: string;
  links: NavigationLink[];
};

const navigation: NavigationGroup[] = [
  {
    title: "高専祭を知る",
    links: [
      { label: "高専祭について", href: "/about/about" },
      { label: "ご協賛企業様紹介", href: "/about/sponsors" },
    ],
  },
  {
    title: "楽しむ・参加する",
    links: [
      { label: "模擬店紹介", href: "/enjoy/shop" },
      { label: "ゲスト紹介", href: "/enjoy/guest" },
      { label: "イベント紹介", href: "/enjoy/event" },
      { label: "スタンプラリー", href: "/enjoy/stamp-rally" },
    ],
  },
  {
    title: "会場案内",
    links: [
      { label: "スケジュール", href: "/venue/schedule" },
      { label: "会場マップ", href: "/venue/map" },
      { label: "アナウンス", href: "/venue/announcement" },
      { label: "ご来場のみなさまへ", href: "/venue/visitors" },

    ],
  },
  {
    title: "その他",
    links: [
      { label: "抽選会参加受付", href: "/other/lottery-entry" },
      { label: "掲示板", href: "/other/bulletin" },
      { label: "ポスター・パンフレット", href: "/other/flyers" },
      { label: "このサイトについて", href: "/other/about-page" },
    ],
  },
];

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      if (!headerRef.current?.contains(event.target as Node)) {
        setOpenIndex(null);
        setMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenIndex(null);
        setMenuOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <header className="site-header" ref={headerRef}>
      <div className="header-inner">
        <a href="/" className="brand">
          <img src="/images/logo.png" alt="高専祭" />
        </a>

        <button
          type="button"
          className="menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="site-nav"
          aria-label={menuOpen ? "メニューを閉じる" : "メニューを開く"}
          onClick={() => {
            setMenuOpen((open) => !open);
            setOpenIndex(null);
          }}
        >
          <span />
          <span />
          <span />
        </button>

        <nav
          id="site-nav"
          className={`main-nav${menuOpen ? " is-open" : ""}`}
          aria-label="メインナビゲーション"
        >
          {navigation.map((group, index) => {
            const isOpen = openIndex === index;
            const dropdownId = `nav-dropdown-${index}`;

            return (
              <div
                className={`nav-group${isOpen ? " is-open" : ""}`}
                key={group.title}
              >
                <button
                  type="button"
                  className="nav-title"
                  aria-expanded={isOpen}
                  aria-controls={dropdownId}
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                >
                  {group.title}
                </button>

                <div className="nav-dropdown" id={dropdownId}>
                  {group.links.map((link) => (
                    <a
                      href={link.href}
                      key={link.label}
                      onClick={() => {
                        setMenuOpen(false);
                        setOpenIndex(null);
                      }}
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
              </div>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

export default Header;