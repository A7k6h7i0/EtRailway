import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Edit2, Trash2, MessageSquare, Calendar, ChevronDown, AlertCircle } from 'lucide-react';
import { deleteTask, updateTask } from '../../store/slices/taskSlice';
import { openTaskModal } from '../../store/slices/uiSlice';
import Avatar from '../shared/Avatar';
import Badge from '../shared/Badge';
import TaskDetailModal from './TaskDetailModal';
import { SkeletonRow } from '../shared/Skeleton';
import { formatDate, getDueDateLabel, isOverdue } from '../../utils/helpers';

const TaskTable = ({ tasks, loading }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const isAdmin = user?.role === 'admin';
  const [selectedTask, setSelectedTask] = useState(null);

  const handleStatusChange = async (task, status) => {
    await dispatch(updateTask({ id: task._id, data: { status } }));
  };

  const handleDelete = async (task) => {
    if (!window.confirm(`Delete task "${task.title}"?`)) return;
    await dispatch(deleteTask(task._id));
  };

  if (loading) {
    return (
      <div className="card overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              {['Task', 'Project', 'Priority', 'Status', 'Assignee', 'Due Date', ''].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>{Array(6).fill(0).map((_, i) => <SkeletonRow key={i} />)}</tbody>
        </table>
      </div>
    );
  }

  if (!tasks.length) {
    return (
      <div className="card p-12 text-center">
        <MessageSquare size={40} className="mx-auto text-slate-300 mb-3" />
        <p className="font-medium text-slate-600">No tasks found</p>
        <p className="text-sm text-slate-400 mt-1">Try adjusting your filters</p>
      </div>
    );
  }

  return (
    <>
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                {['Task', 'Project', 'Priority', 'Status', 'Assignee', 'Due Date', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => {
                const dueLabel = getDueDateLabel(task.dueDate);
                const overdue = isOverdue(task.dueDate) && task.status !== 'completed';
                const canEdit = isAdmin || task.assignedTo?._id === user._id;

                return (
                  <tr
                    key={task._id}
                    className={`table-row cursor-pointer ${overdue ? 'bg-red-50/30' : ''}`}
                    onClick={() => setSelectedTask(task)}
                  >
                    <td className="px-4 py-3 max-w-xs">
                      <div className="flex items-center gap-2">
                        {overdue && <AlertCircle size={14} className="text-red-500 flex-shrink-0" />}
                        <span className="text-sm font-medium text-slate-800 truncate">{task.title}</span>
                      </div>
                      {task.description && (
                        <p className="text-xs text-slate-400 mt-0.5 truncate max-w-[200px]">{task.description}</p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {task.project?.color && (
                          <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: task.project.color }} />
                        )}
                        <span className="text-sm text-slate-600 truncate max-w-[120px]">{task.project?.title || '—'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge type="priority" value={task.priority} />
                    </td>
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      {canEdit ? (
                        <select
                          value={task.status}
                          onChange={(e) => handleStatusChange(task, e.target.value)}
                          className="text-xs border border-slate-200 rounded-lg px-2 py-1.5 bg-white cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-300"
                        >
                          <option value="pending">Pending</option>
                          <option value="in-progress">In Progress</option>
                          <option value="completed">Completed</option>
                        </select>
                      ) : (
                        <Badge type="status" value={task.status} />
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {task.assignedTo ? (
                        <div className="flex items-center gap-2">
                          <Avatar user={task.assignedTo} size="xs" />
                          <span className="text-xs text-slate-600">{task.assignedTo.name}</span>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">Unassigned</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {dueLabel ? (
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${dueLabel.color}`}>
                          {dueLabel.label}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">No date</span>
                      )}
                    </td>
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center gap-1">
                        {isAdmin && (
                          <>
                            <button
                              onClick={() => dispatch(openTaskModal({ task }))}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                              title="Edit"
                            >
                              <Edit2 size={13} />
                            </button>
                            <button
                              onClick={() => handleDelete(task)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                              title="Delete"
                            >
                              <Trash2 size={13} />
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => setSelectedTask(task)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                          title="View comments"
                        >
                          <MessageSquare size={13} />
                          {task.comments?.length > 0 && (
                            <span className="text-xs">{task.comments.length}</span>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Task Detail Modal */}
      {selectedTask && (
        <TaskDetailModal
          task={tasks.find(t => t._id === selectedTask._id) || selectedTask}
          onClose={() => setSelectedTask(null)}
        />
      )}
    </>
  );
};

export default TaskTable;
