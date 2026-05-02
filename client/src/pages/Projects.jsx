import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { Plus, Search, Folder, Calendar, Users, ArrowRight, Filter } from 'lucide-react';
import { fetchProjects } from '../store/slices/projectSlice';
import { fetchUsers } from '../store/slices/userSlice';
import { openProjectModal } from '../store/slices/uiSlice';
import AppLayout from '../components/layout/AppLayout';
import Badge from '../components/shared/Badge';
import Avatar from '../components/shared/Avatar';
import { SkeletonCard } from '../components/shared/Skeleton';
import ProjectModal from '../components/projects/ProjectModal';
import { formatDate, getStatusConfig, truncate } from '../utils/helpers';

const statusFilters = ['all', 'planning', 'active', 'on-hold', 'completed'];

const Projects = () => {
  const dispatch = useDispatch();
  const { projects, loading } = useSelector((s) => s.projects);
  const { projectModal } = useSelector((s) => s.ui);
  const { user } = useSelector((s) => s.auth);
  const isAdmin = user?.role === 'admin';

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    dispatch(fetchProjects());
    if (isAdmin) dispatch(fetchUsers());
  }, [dispatch, isAdmin]);

  const filtered = projects.filter((p) => {
    const matchSearch = p.title.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <AppLayout title="Projects">
      <div className="section-header">
        <div>
          <h2 className="page-title">Projects</h2>
          <p className="page-subtitle">{projects.length} project{projects.length !== 1 ? 's' : ''} total</p>
        </div>
        {isAdmin && (
          <button onClick={() => dispatch(openProjectModal())} className="btn-primary">
            <Plus size={16} /> New Project
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input pl-10"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {statusFilters.map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-2 text-xs font-medium rounded-lg capitalize transition-colors border ${
                statusFilter === s
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array(6).fill(0).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <Folder size={48} className="mx-auto text-slate-300 mb-3" />
          <p className="font-medium text-slate-600">No projects found</p>
          <p className="text-sm text-slate-400 mt-1">
            {isAdmin ? 'Create your first project to get started' : 'Ask an admin to add you to a project'}
          </p>
          {isAdmin && (
            <button onClick={() => dispatch(openProjectModal())} className="btn-primary mt-4">
              <Plus size={16} /> Create Project
            </button>
          )}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((project) => {
            const statusCfg = getStatusConfig(project.status);
            return (
              <div key={project._id} className="card-hover overflow-hidden">
                {/* Color bar */}
                <div className="h-1.5" style={{ backgroundColor: project.color }} />
                <div className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1 min-w-0 pr-2">
                      <Link
                        to={`/projects/${project._id}`}
                        className="text-base font-semibold text-slate-900 hover:text-indigo-600 transition-colors line-clamp-1"
                      >
                        {project.title}
                      </Link>
                    </div>
                    <span className={`badge ${statusCfg.color} flex-shrink-0`}>{statusCfg.label}</span>
                  </div>

                  <p className="text-sm text-slate-500 line-clamp-2 mb-4 min-h-[40px]">
                    {project.description || 'No description provided.'}
                  </p>

                  {/* Progress */}
                  <div className="mb-4">
                    <div className="flex justify-between text-xs text-slate-500 mb-1.5">
                      <span>Progress</span>
                      <span className="font-medium">{project.progress}%</span>
                    </div>
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{ width: `${project.progress}%`, backgroundColor: project.color }}
                      />
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <Users size={12} />
                        {project.members?.length || 0}
                      </span>
                      {project.deadline && (
                        <span className="flex items-center gap-1">
                          <Calendar size={12} />
                          {formatDate(project.deadline, 'MMM d')}
                        </span>
                      )}
                      <span>{project.taskCount} task{project.taskCount !== 1 ? 's' : ''}</span>
                    </div>

                    <div className="flex -space-x-2">
                      {project.members?.slice(0, 3).map((m) => (
                        <Avatar key={m._id} user={m} size="xs" />
                      ))}
                      {project.members?.length > 3 && (
                        <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-600 text-xs flex items-center justify-center ring-2 ring-white font-medium">
                          +{project.members.length - 3}
                        </div>
                      )}
                    </div>
                  </div>

                  <Link
                    to={`/projects/${project._id}`}
                    className="flex items-center gap-1.5 text-indigo-600 text-xs font-medium mt-4 hover:text-indigo-800 transition-colors"
                  >
                    View project <ArrowRight size={12} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Project Modal */}
      {projectModal.open && <ProjectModal />}
    </AppLayout>
  );
};

export default Projects;
