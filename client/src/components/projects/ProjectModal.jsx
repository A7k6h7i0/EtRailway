import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { fetchUsers } from '../../store/slices/userSlice';
import { createProject, updateProject } from '../../store/slices/projectSlice';
import { closeProjectModal } from '../../store/slices/uiSlice';
import Modal from '../shared/Modal';
import Avatar from '../shared/Avatar';

const PROJECT_COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#f97316',
  '#eab308', '#22c55e', '#06b6d4', '#3b82f6',
];

const ProjectModal = () => {
  const dispatch = useDispatch();
  const { projectModal } = useSelector((s) => s.ui);
  const { users } = useSelector((s) => s.users);
  const { user } = useSelector((s) => s.auth);

  const project = projectModal.project;
  const isEdit = !!project;
  const [loading, setLoading] = useState(false);
  const [selectedColor, setSelectedColor] = useState(project?.color || '#6366f1');
  const [selectedMembers, setSelectedMembers] = useState(
    project?.members?.map(m => m._id || m) || []
  );

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: project
      ? {
          title: project.title,
          description: project.description,
          deadline: project.deadline ? new Date(project.deadline).toISOString().split('T')[0] : '',
          status: project.status,
          tags: project.tags?.join(', ') || '',
        }
      : { title: '', description: '', deadline: '', status: 'planning', tags: '' },
  });

  const toggleMember = (memberId) => {
    setSelectedMembers((prev) =>
      prev.includes(memberId) ? prev.filter(id => id !== memberId) : [...prev, memberId]
    );
  };

  const onSubmit = async (data) => {
    setLoading(true);
    const payload = {
      ...data,
      color: selectedColor,
      members: selectedMembers,
      tags: data.tags ? data.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
    };

    let res;
    if (isEdit) {
      res = await dispatch(updateProject({ id: project._id, data: payload }));
    } else {
      res = await dispatch(createProject(payload));
    }

    if (res.meta.requestStatus === 'fulfilled') {
      dispatch(closeProjectModal());
    }
    setLoading(false);
  };

  return (
    <Modal
      isOpen={true}
      onClose={() => dispatch(closeProjectModal())}
      title={isEdit ? 'Edit Project' : 'Create New Project'}
      size="lg"
      footer={
        <>
          <button onClick={() => dispatch(closeProjectModal())} className="btn-secondary">Cancel</button>
          <button onClick={handleSubmit(onSubmit)} disabled={loading} className="btn-primary">
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                {isEdit ? 'Saving...' : 'Creating...'}
              </span>
            ) : isEdit ? 'Save Changes' : 'Create Project'}
          </button>
        </>
      }
    >
      <form className="space-y-5">
        {/* Title */}
        <div>
          <label className="label">Project Title *</label>
          <input
            type="text"
            placeholder="My awesome project"
            className={`input ${errors.title ? 'input-error' : ''}`}
            {...register('title', { required: 'Title is required' })}
          />
          {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title.message}</p>}
        </div>

        {/* Description */}
        <div>
          <label className="label">Description</label>
          <textarea
            placeholder="Describe what this project is about..."
            rows={3}
            className="input resize-none"
            {...register('description')}
          />
        </div>

        {/* Color picker */}
        <div>
          <label className="label">Project Color</label>
          <div className="flex gap-2 flex-wrap">
            {PROJECT_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setSelectedColor(color)}
                className={`w-8 h-8 rounded-full transition-transform ${selectedColor === color ? 'scale-125 ring-2 ring-offset-2 ring-slate-400' : 'hover:scale-110'}`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>

        {/* Status & Deadline */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Status</label>
            <select className="input" {...register('status')}>
              <option value="planning">Planning</option>
              <option value="active">Active</option>
              <option value="on-hold">On Hold</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <div>
            <label className="label">Deadline</label>
            <input type="date" className="input" {...register('deadline')} />
          </div>
        </div>

        {/* Tags */}
        <div>
          <label className="label">Tags <span className="text-slate-400 font-normal">(comma-separated)</span></label>
          <input
            type="text"
            placeholder="frontend, urgent, v2.0"
            className="input"
            {...register('tags')}
          />
        </div>

        {/* Team Members */}
        <div>
          <label className="label">Team Members</label>
          <div className="max-h-48 overflow-y-auto border border-slate-200 rounded-xl divide-y divide-slate-50">
            {users.filter(u => u._id !== user?._id).map((member) => (
              <label
                key={member._id}
                className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-slate-50 transition-colors"
              >
                <input
                  type="checkbox"
                  checked={selectedMembers.includes(member._id)}
                  onChange={() => toggleMember(member._id)}
                  className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
                />
                <Avatar user={member} size="sm" />
                <div>
                  <p className="text-sm font-medium text-slate-800">{member.name}</p>
                  <p className="text-xs text-slate-400 capitalize">{member.role}</p>
                </div>
              </label>
            ))}
            {users.filter(u => u._id !== user?._id).length === 0 && (
              <div className="px-4 py-6 text-center text-sm text-slate-400">
                No other team members found
              </div>
            )}
          </div>
          {selectedMembers.length > 0 && (
            <p className="text-xs text-indigo-600 mt-1.5">{selectedMembers.length} member{selectedMembers.length > 1 ? 's' : ''} selected</p>
          )}
        </div>
      </form>
    </Modal>
  );
};

export default ProjectModal;
