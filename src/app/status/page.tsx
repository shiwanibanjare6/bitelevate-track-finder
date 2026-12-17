import type { Metadata } from "next";
import Link from "next/link";
import StatusLookupForm from "./status-lookup-form";

export const metadata: Metadata = { title: "Check application status | BitElevate", robots: { index: false, follow: false } };

export default function StatusPage() {
  return <main className="site-shell"><header className="topbar"><Link className="wordmark" href="/">bitele<span>vate</span></Link><Link className="top-note" href="/quiz">TRACK FINDER</Link></header><section className="quiz-wrap status-page"><p className="eyebrow">BIT ELEVATE APPLICATIONS</p><h1>Check your application status.</h1><p className="form-note">Enter the email address and reference code you used when you applied.</p><StatusLookupForm /></section><footer className="footer"><span>Prototype built for the Cynbit assessment</span><Link href="/">Home</Link></footer></main>;
}
