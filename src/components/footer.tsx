type FooterLink = {
  label: string;
  href: string;
};

const footerLinks: FooterLink[] = [
  { label: "プライバシーポリシー", href: "/compliance/privacy" },
  { label: "お問い合わせ", href: "/compliance/contact" },
  { label: "免責事項", href: "/compliance/disclaimer" },
  { label: "著作権について", href: "/compliance/copyright" },
];

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <a href="/" className="footer-brand">
          <img src="/images/logo.png" alt="松江高専 高専祭" />
        </a>

        <div className="footer-links">
          {footerLinks.map((link) => (
            <a href={link.href} key={link.label}>
              {link.label}
            </a>
          ))}
        </div>

        <p className="copyright">
          © 2026 松江高専 高専祭実行委員会
        </p>
      </div>
    </footer>
  );
}

export default Footer;