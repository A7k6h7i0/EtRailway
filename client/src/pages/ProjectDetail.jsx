import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ArrowLeft, Edit2, Trash2, Plus, Users, Calendar, CheckCircle2,
  Clock, AlertTriangle, MoreVertical,
} from 'lucide-react';
import { fetchProject } from '../store/slices/projectSlice';
import { deleteProject, updateProject } from '../store/slices/projectSlice';
import { openTaskModal, openProjectModal } from '../store/slices/uiSlice';
import { fetchUsers } from '../store/slices/userSlice';
import AppLayout from '../components/layout/AppLayout';
import Badge from '../components/shared/Badge';
import Avatar from '../components/shared/Avatar';
import TaskModal from '../components/tasks/TaskModal';
import ProjectModal from '../components/projects/ProjectModal';
import KanbanBoard from '../components/tasks/KanbanBoard';
import { formatDate, getStatusConfig } from '../utils/helpers';
import toast from 'react-hot-toast';

const ProjectDetail = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentProject, loading } = useSelector((s) => s.projects);
  const { taskModal, projectModal } = useSelector((s) => s.ui);
  const { user } = useSelector((s) => s.auth);
  const isAdmin = user?.role === 'admin';
  const [view, setView] = useState('kanban'); // 'kanban' | 'list'
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    dispatch(fetchProject(id));
    if (isAdmin) dispatch(fetchUsers());
  }, [dispatch, id, isAdmin]);

  const handleDelete = async () => {
    if (!window.confirm(`Delete project "${currentProject?.title}"? All tasks will be permanently removed.`)) return;
    setDeleteLoading(true);
    const res = await dispatch(deleteProject(id));
    if (res.meta.requestStatus === 'fulfilled') navigate('/projects');
    setDeleteLoading(false);
  };

  if (loading || !currentProject) {
    return (
      <AppLayout title="Project">
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
        </div>
      </AppLayout>
    );
  }

  const statusCfg = getStatusConfig(currentProject.status);

  return (
    <AppLayout title={currentProject.title}>
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => navigate('/projects')}
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-4 transition-colors"
        >
          <ArrowLeft size={16} /> Back to Projects
        </button>

        <div className="card p-6">
          <div className="flex flex-col md:flex-row md:items-start gap-4">
            {/* Color indicator */}
            <div
              className="w-12 h-12 rounded-2xl flex-shrink-0"
              style={{ backgroundColor: currentProject.color + '25', border: `2px solid ${currentProject.color}` }}
            >
              <div className="w-full h-full flex items-center justify-center">
                <div className="w-5 h-5 rounded-lg" style={{ backgroundColor: currentProject.color }} />
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-3 mb-2">
                <h2 className="text-xl font-bold text-slate-900">{currentProject.title}</h2>
                <span className={`badge ${statusCfg.color}`}>{statusCfg.label}</span>
              </div>
              <p className="text-slate-500 text-sm mb-4">{currentProject.description || 'No description.'}</p>

              <div className="flex flex-wrap gap-4 text-sm text-slate-500">
                <span className="flex items-center gap-1.5">
                  <Users size={14} className="text-indigo-500" />
                  {currentProject.members?.length || 0} members
                </span>
                {currentProject.deadline && (
                  <span className="flex items-center gap-1.5">
                    <Calendar size={14} className="text-indigo-500" />
                    Due {formatDate(currentProject.deadline)}
                  </span>
                )}
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-emerald-500" />
                  {currentProject.progress}% complete
                </span>
              </div>
            </div>

            {/* Actions */}
            {isAdmin && (
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => dispatch(openProjectModal(currentProject))}
                  className="btn-secondary"
                >
                  <Edit2 size={14} /> Edit
                </button>
                <button
                  onClick={handleDelete}
                  disabled={deleteLoading}
                  className="btn-danger"
                >
                  <Trash2 size={14} />
                  {deleteLoading ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            )}
          </div>

          {/* Progress bar */}
          <div className="mt-5">
            <div className="progress-bar h-2">
              <div
                className="h-full rounded-full transition-all duration-1000"
                style={{ width: `${currentProject.progress}%`, backgroundColor: currentProject.color }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Members row */}
      <div className="card p-4 mb-6">
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-slate-500">Team:</span>
          <div className="flex items-center gap-2 flex-wrap">
            {currentProject.members?.map((m) => (
              <div key={m._id} className="flex items-center gap-2 bg-slate-50 rounded-xl px-3 py-1.5">
                <Avatar user={m} size="xs" />
                <div>
                  <p className="text-xs font-medium text-slate-700">{m.name}</p>
                  <p className="text-xs text-slate-400 capitalize">{m.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tasks section */}
      <div className="section-header">
        <div className="flex items-center gap-3">
          <h3 className="text-lg font-semibold text-slate-900">Tasks</h3>
          <div className="flex gap-1 bg-slate-100 p-1 rounded-lg">
            <button
              onClick={() => setView('kanban')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${view === 'kanban' ? 'bg-white shadow text-slate-800' : 'text-slate-500'}`}
            >
              Kanban
            </button>
            <button
              onClick={() => setView('list')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${view === 'list' ? 'bg-white shadow text-slate-800' : 'text-slate-500'}`}
            >
              List
            </button>
          </div>
        </div>
        {isAdmin && (
          <button
            onClick={() => dispatch(openTaskModal({ projectId: id }))}
            className="btn-primary"
          >
            <Plus size={16} /> Add Task
          </button>
        )}
      </div>

      {/* Kanban / List View */}
      <KanbanBoard projectId={id} view={view} />

      {/* Modals */}
      {taskModal.open && <TaskModal projectId={id} members={currentProject.members} />}
      {projectModal.open && <ProjectModal />}
    </AppLayout>
  );
};

export default ProjectDetail;
