import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Admin login | BitElevate", robots: { index: false, follow: false, noarchive: true } };

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return <main className="site-shell"><header className="topbar"><Link className="wordmark" href="/">bitele<span>vate</span></Link><span className="top-note">ADMIN</span></header><section className="quiz-wrap admin-login"><p className="eyebrow">BIT ELEVATE · STAFF ACCESS</p><h1>Admin sign in</h1><p className="form-note">Enter the admin password to review applications.</p>
    {error && <p className="error-summary" role="alert">{error === "config" ? "Admin sign in is not configured. Contact the site administrator." : "Error: The password did not match. Try again."}</p>}
    <form method="post" action="/api/admin/login" className="admin-login-form"><label className="field" htmlFor="admin-password">Admin password<input id="admin-password" name="password" type="password" autoComplete="current-password" required maxLength={256} /></label><button className="button button-dark">Sign in <span aria-hidden="true">→</span></button></form>
  </section></main>;
}
