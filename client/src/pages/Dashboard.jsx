import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  FolderKanban, CheckSquare, CheckCircle2, Clock, AlertTriangle,
  TrendingUp, ArrowRight, Activity, Users,
} from 'lucide-react';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
} from 'recharts';
import { fetchDashboardStats } from '../store/slices/dashboardSlice';
import AppLayout from '../components/layout/AppLayout';
import Avatar from '../components/shared/Avatar';
import Badge from '../components/shared/Badge';
import { SkeletonStat } from '../components/shared/Skeleton';
import { formatDate, formatRelative, getDueDateLabel } from '../utils/helpers';

const StatCard = ({ icon: Icon, label, value, color, sublabel, link }) => (
  <Link to={link || '#'} className="card-hover p-5 block">
    <div className="flex items-center justify-between mb-3">
      <span className="text-sm font-medium text-slate-500">{label}</span>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={18} />
      </div>
    </div>
    <div className="text-3xl font-extrabold text-slate-900 mb-1">{value ?? '—'}</div>
    {sublabel && <div className="text-xs text-slate-400">{sublabel}</div>}
  </Link>
);

const Dashboard = () => {
  const dispatch = useDispatch();
  const { stats, loading } = useSelector((s) => s.dashboard);
  const { user } = useSelector((s) => s.auth);

  useEffect(() => {
    dispatch(fetchDashboardStats());
  }, [dispatch]);

  const statCards = [
    { icon: FolderKanban, label: 'Total Projects', value: stats?.totalProjects, color: 'bg-indigo-100 text-indigo-600', link: '/projects' },
    { icon: CheckSquare, label: 'Total Tasks', value: stats?.totalTasks, color: 'bg-blue-100 text-blue-600', link: '/tasks' },
    { icon: CheckCircle2, label: 'Completed', value: stats?.completedTasks, color: 'bg-emerald-100 text-emerald-600', sublabel: stats ? `${Math.round((stats.completedTasks / Math.max(stats.totalTasks, 1)) * 100)}% completion rate` : '' },
    { icon: Clock, label: 'In Progress', value: stats?.inProgressTasks, color: 'bg-blue-100 text-blue-600' },
    { icon: AlertTriangle, label: 'Overdue', value: stats?.overdueTasks, color: 'bg-red-100 text-red-600' },
    ...(user?.role === 'admin' ? [{ icon: Users, label: 'Team Members', value: stats?.totalUsers, color: 'bg-purple-100 text-purple-600', link: '/team' }] : []),
  ];

  return (
    <AppLayout title="Dashboard">
      {/* Welcome banner */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-6 mb-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">Good morning, {user?.name?.split(' ')[0]}! 👋</h2>
            <p className="text-indigo-200 text-sm mt-1">
              {stats?.overdueTasks > 0
                ? `You have ${stats.overdueTasks} overdue task${stats.overdueTasks > 1 ? 's' : ''} that need attention.`
                : 'Everything looks great! Keep up the good work.'}
            </p>
          </div>
          <div className="hidden md:block">
            <Avatar user={user} size="xl" className="ring-4 ring-white/30" />
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
        {loading
          ? Array(6).fill(0).map((_, i) => <SkeletonStat key={i} />)
          : statCards.map((card) => <StatCard key={card.label} {...card} />)
        }
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        {/* Project Progress Bar Chart */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-900">Project Progress</h3>
            <Link to="/projects" className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          {stats?.projectStats?.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={stats.projectStats} barSize={18} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 40px rgba(0,0,0,0.1)' }} />
                <Legend iconType="circle" iconSize={8} />
                <Bar dataKey="completed" name="Completed" fill="#22c55e" radius={[4, 4, 0, 0]} />
                <Bar dataKey="inProgress" name="In Progress" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pending" name="Pending" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-52 flex items-center justify-center text-slate-400 text-sm">
              <div className="text-center">
                <TrendingUp size={40} className="mx-auto mb-2 opacity-30" />
                No project data yet
              </div>
            </div>
          )}
        </div>

        {/* Task Status Pie Chart */}
        <div className="card p-5">
          <h3 className="font-semibold text-slate-900 mb-4">Task Status Breakdown</h3>
          {stats?.taskStatusData && stats.totalTasks > 0 ? (
            <div className="flex items-center">
              <ResponsiveContainer width="60%" height={200}>
                <PieChart>
                  <Pie
                    data={stats.taskStatusData}
                    cx="50%" cy="50%"
                    innerRadius={55} outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {stats.taskStatusData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 40px rgba(0,0,0,0.1)' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-3">
                {stats.taskStatusData.map((d) => (
                  <div key={d.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: d.color }} />
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-slate-700">{d.name}</div>
                      <div className="text-lg font-bold text-slate-900">{d.value}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-52 flex items-center justify-center text-slate-400 text-sm">
              <div className="text-center">
                <CheckCircle2 size={40} className="mx-auto mb-2 opacity-30" />
                No tasks yet
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* My Tasks */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-900">My Assigned Tasks</h3>
            <Link to="/tasks" className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          {!stats?.myTasks?.length ? (
            <div className="text-center py-8 text-slate-400 text-sm">
              <CheckCircle2 size={32} className="mx-auto mb-2 opacity-30" />
              No tasks assigned to you
            </div>
          ) : (
            <div className="space-y-3">
              {stats.myTasks.map((task) => {
                const dueLabel = getDueDateLabel(task.dueDate);
                return (
                  <div key={task._id} className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{task.title}</p>
                      <p className="text-xs text-slate-400">{task.project?.title}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Badge type="priority" value={task.priority} />
                      {dueLabel && (
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${dueLabel.color}`}>
                          {dueLabel.label}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Activity size={16} className="text-indigo-600" />
            <h3 className="font-semibold text-slate-900">Recent Activity</h3>
          </div>
          {!stats?.recentActivity?.length ? (
            <div className="text-center py-8 text-slate-400 text-sm">
              <Activity size={32} className="mx-auto mb-2 opacity-30" />
              No recent activity
            </div>
          ) : (
            <div className="space-y-3">
              {stats.recentActivity.map((activity) => (
                <div key={activity._id} className="flex items-start gap-3">
                  <Avatar user={activity.user} size="xs" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-700">
                      <span className="font-medium">{activity.user?.name}</span>{' '}
                      <span className="text-slate-500">{activity.action}</span>
                    </p>
                    <p className="text-xs text-slate-400">{formatRelative(activity.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
};

export default Dashboard;
