import { useMemo, useState } from "react";

const paidAmount = fee => (fee?.payments || []).reduce((sum, p) => sum + Number(p.amount), 0);
const currency = value => `₹${Number(value || 0).toLocaleString("en-IN")}`;

export default function Fees({ data, setData, notify }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [showPayment, setShowPayment] = useState(false);
  const [studentId, setStudentId] = useState(data.students[0]?.id || "");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("UPI");
  const [feeStudent, setFeeStudent] = useState(null);
  const [totalFee, setTotalFee] = useState("");

  const rows = useMemo(() => data.students.map(student => {
    const fee = data.fees.find(f => f.studentId === student.id) || {
      studentId: student.id, total: 0, payments: []
    };
    const paid = paidAmount(fee);
    const pending = Math.max(0, Number(fee.total) - paid);
    const feeStatus = paid >= fee.total && fee.total > 0 ? "Paid" :
      paid > 0 ? "Partially Paid" : "Pending";
    return { ...student, fee, paid, pending, feeStatus };
  }).filter(row => `${row.name} ${row.id}`.toLowerCase().includes(search.toLowerCase()))
    .filter(row => status === "All" || row.feeStatus === status), [data, search, status]);

  function savePayment(e) {
    e.preventDefault();
    const value = Number(amount);
    const fee = data.fees.find(f => f.studentId === studentId) ||
      { studentId, total: 0, payments: [] };
    const pending = Number(fee.total) - paidAmount(fee);
    if (!Number.isFinite(value) || value <= 0 || value > pending) {
      notify?.(`Enter an amount greater than zero and no more than ${currency(Math.max(0, pending))}.`, "error");
      return;
    }
    const updatedFee = {
      ...fee,
      payments: [...fee.payments, {
        id: Date.now(), amount: value,
        date: new Date().toISOString().slice(0, 10), method
      }]
    };
    const fees = data.fees.some(f => f.studentId === studentId)
      ? data.fees.map(f => f.studentId === studentId ? updatedFee : f)
      : [...data.fees, updatedFee];
    setData({ ...data, fees });
    setShowPayment(false); setAmount("");
    notify?.("Payment recorded successfully.");
  }

  function saveTotalFee(e) {
    e.preventDefault();
    const value = Number(totalFee);
    const oldFee = data.fees.find(f => f.studentId === feeStudent.id) ||
      { studentId: feeStudent.id, total: 0, payments: [] };
    if (value < paidAmount(oldFee) || value < 0) {
      notify?.("Total fee cannot be less than the amount already paid.", "error");
      return;
    }
    const updated = { ...oldFee, total: value };
    const fees = data.fees.some(f => f.studentId === feeStudent.id)
      ? data.fees.map(f => f.studentId === feeStudent.id ? updated : f)
      : [...data.fees, updated];
    setData({ ...data, fees }); setFeeStudent(null);
    notify?.("Total fee updated.");
  }

  return <main className="page">
    <div className="page-heading"><div><p className="eyebrow">FINANCE</p>
      <h1>Fee management</h1><p>Manage fee amounts, payments and pending balances.</p></div>
      <button className="primary-btn" onClick={() => { setStudentId(data.students[0]?.id || ""); setShowPayment(true); }}>+ Record payment</button>
    </div>

    <section className="panel">
      <div className="toolbar">
        <input placeholder="Search student..." value={search} onChange={e => setSearch(e.target.value)}/>
        <select value={status} onChange={e => setStatus(e.target.value)}>
          <option>All</option><option>Paid</option><option>Partially Paid</option><option>Pending</option>
        </select>
      </div>
      <div className="table-wrap"><table>
        <thead><tr><th>Student</th><th>Total fee</th><th>Paid</th><th>Pending</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>{rows.map(row => <tr key={row.id}>
          <td><b>{row.name}</b><small>{row.id}</small></td>
          <td>{currency(row.fee.total)}</td><td>{currency(row.paid)}</td><td>{currency(row.pending)}</td>
          <td><span className={`status ${row.feeStatus === "Paid" ? "paid" : row.feeStatus === "Pending" ? "pending" : "partial"}`}>{row.feeStatus}</span></td>
          <td className="actions"><button onClick={() => { setFeeStudent(row); setTotalFee(row.fee.total); }}>Set fee</button>
            <button onClick={() => { setStudentId(row.id); setShowPayment(true); }}>Pay</button></td>
        </tr>)}</tbody>
      </table></div>
      {rows.length === 0 && <p className="empty">No fee records match your search.</p>}
    </section>

    {showPayment && <div className="modal-backdrop"><section className="modal">
      <div className="modal-heading"><h2>Record payment</h2><button onClick={() => setShowPayment(false)}>✕</button></div>
      <form className="form-stack" onSubmit={savePayment}>
        <label>Student<select value={studentId} onChange={e => setStudentId(e.target.value)} required>
          {data.students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.id})</option>)}</select></label>
        <label>Amount (₹)<input type="number" min="1" value={amount} onChange={e => setAmount(e.target.value)} required/></label>
        <label>Payment method<select value={method} onChange={e => setMethod(e.target.value)}>
          <option>UPI</option><option>Cash</option><option>Bank transfer</option><option>Card</option>
        </select></label>
        <div className="form-actions"><button type="button" onClick={() => setShowPayment(false)}>Cancel</button><button className="primary-btn">Save payment</button></div>
      </form>
    </section></div>}

    {feeStudent && <div className="modal-backdrop"><section className="modal">
      <div className="modal-heading"><h2>Set total fee</h2><button onClick={() => setFeeStudent(null)}>✕</button></div>
      <form className="form-stack" onSubmit={saveTotalFee}>
        <label>{feeStudent.name} — total fee (₹)<input type="number" min="0" value={totalFee} onChange={e => setTotalFee(e.target.value)} required/></label>
        <div className="form-actions"><button type="button" onClick={() => setFeeStudent(null)}>Cancel</button><button className="primary-btn">Save fee</button></div>
      </form>
    </section></div>}
  </main>;
}