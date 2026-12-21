import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { Users, IndianRupee, Award, CalendarCheck, ArrowRight } from 'lucide-react';
import api from '../api/axios';
import StatCard from '../components/StatCard';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/dashboard/summary')
      .then((res) => setSummary(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load dashboard summary'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-slate-200 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-80 bg-slate-200 rounded-xl" />
          <div className="h-80 bg-slate-200 rounded-xl" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-xl text-red-700">
        {error}
      </div>
    );
  }

  const chartData = {
    labels: summary.classPerformance.map((c) => `Class ${c.class_level}`),
    datasets: [
      {
        label: 'Average Marks (%)',
        data: summary.classPerformance.map((c) => c.avg_percent),
        backgroundColor: 'rgba(79, 70, 229, 0.85)',
        borderRadius: 6,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: { beginAtZero: true, max: 100, ticks: { callback: (v) => `${v}%` } },
    },
    plugins: {
      legend: { display: false },
    },
  };

  const badgeColors = {
    fee: 'bg-emerald-100 text-emerald-700',
    marks: 'bg-indigo-100 text-indigo-700',
    attendance: 'bg-amber-100 text-amber-700',
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard Overview</h1>
          <p className="text-sm text-slate-500">Live snapshot of students, fees, marks, and attendance</p>
        </div>
        <Link
          to="/students"
          className="inline-flex items-center gap-2 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium rounded-lg transition-colors self-start"
        >
          <span>Manage Students</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Students"
          value={summary.totalStudents}
          subtitle="Active across Classes 6–12"
          icon={Users}
          color="indigo"
        />
        <StatCard
          title="Fees Collected"
          value={`₹${summary.totalFeesCollected.toLocaleString('en-IN')}`}
          subtitle={`₹${summary.totalFeesPending.toLocaleString('en-IN')} pending`}
          icon={IndianRupee}
          color="emerald"
        />
        <StatCard
          title="Average Marks"
          value={`${summary.averageMarksPercent}%`}
          subtitle="Across all recorded tests"
          icon={Award}
          color="amber"
        />
        <StatCard
          title="Attendance Rate"
          value={`${summary.attendanceRatePercent}%`}
          subtitle="Overall class presence"
          icon={CalendarCheck}
          color="rose"
        />
      </div>

      {/* Chart + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Class-wise Average Performance</h2>
          <div className="h-72">
            {summary.classPerformance.length > 0 ? (
              <Bar data={chartData} options={chartOptions} />
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-slate-400">
                No marks recorded yet.
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Recent Activity</h2>
          <div className="space-y-3 overflow-y-auto max-h-72 pr-1">
            {summary.recentActivity.length === 0 ? (
              <p className="text-sm text-slate-400">No recent activity yet.</p>
            ) : (
              summary.recentActivity.map((item, idx) => (
                <div key={idx} className="flex items-start gap-3 pb-3 border-b border-slate-100 last:border-0">
                  <span
                    className={`px-2 py-0.5 rounded text-[11px] font-semibold uppercase shrink-0 mt-0.5 ${
                      badgeColors[item.type] || 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {item.type}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm text-slate-700 leading-snug">{item.description}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{item.activity_date?.slice(0, 10)}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
