import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Send, Paperclip, Calendar, User, Flag } from 'lucide-react';
import { addComment } from '../../store/slices/taskSlice';
import Modal from '../shared/Modal';
import Badge from '../shared/Badge';
import Avatar from '../shared/Avatar';
import { formatDate, formatRelative, getDueDateLabel } from '../../utils/helpers';

const TaskDetailModal = ({ task, onClose }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmitting(true);
    await dispatch(addComment({ id: task._id, text: comment }));
    setComment('');
    setSubmitting(false);
  };

  const dueLabel = getDueDateLabel(task.dueDate);

  return (
    <Modal isOpen={true} onClose={onClose} title="Task Details" size="lg">
      {/* Header info */}
      <div className="mb-5">
        <h3 className="text-lg font-bold text-slate-900 mb-2">{task.title}</h3>
        {task.description && (
          <p className="text-sm text-slate-500 leading-relaxed">{task.description}</p>
        )}
      </div>

      {/* Meta badges */}
      <div className="flex flex-wrap gap-3 mb-5 pb-5 border-b border-slate-100">
        <div className="flex items-center gap-2 bg-slate-50 rounded-xl px-3 py-2">
          <Flag size={13} className="text-slate-400" />
          <Badge type="priority" value={task.priority} />
        </div>
        <div className="flex items-center gap-2 bg-slate-50 rounded-xl px-3 py-2">
          <Badge type="status" value={task.status} />
        </div>
        {task.assignedTo && (
          <div className="flex items-center gap-2 bg-slate-50 rounded-xl px-3 py-2">
            <Avatar user={task.assignedTo} size="xs" />
            <span className="text-xs font-medium text-slate-700">{task.assignedTo.name}</span>
          </div>
        )}
        {dueLabel && (
          <div className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium ${dueLabel.color}`}>
            <Calendar size={13} />
            {dueLabel.label} ({formatDate(task.dueDate)})
          </div>
        )}
      </div>

      {/* Attachments */}
      {task.attachments?.length > 0 && (
        <div className="mb-5">
          <h4 className="text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
            <Paperclip size={14} /> Attachments ({task.attachments.length})
          </h4>
          <div className="flex flex-wrap gap-2">
            {task.attachments.map((att, i) => (
              <a
                key={i}
                href={att.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 rounded-lg border border-slate-200 text-xs text-indigo-600 hover:bg-indigo-50 transition-colors"
              >
                <Paperclip size={11} />
                {att.filename}
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Comments */}
      <div>
        <h4 className="text-sm font-semibold text-slate-700 mb-3">
          Comments ({task.comments?.length || 0})
        </h4>

        <div className="space-y-3 max-h-64 overflow-y-auto mb-4">
          {!task.comments?.length ? (
            <div className="text-center py-6 text-slate-400 text-sm">
              No comments yet. Be the first to comment!
            </div>
          ) : (
            task.comments.map((c) => (
              <div key={c._id} className="flex gap-3">
                <Avatar user={c.author} size="sm" className="flex-shrink-0 mt-0.5" />
                <div className="flex-1 bg-slate-50 rounded-2xl rounded-tl-sm px-4 py-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold text-slate-800">{c.author?.name}</span>
                    <span className="text-xs text-slate-400">{formatRelative(c.createdAt)}</span>
                  </div>
                  <p className="text-sm text-slate-600">{c.text}</p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Add comment form */}
        <form onSubmit={handleComment} className="flex gap-3">
          <Avatar user={user} size="sm" className="flex-shrink-0 mt-1" />
          <div className="flex-1 flex gap-2">
            <input
              type="text"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Add a comment..."
              className="input flex-1 py-2"
            />
            <button
              type="submit"
              disabled={!comment.trim() || submitting}
              className="btn-primary py-2 px-3"
            >
              {submitting ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Send size={15} />
              )}
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
};

export default TaskDetailModal;
