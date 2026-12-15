import Link from "next/link";
import { siteConfig } from "@/config/site";

export function Footer() {
  return (
    <footer className="store-footer">
      <div className="footer-inner">
        <div>
          <Link href="/" className="footer-brand">crab kids</Link>
          <p>School shoes built for active kids.</p>
        </div>
        <div className="footer-links">
          <Link href="/size-guide">Size guide</Link>
          <Link href="/contact">Contact</Link>
          <a href={`https://wa.me/${siteConfig.whatsappNumber}`} target="_blank" rel="noopener noreferrer">
            WhatsApp
          </a>
        </div>
        <p className="copyright">© {new Date().getFullYear()} Crab Kids</p>
      </div>
    </footer>
  );
}
