import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Plus, Calendar, MessageSquare, Paperclip, AlertCircle, Edit2, Trash2 } from 'lucide-react';
import { fetchTasks, updateTask, deleteTask } from '../../store/slices/taskSlice';
import { openTaskModal } from '../../store/slices/uiSlice';
import Avatar from '../shared/Avatar';
import Badge from '../shared/Badge';
import TaskDetailModal from './TaskDetailModal';
import { getDueDateLabel, getPriorityConfig } from '../../utils/helpers';

const COLUMNS = [
  { id: 'pending', title: 'Pending', color: 'bg-amber-400' },
  { id: 'in-progress', title: 'In Progress', color: 'bg-blue-500' },
  { id: 'completed', title: 'Completed', color: 'bg-emerald-500' },
];

const TaskCard = ({ task, index, onView, isAdmin, user, onEdit, onDelete }) => {
  const dueLabel = getDueDateLabel(task.dueDate);
  const priorityConfig = getPriorityConfig(task.priority);
  const canEdit = isAdmin || task.assignedTo?._id === user._id;

  return (
    <Draggable draggableId={task._id} index={index} isDragDisabled={!canEdit}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`bg-white rounded-xl border border-slate-100 p-4 mb-3 shadow-sm transition-shadow cursor-pointer
            ${snapshot.isDragging ? 'shadow-lg rotate-1 border-indigo-200' : 'hover:shadow-md hover:border-slate-200'}`}
          onClick={() => onView(task)}
        >
          {/* Priority dot + title */}
          <div className="flex items-start gap-2 mb-2">
            <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${priorityConfig.dot}`} />
            <p className="text-sm font-semibold text-slate-800 leading-snug flex-1">{task.title}</p>
          </div>

          {/* Description preview */}
          {task.description && (
            <p className="text-xs text-slate-400 mb-3 line-clamp-2 ml-4">{task.description}</p>
          )}

          {/* Due date */}
          {dueLabel && (
            <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium mb-3 ml-4 ${dueLabel.color}`}>
              <Calendar size={10} />
              {dueLabel.label}
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between ml-4">
            <div className="flex items-center gap-2">
              {task.assignedTo && <Avatar user={task.assignedTo} size="xs" />}
              {task.comments?.length > 0 && (
                <span className="flex items-center gap-1 text-xs text-slate-400">
                  <MessageSquare size={11} />
                  {task.comments.length}
                </span>
              )}
              {task.attachments?.length > 0 && (
                <span className="flex items-center gap-1 text-xs text-slate-400">
                  <Paperclip size={11} />
                  {task.attachments.length}
                </span>
              )}
            </div>
            {isAdmin && (
              <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => onEdit(task)}
                  className="p-1 rounded text-slate-300 hover:text-indigo-500 transition-colors"
                >
                  <Edit2 size={11} />
                </button>
                <button
                  onClick={() => onDelete(task)}
                  className="p-1 rounded text-slate-300 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={11} />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </Draggable>
  );
};

const KanbanBoard = ({ projectId, view }) => {
  const dispatch = useDispatch();
  const { tasks, loading } = useSelector((s) => s.tasks);
  const { user } = useSelector((s) => s.auth);
  const isAdmin = user?.role === 'admin';
  const [selectedTask, setSelectedTask] = useState(null);

  useEffect(() => {
    if (projectId) dispatch(fetchTasks({ project: projectId }));
  }, [dispatch, projectId]);

  const onDragEnd = async (result) => {
    if (!result.destination) return;
    const { draggableId, destination } = result;
    const task = tasks.find((t) => t._id === draggableId);
    if (!task || task.status === destination.droppableId) return;

    const canEdit = isAdmin || task.assignedTo?._id === user._id;
    if (!canEdit) return;

    await dispatch(updateTask({ id: draggableId, data: { status: destination.droppableId } }));
  };

  const handleDelete = async (task) => {
    if (!window.confirm(`Delete task "${task.title}"?`)) return;
    await dispatch(deleteTask(task._id));
  };

  // List view
  if (view === 'list') {
    const { TaskTable } = require('./TaskTable');
    return null; // TaskTable is rendered at parent level
  }

  return (
    <>
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {COLUMNS.map((col) => {
            const colTasks = tasks.filter((t) => t.status === col.id);

            return (
              <div key={col.id} className="kanban-col">
                {/* Column header */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className={`w-2.5 h-2.5 rounded-full ${col.color}`} />
                    <h4 className="text-sm font-semibold text-slate-700">{col.title}</h4>
                    <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-600 text-xs flex items-center justify-center font-medium">
                      {colTasks.length}
                    </span>
                  </div>
                  {isAdmin && (
                    <button
                      onClick={() => dispatch(openTaskModal({ projectId }))}
                      className="p-1 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                    >
                      <Plus size={15} />
                    </button>
                  )}
                </div>

                {/* Droppable */}
                <Droppable droppableId={col.id}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`min-h-16 transition-colors rounded-xl ${snapshot.isDraggingOver ? 'bg-indigo-50/50' : ''}`}
                    >
                      {loading ? (
                        Array(2).fill(0).map((_, i) => (
                          <div key={i} className="bg-white rounded-xl border border-slate-100 p-4 mb-3 animate-pulse">
                            <div className="h-4 bg-slate-200 rounded w-3/4 mb-2" />
                            <div className="h-3 bg-slate-100 rounded w-full mb-1" />
                            <div className="h-3 bg-slate-100 rounded w-2/3" />
                          </div>
                        ))
                      ) : colTasks.length === 0 ? (
                        <div className="text-center py-8 text-slate-400 text-xs">
                          Drop tasks here
                        </div>
                      ) : (
                        colTasks.map((task, idx) => (
                          <TaskCard
                            key={task._id}
                            task={task}
                            index={idx}
                            onView={setSelectedTask}
                            onEdit={(t) => dispatch(openTaskModal({ task: t, projectId }))}
                            onDelete={handleDelete}
                            isAdmin={isAdmin}
                            user={user}
                          />
                        ))
                      )}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            );
          })}
        </div>
      </DragDropContext>

      {selectedTask && (
        <TaskDetailModal
          task={tasks.find(t => t._id === selectedTask._id) || selectedTask}
          onClose={() => setSelectedTask(null)}
        />
      )}
    </>
  );
};

export default KanbanBoard;
