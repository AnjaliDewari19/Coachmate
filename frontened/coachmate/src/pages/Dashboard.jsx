import { Users, Wallet, CalendarCheck, ClipboardList } from "lucide-react";

const money = n => `₹${Number(n || 0).toLocaleString("en-IN")}`;

export default function Dashboard({ data, setPage }) {
  const totalFees = data.fees.reduce((sum, fee) => sum + Number(fee.total || 0), 0);
  const paidFees = data.fees.reduce((sum, fee) =>
    sum + fee.payments.reduce((a, p) => a + Number(p.amount || 0), 0), 0);
  const today = new Date().toISOString().slice(0, 10);
  const todayRecords = data.attendance.filter(a => a.date === today);
  const present = todayRecords.filter(a => a.status === "Present").length;

  const cards = [
    { label: "Total Students", value: data.students.length, icon: Users },
    { label: "Total Fees", value: money(totalFees), icon: Wallet },
    { label: "Paid Fees", value: money(paidFees), icon: Wallet },
    { label: "Pending Fees", value: money(Math.max(0, totalFees - paidFees)), icon: Wallet },
    { label: "Today's Attendance", value: `${present}/${todayRecords.length}`, icon: CalendarCheck },
    { label: "Tests Conducted", value: data.tests.length, icon: ClipboardList }
  ];

  return <main className="page">
    <div className="page-heading">
      <div><p className="eyebrow">OVERVIEW</p><h1>Dashboard</h1>
        <p>Welcome back! Here's your coaching centre summary.</p></div>
    </div>

    <section className="stat-grid">
      {cards.map(({ label, value, icon: Icon }) =>
        <article className="stat-card" key={label}>
          <span className="stat-icon"><Icon size={22}/></span>
          <div><p>{label}</p><h2>{value}</h2></div>
        </article>
      )}
    </section>

    <section className="content-grid">
      <article className="panel">
        <h2>Quick actions</h2>
        <p className="muted">Go directly to a frequently used module.</p>
        <div className="quick-actions">
          <button onClick={() => setPage("Students")}>+ Add student</button>
          <button onClick={() => setPage("Fees")}>+ Record fee payment</button>
          <button onClick={() => setPage("Attendance")}>+ Take attendance</button>
          <button onClick={() => setPage("Marks & Tests")}>+ Add test marks</button>
        </div>
      </article>
      <article className="panel">
        <h2>Recent students</h2>
        {data.students.length === 0 ? <p className="muted">No students added yet.</p> :
          <ul className="simple-list">{[...data.students].slice(-5).reverse().map(s =>
            <li key={s.id}><span className="avatar">{s.name[0]}</span>
              <span><b>{s.name}</b><small>{s.id}</small></span></li>)}</ul>}
      </article>
    </section>
  </main>;
}