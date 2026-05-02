import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Plus, Search, Filter, X, ChevronDown } from 'lucide-react';
import { fetchTasks, setFilters, clearFilters } from '../store/slices/taskSlice';
import { fetchProjects } from '../store/slices/projectSlice';
import { fetchUsers } from '../store/slices/userSlice';
import { openTaskModal } from '../store/slices/uiSlice';
import AppLayout from '../components/layout/AppLayout';
import TaskTable from '../components/tasks/TaskTable';
import TaskModal from '../components/tasks/TaskModal';

const Tasks = () => {
  const dispatch = useDispatch();
  const { tasks, loading, filters } = useSelector((s) => s.tasks);
  const { taskModal } = useSelector((s) => s.ui);
  const { projects } = useSelector((s) => s.projects);
  const { user } = useSelector((s) => s.auth);
  const isAdmin = user?.role === 'admin';

  const [localSearch, setLocalSearch] = useState('');

  useEffect(() => {
    dispatch(fetchProjects());
    if (isAdmin) dispatch(fetchUsers());
  }, [dispatch, isAdmin]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      dispatch(fetchTasks({ ...filters, search: localSearch }));
    }, 300);
    return () => clearTimeout(timeout);
  }, [dispatch, filters, localSearch]);

  const hasActiveFilters = filters.status || filters.priority || filters.project || localSearch;

  return (
    <AppLayout title="Tasks">
      {/* Header */}
      <div className="section-header">
        <div>
          <h2 className="page-title">Tasks</h2>
          <p className="page-subtitle">{tasks.length} task{tasks.length !== 1 ? 's' : ''} found</p>
        </div>
        {isAdmin && (
          <button onClick={() => dispatch(openTaskModal({}))} className="btn-primary">
            <Plus size={16} /> New Task
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="card p-4 mb-6">
        <div className="flex flex-wrap gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-48">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className="input pl-10 py-2"
            />
          </div>

          {/* Status filter */}
          <select
            value={filters.status}
            onChange={(e) => dispatch(setFilters({ status: e.target.value }))}
            className="input py-2 w-auto min-w-36 cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>

          {/* Priority filter */}
          <select
            value={filters.priority}
            onChange={(e) => dispatch(setFilters({ priority: e.target.value }))}
            className="input py-2 w-auto min-w-36 cursor-pointer"
          >
            <option value="">All Priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          {/* Project filter */}
          <select
            value={filters.project}
            onChange={(e) => dispatch(setFilters({ project: e.target.value }))}
            className="input py-2 w-auto min-w-40 cursor-pointer"
          >
            <option value="">All Projects</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>{p.title}</option>
            ))}
          </select>

          {/* Clear filters */}
          {hasActiveFilters && (
            <button
              onClick={() => { dispatch(clearFilters()); setLocalSearch(''); }}
              className="btn-ghost text-red-500 hover:bg-red-50"
            >
              <X size={14} /> Clear
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <TaskTable tasks={tasks} loading={loading} />

      {/* Modal */}
      {taskModal.open && <TaskModal />}
    </AppLayout>
  );
};

export default Tasks;
