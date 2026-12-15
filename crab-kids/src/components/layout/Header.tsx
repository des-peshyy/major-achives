import Link from "next/link";
import { siteConfig } from "@/config/site";

export function Header() {
  return (
    <header className="store-header">
      <div className="header-inner">
        <Link href="/" className="brand-lockup" aria-label="Crab Kids home">
          <span className="brand-mark">ck</span>
          <span className="brand-text">crab kids<small>SHOES FOR LITTLE MOVERS</small></span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          <Link href="/">Shop</Link>
          <Link href="/size-guide">Size guide</Link>
          <Link href="/contact">Contact</Link>
        </nav>
        <a
          href={`https://wa.me/${siteConfig.whatsappNumber}`}
          className="header-order"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span aria-hidden="true">◉</span> Chat to order
        </a>
      </div>
    </header>
  );
}
