import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Search, Shield, User2, Mail, CheckSquare, FolderKanban, ChevronDown } from 'lucide-react';
import { fetchUsers, updateUserRole } from '../store/slices/userSlice';
import AppLayout from '../components/layout/AppLayout';
import Avatar from '../components/shared/Avatar';
import { SkeletonRow } from '../components/shared/Skeleton';
import { formatDate } from '../utils/helpers';

const Team = () => {
  const dispatch = useDispatch();
  const { users, loading } = useSelector((s) => s.users);
  const { user: currentUser } = useSelector((s) => s.auth);
  const isAdmin = currentUser?.role === 'admin';

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  useEffect(() => {
    dispatch(fetchUsers());
  }, [dispatch]);

  const filtered = users.filter((u) => {
    const matchSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === 'all' || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const handleRoleChange = async (userId, newRole) => {
    if (userId === currentUser._id) return;
    await dispatch(updateUserRole({ id: userId, role: newRole }));
  };

  return (
    <AppLayout title="Team">
      <div className="section-header">
        <div>
          <h2 className="page-title">Team Members</h2>
          <p className="page-subtitle">{users.length} member{users.length !== 1 ? 's' : ''} in your team</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input pl-10"
          />
        </div>
        <div className="flex gap-2">
          {['all', 'admin', 'member'].map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-2 text-xs font-medium rounded-lg capitalize transition-colors border ${
                roleFilter === r
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
              }`}
            >
              {r === 'all' ? 'All Roles' : r === 'admin' ? '👑 Admin' : '👤 Member'}
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Members', value: users.length, color: 'bg-indigo-50 text-indigo-600' },
          { label: 'Admins', value: users.filter(u => u.role === 'admin').length, color: 'bg-purple-50 text-purple-600' },
          { label: 'Members', value: users.filter(u => u.role === 'member').length, color: 'bg-blue-50 text-blue-600' },
          { label: 'Active', value: users.filter(u => u.isActive !== false).length, color: 'bg-emerald-50 text-emerald-600' },
        ].map((s) => (
          <div key={s.label} className={`rounded-2xl p-4 ${s.color}`}>
            <div className="text-2xl font-bold">{s.value}</div>
            <div className="text-sm opacity-75">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Member</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Role</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Tasks</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Projects</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Joined</th>
                {isAdmin && <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array(5).fill(0).map((_, i) => <SkeletonRow key={i} />)
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 6 : 5} className="px-4 py-12 text-center text-slate-400">
                    No members found
                  </td>
                </tr>
              ) : (
                filtered.map((member) => (
                  <tr key={member._id} className="table-row">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar user={member} size="md" />
                        <div>
                          <p className="font-medium text-slate-900 text-sm">
                            {member.name}
                            {member._id === currentUser._id && (
                              <span className="ml-2 text-xs text-indigo-600 font-normal">(You)</span>
                            )}
                          </p>
                          <p className="text-xs text-slate-400 flex items-center gap-1">
                            <Mail size={10} /> {member.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`badge ${member.role === 'admin' ? 'badge-purple' : 'badge-blue'}`}>
                        {member.role === 'admin' ? '👑 Admin' : '👤 Member'}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-sm">
                        <span className="font-medium text-slate-800">{member.taskCount || 0}</span>
                        <span className="text-slate-400"> total</span>
                        {member.completedCount > 0 && (
                          <span className="text-emerald-600 text-xs ml-1">({member.completedCount} done)</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-sm text-slate-600">{member.projectCount || 0}</span>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-xs text-slate-400">{formatDate(member.createdAt)}</span>
                    </td>
                    {isAdmin && (
                      <td className="px-4 py-4">
                        {member._id !== currentUser._id ? (
                          <select
                            value={member.role}
                            onChange={(e) => handleRoleChange(member._id, e.target.value)}
                            className="input py-1 text-xs w-auto min-w-28 cursor-pointer"
                          >
                            <option value="member">Member</option>
                            <option value="admin">Admin</option>
                          </select>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AppLayout>
  );
};

export default Team;
