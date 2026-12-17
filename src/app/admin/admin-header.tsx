export default function AdminHeader() {
  return <header className="topbar"><div><p className="eyebrow">BIT ELEVATE · STAFF ACCESS</p><h1 className="admin-title">Applications</h1></div><form method="post" action="/api/admin/logout"><button className="button button-outline">Sign out</button></form></header>;
}
