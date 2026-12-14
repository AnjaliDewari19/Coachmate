import { useMemo, useState } from "react";

const CLASS_NAMES = ["Class 9", "Class 10", "Class 11", "Class 12"];

export default function Classes({ data, setPage }) {
  const [selectedClass, setSelectedClass] = useState("Class 9");
  const students = useMemo(() => data.students.filter(s => s.className === selectedClass), [data.students, selectedClass]);

  return <main className="page">
    <div className="page-heading"><div><p className="eyebrow">ACADEMIC MANAGEMENT</p><h1>Classes</h1><p>Manage students enrolled in Classes 9 to 12.</p></div></div>
    <div className="class-grid">
      {CLASS_NAMES.map((name, index) => {
        const count = data.students.filter(s => s.className === name).length;
        return <button key={name} className={`class-card ${selectedClass === name ? "selected" : ""}`} onClick={() => setSelectedClass(name)}>
          <span className="class-card-icon">{index + 9}</span><span><strong>{name}</strong><small>{count} {count === 1 ? "student" : "students"}</small></span><span className="class-arrow">›</span>
        </button>;
      })}
    </div>
    <section className="panel class-students-panel">
      <div className="panel-title-row"><div><h2>{selectedClass} Students</h2><p className="muted">Students assigned to {selectedClass}.</p></div><button className="primary-btn" onClick={() => setPage("Students")}>Manage students</button></div>
      {students.length ? <div className="table-wrap"><table><thead><tr><th>Student</th><th>Student ID</th><th>Phone</th><th>Joining date</th></tr></thead><tbody>
        {students.map(s => <tr key={s.id}><td><b>{s.name}</b><small>{s.email || ""}</small></td><td>{s.id}</td><td>{s.phone}</td><td>{s.joiningDate || "—"}</td></tr>)}
      </tbody></table></div> : <p className="empty">No students assigned to {selectedClass} yet. Add a student and choose this class.</p>}
    </section>
  </main>;
}
