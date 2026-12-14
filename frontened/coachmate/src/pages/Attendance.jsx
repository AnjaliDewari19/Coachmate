import { useMemo, useState } from "react";

export default function Attendance({ data, setData, notify }) {
  const today = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(today);
  const [subject, setSubject] = useState("General");
  const [filter, setFilter] = useState("All");

  const records = useMemo(() => data.students.map(student => {
    const saved = data.attendance.find(a =>
      a.studentId === student.id && a.date === date && a.subject === subject
    );
    return { ...student, status: saved?.status || "Not marked" };
  }).filter(student => filter === "All" || student.status === filter), [data, date, subject, filter]);

  function mark(studentId, status) {
    const exists = data.attendance.some(a =>
      a.studentId === studentId && a.date === date && a.subject === subject
    );
    const attendance = exists
      ? data.attendance.map(a => a.studentId === studentId && a.date === date && a.subject === subject
        ? { ...a, status } : a)
      : [...data.attendance, { id: Date.now() + Math.random(), studentId, date, subject, status }];
    setData({ ...data, attendance });
  }

  function markAll(status) {
    let attendance = [...data.attendance];
    data.students.forEach(student => {
      const index = attendance.findIndex(a =>
        a.studentId === student.id && a.date === date && a.subject === subject
      );
      if (index >= 0) attendance[index] = { ...attendance[index], status };
      else attendance.push({ id: Date.now() + Math.random(), studentId: student.id, date, subject, status });
    });
    setData({ ...data, attendance });
    notify?.(`All students marked ${status.toLowerCase()}.`);
  }

  const present = records.filter(r => r.status === "Present").length;
  const absent = records.filter(r => r.status === "Absent").length;

  return <main className="page">
    <div className="page-heading"><div><p className="eyebrow">DAILY RECORDS</p>
      <h1>Attendance</h1><p>Record and review student attendance by date and subject.</p></div>
    </div>
    <section className="panel">
      <div className="attendance-controls">
        <label>Date<input type="date" value={date} onChange={e => setDate(e.target.value)}/></label>
        <label>Subject<input value={subject} onChange={e => setSubject(e.target.value)} placeholder="e.g. Mathematics"/></label>
        <label>Show<select value={filter} onChange={e => setFilter(e.target.value)}>
          <option>All</option><option>Present</option><option>Absent</option><option>Not marked</option>
        </select></label>
      </div>
      <div className="attendance-summary">
        <span><b>{data.students.length}</b> Total students</span>
        <span className="present-text"><b>{present}</b> Present</span>
        <span className="absent-text"><b>{absent}</b> Absent</span>
      </div>
      <div className="table-wrap"><table>
        <thead><tr><th>Student</th><th>Student ID</th><th>Attendance status</th><th>Mark attendance</th></tr></thead>
        <tbody>{records.map(student => <tr key={student.id}>
          <td><b>{student.name}</b></td><td>{student.id}</td>
          <td><span className={`status ${student.status === "Present" ? "paid" : student.status === "Absent" ? "pending" : "partial"}`}>{student.status}</span></td>
          <td className="attendance-buttons">
            <button className={student.status === "Present" ? "selected-present" : ""} onClick={() => mark(student.id, "Present")}>Present</button>
            <button className={student.status === "Absent" ? "selected-absent" : ""} onClick={() => mark(student.id, "Absent")}>Absent</button>
          </td>
        </tr>)}</tbody>
      </table></div>
      {records.length === 0 && <p className="empty">No students match this filter.</p>}
      <div className="attendance-footer"><button onClick={() => markAll("Present")}>Mark all present</button>
        <button onClick={() => markAll("Absent")}>Mark all absent</button></div>
    </section>
  </main>;
}