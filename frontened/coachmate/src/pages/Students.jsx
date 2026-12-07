import { useMemo, useState } from "react";

const emptyForm = {
  name: "", email: "", phone: "", address: "",
  joiningDate: new Date().toISOString().slice(0, 10),
  guardian: "", guardianPhone: ""
};

export default function Students({ data, setData, notify }) {
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const filtered = useMemo(() => data.students.filter(s =>
    `${s.name} ${s.id} ${s.phone}`.toLowerCase().includes(search.toLowerCase())
  ), [data.students, search]);

  function openAdd() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  }

  function openEdit(student) {
    setEditingId(student.id);
    setForm({ ...student });
    setShowForm(true);
  }

  function saveStudent(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) {
      notify?.("Name and phone number are required.", "error");
      return;
    }
    const duplicate = data.students.some(s =>
      s.id !== editingId && (s.phone === form.phone ||
        (form.email && s.email.toLowerCase() === form.email.toLowerCase()))
    );
    if (duplicate) {
      notify?.("A student with this phone number or email already exists.", "error");
      return;
    }

    let students;
    if (editingId) {
      students = data.students.map(s => s.id === editingId ? { ...s, ...form } : s);
    } else {
      const nextNumber = 1001 + Math.max(0, ...data.students.map(s =>
        Number(String(s.id).replace("CM", "")) - 1000
      ));
      students = [...data.students, { ...form, id: `CM${nextNumber}` }];
    }
    setData({ ...data, students });
    setShowForm(false);
    notify?.(editingId ? "Student updated." : "Student added successfully.");
  }

  function deleteStudent(student) {
    if (!window.confirm(`Delete ${student.name}? This also removes their related records in this frontend demo.`)) return;
    setData({
      ...data,
      students: data.students.filter(s => s.id !== student.id),
      fees: data.fees.filter(f => f.studentId !== student.id),
      marks: data.marks.filter(m => m.studentId !== student.id),
      attendance: data.attendance.filter(a => a.studentId !== student.id)
    });
    notify?.("Student deleted.");
  }

  return <main className="page">
    <div className="page-heading">
      <div><p className="eyebrow">PEOPLE</p><h1>Students</h1>
        <p>Add, search and manage student information.</p></div>
      <button className="primary-btn" onClick={openAdd}>+ Add student</button>
    </div>

    <section className="panel">
      <div className="toolbar">
        <input aria-label="Search students" placeholder="Search by name, ID or phone..."
          value={search} onChange={e => setSearch(e.target.value)} />
        <span>{filtered.length} students</span>
      </div>
      <div className="table-wrap"><table>
        <thead><tr><th>Student</th><th>Student ID</th><th>Phone</th><th>Joining date</th><th>Guardian</th><th>Actions</th></tr></thead>
        <tbody>{filtered.map(s => <tr key={s.id}>
          <td><b>{s.name}</b><small>{s.email}</small></td>
          <td>{s.id}</td><td>{s.phone}</td><td>{s.joiningDate}</td>
          <td>{s.guardian || "—"}</td>
          <td className="actions"><button onClick={() => openEdit(s)}>Edit</button>
            <button className="danger" onClick={() => deleteStudent(s)}>Delete</button></td>
        </tr>)}</tbody>
      </table></div>
      {filtered.length === 0 && <p className="empty">No students found. Try another search or add a student.</p>}
    </section>

    {showForm && <div className="modal-backdrop">
      <section className="modal">
        <div className="modal-heading"><h2>{editingId ? "Edit student" : "Add student"}</h2>
          <button type="button" onClick={() => setShowForm(false)}>✕</button></div>
        <form onSubmit={saveStudent} className="form-grid">
          {[
            ["name", "Full name", "text"], ["email", "Email address", "email"],
            ["phone", "Phone number", "tel"], ["address", "Address", "text"],
            ["joiningDate", "Joining date", "date"], ["guardian", "Guardian name", "text"],
            ["guardianPhone", "Guardian contact", "tel"]
          ].map(([key, label, type]) => <label key={key}>{label}
            <input type={type} value={form[key] || ""} required={key === "name" || key === "phone"}
              onChange={e => setForm({ ...form, [key]: e.target.value })}/>
          </label>)}
          <div className="form-actions"><button type="button" onClick={() => setShowForm(false)}>Cancel</button>
            <button className="primary-btn">Save student</button></div>
        </form>
      </section>
    </div>}
  </main>;
}