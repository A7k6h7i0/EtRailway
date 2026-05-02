import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { X, Calendar, User, Flag, AlignLeft, FolderKanban } from 'lucide-react';
import { createTask, updateTask } from '../../store/slices/taskSlice';
import { closeTaskModal } from '../../store/slices/uiSlice';
import { fetchProjects } from '../../store/slices/projectSlice';
import Modal from '../shared/Modal';

const TaskModal = ({ projectId, members }) => {
  const dispatch = useDispatch();
  const { taskModal } = useSelector((s) => s.ui);
  const { projects } = useSelector((s) => s.projects);
  const { users } = useSelector((s) => s.users);
  const { user } = useSelector((s) => s.auth);
  const isAdmin = user?.role === 'admin';

  const task = taskModal.task;
  const isEdit = !!task;

  const [loading, setLoading] = useState(false);
  const [selectedProject, setSelectedProject] = useState(projectId || taskModal.projectId || '');

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: task
      ? {
          title: task.title,
          description: task.description,
          priority: task.priority,
          status: task.status,
          dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
          assignedTo: task.assignedTo?._id || '',
          project: task.project?._id || projectId || '',
        }
      : {
          title: '',
          description: '',
          priority: 'medium',
          status: 'pending',
          dueDate: '',
          assignedTo: '',
          project: projectId || taskModal.projectId || '',
        },
  });

  // Get members for the selected project
  const projectMembers = members || (
    selectedProject
      ? projects.find(p => p._id === selectedProject)?.members || []
      : users
  );

  const onSubmit = async (data) => {
    setLoading(true);
    const payload = {
      ...data,
      project: data.project || selectedProject,
      assignedTo: data.assignedTo || null,
      dueDate: data.dueDate || undefined,
    };

    let res;
    if (isEdit) {
      res = await dispatch(updateTask({ id: task._id, data: payload }));
    } else {
      res = await dispatch(createTask(payload));
    }

    if (res.meta.requestStatus === 'fulfilled') {
      dispatch(closeTaskModal());
      reset();
    }
    setLoading(false);
  };

  return (
    <Modal
      isOpen={true}
      onClose={() => dispatch(closeTaskModal())}
      title={isEdit ? 'Edit Task' : 'Create New Task'}
      size="md"
      footer={
        <>
          <button onClick={() => dispatch(closeTaskModal())} className="btn-secondary">Cancel</button>
          <button
            onClick={handleSubmit(onSubmit)}
            disabled={loading}
            className="btn-primary"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                {isEdit ? 'Saving...' : 'Creating...'}
              </span>
            ) : isEdit ? 'Save Changes' : 'Create Task'}
          </button>
        </>
      }
    >
      <form className="space-y-4">
        {/* Title */}
        <div>
          <label className="label">Task Title *</label>
          <input
            type="text"
            placeholder="What needs to be done?"
            className={`input ${errors.title ? 'input-error' : ''}`}
            {...register('title', { required: 'Title is required' })}
          />
          {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title.message}</p>}
        </div>

        {/* Description */}
        <div>
          <label className="label">Description</label>
          <div className="relative">
            <AlignLeft size={15} className="absolute left-3.5 top-3 text-slate-400" />
            <textarea
              placeholder="Add details about this task..."
              rows={3}
              className="input pl-10 resize-none"
              {...register('description')}
            />
          </div>
        </div>

        {/* Project (if no project context) */}
        {!projectId && !taskModal.projectId && (
          <div>
            <label className="label">Project *</label>
            <div className="relative">
              <FolderKanban size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <select
                className={`input pl-10 ${errors.project ? 'input-error' : ''}`}
                {...register('project', { required: 'Project is required' })}
                onChange={(e) => setSelectedProject(e.target.value)}
              >
                <option value="">Select a project</option>
                {projects.map((p) => (
                  <option key={p._id} value={p._id}>{p.title}</option>
                ))}
              </select>
            </div>
            {errors.project && <p className="text-xs text-red-500 mt-1">{errors.project.message}</p>}
          </div>
        )}

        {/* Priority & Status row */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Priority</label>
            <div className="relative">
              <Flag size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <select className="input pl-10" {...register('priority')}>
                <option value="low">🟢 Low</option>
                <option value="medium">🟡 Medium</option>
                <option value="high">🔴 High</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label">Status</label>
            <select className="input" {...register('status')}>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        {/* Due Date & Assignee */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Due Date</label>
            <div className="relative">
              <Calendar size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="date"
                className="input pl-10"
                {...register('dueDate')}
              />
            </div>
          </div>

          <div>
            <label className="label">Assign To</label>
            <div className="relative">
              <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <select className="input pl-10" {...register('assignedTo')}>
                <option value="">Unassigned</option>
                {(projectMembers || []).map((m) => (
                  <option key={m._id} value={m._id}>{m.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </form>
    </Modal>
  );
};

export default TaskModal;
