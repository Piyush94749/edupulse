import Link from "next/link";

export default function SiteHeader() {
  return (
    <header className="site-header">
      <div className="container bar">
        <Link className="brand" href="/" aria-label="EDUPULSE home">
          <img src="/images/logo.svg" alt="" width="34" height="34" />
          <span><b>EDUPULSE</b><small>Your Goals. Your Pace. Your Success.</small></span>
        </Link>
        <nav className="nav" aria-label="Main">
          <Link href="/">Home</Link>
          <Link href="/categories/class11">Class 11</Link>
          <Link href="/categories/class12">Class 12</Link>
          <Link href="/categories/ioe">IOE</Link>
          <Link href="/categories/cee">CEE</Link>
          <Link href="/history">My Progress</Link>
          <Link href="/about">About</Link>
          <Link href="/login">Login</Link>
        </nav>
      </div>
    </header>
  );
}
