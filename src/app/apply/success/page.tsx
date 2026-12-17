import Link from "next/link";

export default function ApplicationSuccessPage() {
  return <main className="site-shell"><header className="topbar"><Link className="wordmark" href="/">bitele<span>vate</span></Link><span className="top-note">APPLICATION RECEIVED</span></header><section className="quiz-wrap"><div className="quiz-result"><span className="success-mark" aria-hidden="true">✓</span><p className="eyebrow">THANK YOU FOR APPLYING</p><h1>Your next chapter is in motion.</h1><p>Your BitElevate application has been received. Our team will review your details and reach out using the email you provided.</p><div className="result-actions"><Link className="button button-dark" href="/">Back to home <span aria-hidden="true">↗</span></Link><Link className="button button-outline" href="/quiz">Explore another track</Link></div></div></section></main>;
}
