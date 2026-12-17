import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Prisma, Status, Track } from "@prisma/client";
import { db } from "@/lib/db";
import { hasAdminSession } from "@/lib/admin-auth";
import { updateApplicationStatus } from "./actions";

export const metadata: Metadata = { title: "Applications | BitElevate Admin", robots: { index: false, follow: false, noarchive: true } };
const trackNames: Record<Track, string> = { FULLSTACK: "Full-Stack Web", UIUX: "UI/UX Design", PYTHON_AI: "Python & AI" };
const statusNames: Record<Status, string> = { NEW: "New", REVIEWED: "Reviewed", SHORTLISTED: "Shortlisted", REJECTED: "Rejected" };
const tracks = Object.values(Track) as Track[];
const statuses = Object.values(Status) as Status[];

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ track?: string; status?: string; updated?: string; error?: string }> }) {
  if (!await hasAdminSession()) redirect("/admin/login");
  const params = await searchParams;
  const track = tracks.includes(params.track as Track) ? params.track as Track : undefined;
  const status = statuses.includes(params.status as Status) ? params.status as Status : undefined;
  const where: Prisma.ApplicantWhereInput = { ...(track ? { chosenTrack: track } : {}), ...(status ? { status } : {}) };
  const applicants = await db.applicant.findMany({ where, orderBy: { createdAt: "desc" }, select: { id: true, name: true, email: true, college: true, chosenTrack: true, recommendedTrack: true, matchScore: true, status: true, createdAt: true } });
  return <main className="site-shell admin-shell"><header className="topbar"><div><p className="eyebrow">BIT ELEVATE · STAFF ACCESS</p><h1 className="admin-title">Applications</h1></div><form method="post" action="/api/admin/logout"><button className="button button-outline">Sign out</button></form></header>
    <section className="admin-content">
      {params.updated && <p className="admin-notice" role="status">Application status updated.</p>}{params.error && <p className="error-summary" role="alert">The status could not be updated. Please try again.</p>}
      <form className="admin-filters" method="get" action="/admin"><label className="field" htmlFor="filter-track">Track<select id="filter-track" name="track" defaultValue={track ?? ""}><option value="">All tracks</option>{tracks.map((value) => <option key={value} value={value}>{trackNames[value]}</option>)}</select></label><label className="field" htmlFor="filter-status">Status<select id="filter-status" name="status" defaultValue={status ?? ""}><option value="">All statuses</option>{statuses.map((value) => <option key={value} value={value}>{statusNames[value]}</option>)}</select></label><button className="button button-dark">Filter</button><a className="text-button" href="/admin">Clear filters</a></form>
      <p className="admin-count">{applicants.length} {applicants.length === 1 ? "application" : "applications"}</p>
      <div className="table-scroll"><table className="applicants-table"><thead><tr><th scope="col">Name</th><th scope="col">Email</th><th scope="col">College</th><th scope="col">Chosen track</th><th scope="col">Recommended track</th><th scope="col">Match</th><th scope="col">Status</th><th scope="col">Date</th><th scope="col">Update status</th></tr></thead><tbody>
        {applicants.length ? applicants.map((applicant) => <tr key={applicant.id}><th scope="row">{applicant.name}</th><td><a href={`mailto:${applicant.email}`}>{applicant.email}</a></td><td>{applicant.college}</td><td>{trackNames[applicant.chosenTrack]}</td><td>{trackNames[applicant.recommendedTrack]}</td><td>{applicant.matchScore}%</td><td>{statusNames[applicant.status]}</td><td><time dateTime={applicant.createdAt.toISOString()}>{applicant.createdAt.toLocaleDateString()}</time></td><td><form action={updateApplicationStatus} className="status-form"><input type="hidden" name="id" value={applicant.id} /><input type="hidden" name="track" value={track ?? ""} /><input type="hidden" name="filterStatus" value={status ?? ""} /><label className="sr-only" htmlFor={`status-${applicant.id}`}>Status for {applicant.name}</label><select id={`status-${applicant.id}`} name="status" defaultValue={applicant.status}>{statuses.map((value) => <option key={value} value={value}>{statusNames[value]}</option>)}</select><button className="small-button">Save</button></form></td></tr>) : <tr><td colSpan={9} className="empty-state">No applications match these filters.</td></tr>}
      </tbody></table></div>
    </section>
  </main>;
}
