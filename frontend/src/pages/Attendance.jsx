import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Check, X } from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';

const subjects = ['Mathematics', 'Science', 'Physics', 'Chemistry', 'Biology', 'English'];

export default function Attendance() {
  const [students, setStudents] = useState([]);
  const [records, setRecords] = useState([]);
  const [absentees, setAbsentees] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedClass, setSelectedClass] = useState('10');
  const [selectedSubject, setSelectedSubject] = useState('Mathematics');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
  const [statusMap, setStatusMap] = useState({});
  const [saving, setSaving] = useState(false);

  const { showToast } = useToast();

  const fetchData = async () => {
    setLoading(true);
    try {
      const [studentsRes, attRes] = await Promise.all([
        api.get('/students', { params: { class: selectedClass } }),
        api.get('/attendance', { params: { class: selectedClass } }),
      ]);
      setStudents(studentsRes.data);
      setRecords(attRes.data.records);
      setAbsentees(attRes.data.frequentAbsentees);

      const initial = {};
      studentsRes.data.forEach((s) => {
        initial[s.id] = 'Present';
      });
      setStatusMap(initial);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load attendance', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedClass]);

  const handleBulkSubmit = async (e) => {
    e.preventDefault();
    if (students.length === 0) return;

    setSaving(true);
    try {
      const payload = {
        subject: selectedSubject,
        date: selectedDate,
        records: students.map((s) => ({
          student_id: s.id,
          status: statusMap[s.id] || 'Present',
        })),
      };
      await api.post('/attendance', payload);
      showToast(`Attendance saved for Class ${selectedClass}`);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save attendance', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Absentee & Attendance Sheet</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Mark daily class-wise attendance and monitor frequent absentees</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bulk Marking Form */}
        <form onSubmit={handleBulkSubmit} className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-3 bg-slate-50 dark:bg-slate-800/60">
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-brand-500"
            >
              {[6, 7, 8, 9, 10, 11, 12].map((c) => (
                <option key={c} value={c}>Class {c}</option>
              ))}
            </select>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-brand-500"
            >
              {subjects.map((sub) => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-brand-500"
            />
            <button
              type="submit"
              disabled={saving || students.length === 0}
              className="ml-auto px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium rounded-lg disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Attendance'}
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {loading ? (
              <div className="p-8 text-center text-slate-400 text-sm">Loading class roster...</div>
            ) : students.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-sm">No students in Class {selectedClass}.</div>
            ) : (
              students.map((s) => {
                const isPresent = statusMap[s.id] !== 'Absent';
                return (
                  <div key={s.id} className="px-5 py-3.5 flex items-center justify-between">
                    <div>
                      <Link to={`/students/${s.id}`} className="font-semibold text-sm text-slate-900 dark:text-slate-100 hover:text-brand-600 dark:hover:text-indigo-400">
                        {s.full_name}
                      </Link>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{s.roll_number}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setStatusMap({ ...statusMap, [s.id]: 'Present' })}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                          isPresent
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" /> Present
                      </button>
                      <button
                        type="button"
                        onClick={() => setStatusMap({ ...statusMap, [s.id]: 'Absent' })}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                          !isPresent
                            ? 'bg-rose-600 text-white border-rose-600'
                            : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
                        }`}
                      >
                        <X className="w-3.5 h-3.5" /> Absent
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </form>

        {/* Frequent Absentees Highlight */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Frequent Absentees</h2>
          </div>
          <div className="space-y-3">
            {absentees.length === 0 ? (
              <p className="text-sm text-slate-400">No absences recorded yet.</p>
            ) : (
              absentees.map((a) => (
                <Link
                  key={a.student_id}
                  to={`/students/${a.student_id}`}
                  className="block p-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-rose-300 dark:hover:border-rose-500/50 hover:bg-rose-50/40 dark:hover:bg-rose-500/10 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-slate-900 dark:text-slate-100">{a.full_name}</span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400">
                      {a.absent_count} absent
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Class {a.class_level} • Attendance: {a.attendance_rate}%
                  </p>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Attendance Log */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Recent Class {selectedClass} Attendance Log</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
              <tr>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Student</th>
                <th className="px-5 py-3">Subject</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {records.slice(0, 20).map((r) => (
                <tr key={r.id}>
                  <td className="px-5 py-3">{r.date?.slice(0, 10)}</td>
                  <td className="px-5 py-3 font-medium text-slate-900 dark:text-slate-100">{r.full_name}</td>
                  <td className="px-5 py-3">{r.subject}</td>
                  <td className="px-5 py-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        r.status === 'Present'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                          : 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400'
                      }`}
                    >
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
