import Link from "next/link";

export default function NotFound() {
  return <div className="container section"><div className="glass pad center"><h2>Page not found</h2><Link className="btn btn-primary" href="/">Go home</Link></div></div>;
}
