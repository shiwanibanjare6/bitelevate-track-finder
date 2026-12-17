import Link from "next/link";

const tracks = [
  { number: "01", title: "Full-Stack Web", text: "Build useful products from interface to database." },
  { number: "02", title: "UI/UX Design", text: "Shape clear, thoughtful experiences for real people." },
  { number: "03", title: "Python & AI", text: "Explore data, automation, and intelligent tools." },
];

export default function Home() {
  return <main className="site-shell">
    <header className="topbar"><Link className="wordmark" href="/">bitele<span>vate</span></Link><div className="top-links"><Link href="/status">Check status</Link><span className="top-note">INTERNSHIP TRACK FINDER</span></div></header>
    <section className="hero">
      <div className="hero-copy"><p className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</p><h1>Find the work<br />you’re <em>made for.</em></h1><p className="hero-text">A quick, thoughtful guide to the BitElevate internship track that fits your interests, skills, and goals.</p><Link className="button button-dark" href="/quiz">Find my track <span aria-hidden="true">↗</span></Link><p className="tiny-note">5 questions · about 2 minutes · no wrong answers</p><p className="status-prompt">Already applied? <Link href="/status">Check your application status</Link></p></div>
      <aside className="hero-card"><span className="card-stamp">BE / 2026</span><div className="orb" aria-hidden="true"><span>✳</span></div><p className="card-caption">Curiosity is a<br />great place to start.</p><span className="card-index">01 — 03</span></aside>
    </section>
    <section className="tracks-section"><div className="section-heading"><p className="eyebrow">THREE WAYS TO GROW</p><h2>Where could you go?</h2></div><div className="track-grid">{tracks.map((track) => <article className="track-card" key={track.number}><span>{track.number}</span><h3>{track.title}</h3><p>{track.text}</p></article>)}</div></section>
    <footer className="footer"><span>BitElevate · Learn by building</span><span>Made for what’s next.</span><Link href="/status">Check status</Link><Link className="admin-footer-link" href="/admin/login">Admin</Link></footer>
  </main>;
}
