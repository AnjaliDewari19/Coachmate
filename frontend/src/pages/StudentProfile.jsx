import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';
import { ArrowLeft, Phone, AlertTriangle, IndianRupee, Award, CalendarCheck } from 'lucide-react';
import api from '../api/axios';
import { useTheme } from '../context/ThemeContext';
import StudentAvatar from '../components/StudentAvatar';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Tooltip, Legend);

export default function StudentProfile() {
  const { id } = useParams();
  const { isDark } = useTheme();
  const [profile, setProfile] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/students/${id}`)
      .then((res) => setProfile(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load student profile'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="p-8 text-center text-slate-500 dark:text-slate-400">Loading unified student profile...</div>;
  }

  if (error || !profile) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-xl text-red-700 dark:bg-red-950/60 dark:border-red-900 dark:text-red-300">
        {error || 'Student not found'}
      </div>
    );
  }

  const { student, feeSummary, feePayments, marks, subjectPerformance, attendanceSummary, attendance } = profile;
  const weakSubjects = subjectPerformance.filter((s) => s.avg_percent < 65);
  const tickColor = isDark ? '#94a3b8' : '#64748b';
  const gridColor = isDark ? 'rgba(148, 163, 184, 0.15)' : 'rgba(148, 163, 184, 0.25)';

  const subjectChartData = {
    labels: subjectPerformance.map((s) => s.subject),
    datasets: [
      {
        label: 'Average %',
        data: subjectPerformance.map((s) => s.avg_percent),
        backgroundColor: subjectPerformance.map((s) =>
          s.avg_percent < 65 ? 'rgba(239, 68, 68, 0.8)' : 'rgba(79, 70, 229, 0.85)'
        ),
        borderRadius: 6,
      },
    ],
  };

  const progressionChartData = {
    labels: marks.map((m) => `${m.test_name} (${m.subject})`),
    datasets: [
      {
        label: 'Score (%)',
        data: marks.map((m) => m.percentage),
        borderColor: isDark ? '#818cf8' : '#4f46e5',
        backgroundColor: isDark ? 'rgba(129, 140, 248, 0.2)' : 'rgba(79, 70, 229, 0.15)',
        tension: 0.3,
        fill: true,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: { ticks: { color: tickColor }, grid: { color: gridColor } },
      y: { beginAtZero: true, max: 100, ticks: { color: tickColor }, grid: { color: gridColor } },
    },
    plugins: { legend: { display: false } },
  };

  return (
    <div className="space-y-6">
      <Link to="/students" className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-brand-600 dark:hover:text-indigo-400">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Students</span>
      </Link>

      {/* Header Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <StudentAvatar
            src={student.profile_photo}
            name={student.full_name}
            size="xl"
            shape="rounded"
            className="shadow-sm"
          />
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{student.full_name}</h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                Class {student.class_level}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {student.roll_number}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-slate-500 dark:text-slate-400">
              {student.phone && (
                <span className="inline-flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5" /> Student: {student.phone}
                </span>
              )}
              {student.parent_phone && (
                <span className="inline-flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5" /> Parent: {student.parent_phone}
                </span>
              )}
              <span>Joined: {student.joined_date?.slice(0, 10)}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1">
              <IndianRupee className="w-3.5 h-3.5" /> Pending
            </p>
            <p className="text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5">
              ₹{feeSummary.pending_amount.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1">
              <Award className="w-3.5 h-3.5" /> Subjects
            </p>
            <p className="text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5">{subjectPerformance.length}</p>
          </div>
          <div className="px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1">
              <CalendarCheck className="w-3.5 h-3.5" /> Attendance
            </p>
            <p className="text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5">{attendanceSummary.attendance_rate}%</p>
          </div>
        </div>
      </div>

      {/* Weak Subjects Alert */}
      {weakSubjects.length > 0 && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 dark:bg-amber-950/50 dark:border-amber-900 flex items-start gap-3 text-sm text-amber-900 dark:text-amber-200">
          <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">Needs Extra Attention:</span>{' '}
            {weakSubjects.map((s) => `${s.subject} (${s.avg_percent}%)`).join(', ')}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
        {[
          { id: 'overview', label: 'Performance Charts' },
          { id: 'fees', label: `Fee History (${feePayments.length})` },
          { id: 'marks', label: `Marks Sheet (${marks.length})` },
          { id: 'attendance', label: `Absentee Sheet (${attendance.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
              activeTab === tab.id
                ? 'border-brand-600 text-brand-600 dark:text-indigo-400 dark:border-indigo-400'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-4">Subject-wise Average (%)</h2>
            <div className="h-64">
              {subjectPerformance.length > 0 ? (
                <Bar data={subjectChartData} options={chartOptions} />
              ) : (
                <div className="h-full flex items-center justify-center text-sm text-slate-400">
                  No marks recorded yet.
                </div>
              )}
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-4">Test-over-Test Progression</h2>
            <div className="h-64">
              {marks.length > 0 ? (
                <Line data={progressionChartData} options={chartOptions} />
              ) : (
                <div className="h-full flex items-center justify-center text-sm text-slate-400">
                  No test progression data yet.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'fees' && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="p-5 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex flex-wrap gap-6 text-sm text-slate-700 dark:text-slate-300">
            <div>Total Fee: <span className="font-bold text-slate-900 dark:text-slate-100">₹{feeSummary.total_fee.toLocaleString('en-IN')}</span></div>
            <div>Paid: <span className="font-bold text-emerald-700 dark:text-emerald-400">₹{feeSummary.paid_amount.toLocaleString('en-IN')}</span></div>
            <div>Pending: <span className="font-bold text-amber-700 dark:text-amber-400">₹{feeSummary.pending_amount.toLocaleString('en-IN')}</span></div>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
              <tr>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Amount Paid</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {feePayments.length === 0 ? (
                <tr><td colSpan={4} className="px-5 py-8 text-center text-slate-400">No payments recorded yet.</td></tr>
              ) : (
                feePayments.map((p) => (
                  <tr key={p.id}>
                    <td className="px-5 py-3">{p.payment_date?.slice(0, 10)}</td>
                    <td className="px-5 py-3 font-semibold text-slate-900 dark:text-slate-100">₹{p.amount_paid.toLocaleString('en-IN')}</td>
                    <td className="px-5 py-3">
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
                        {p.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-slate-500 dark:text-slate-400">{p.remarks || '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'marks' && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
              <tr>
                <th className="px-5 py-3">Test</th>
                <th className="px-5 py-3">Subject</th>
                <th className="px-5 py-3">Marks</th>
                <th className="px-5 py-3">Percentage</th>
                <th className="px-5 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {marks.length === 0 ? (
                <tr><td colSpan={5} className="px-5 py-8 text-center text-slate-400">No marks recorded yet.</td></tr>
              ) : (
                marks.map((m) => (
                  <tr key={m.id}>
                    <td className="px-5 py-3 font-medium text-slate-900 dark:text-slate-100">{m.test_name}</td>
                    <td className="px-5 py-3">{m.subject}</td>
                    <td className="px-5 py-3">{m.marks_obtained} / {m.max_marks}</td>
                    <td className="px-5 py-3 font-semibold text-slate-900 dark:text-slate-100">{m.percentage}%</td>
                    <td className="px-5 py-3 text-slate-500 dark:text-slate-400">{m.test_date?.slice(0, 10)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'attendance' && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="p-5 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex flex-wrap gap-6 text-sm text-slate-700 dark:text-slate-300">
            <div>Total Classes: <span className="font-bold text-slate-900 dark:text-slate-100">{attendanceSummary.total_classes}</span></div>
            <div>Present: <span className="font-bold text-emerald-700 dark:text-emerald-400">{attendanceSummary.present_count}</span></div>
            <div>Absent: <span className="font-bold text-rose-700 dark:text-rose-400">{attendanceSummary.absent_count}</span></div>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
              <tr>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Subject</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {attendance.length === 0 ? (
                <tr><td colSpan={3} className="px-5 py-8 text-center text-slate-400">No attendance records yet.</td></tr>
              ) : (
                attendance.map((a) => (
                  <tr key={a.id}>
                    <td className="px-5 py-3">{a.date?.slice(0, 10)}</td>
                    <td className="px-5 py-3">{a.subject}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          a.status === 'Present'
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                            : 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400'
                        }`}
                      >
                        {a.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
