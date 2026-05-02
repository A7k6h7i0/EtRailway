const Task = require('../models/Task');
const Project = require('../models/Project');
const User = require('../models/User');
const Activity = require('../models/Activity');

/**
 * @desc    Get tasks (with filters)
 * @route   GET /api/tasks
 * @access  Private
 */
const getTasks = async (req, res, next) => {
  try {
    const { project, status, priority, assignedTo, search, page = 1, limit = 50 } = req.query;

    let query = {};

    // Non-admins can only see tasks in their projects
    if (req.user.role !== 'admin') {
      const userProjects = await Project.find({ members: req.user._id }).select('_id');
      query.project = { $in: userProjects.map((p) => p._id) };
    }

    if (project) query.project = project;
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (assignedTo) query.assignedTo = assignedTo;
    if (search) query.title = { $regex: search, $options: 'i' };

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const tasks = await Task.find(query)
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email')
      .populate('project', 'title color')
      .populate('comments.author', 'name email avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Task.countDocuments(query);

    res.json({ success: true, count: tasks.length, total, tasks });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create task
 * @route   POST /api/tasks
 * @access  Private/Admin
 */
const createTask = async (req, res, next) => {
  try {
    const { title, description, project, assignedTo, priority, dueDate, status } = req.body;

    // Verify project exists
    const proj = await Project.findById(project);
    if (!proj) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const task = await Task.create({
      title,
      description,
      project,
      assignedTo: assignedTo || null,
      priority: priority || 'medium',
      dueDate,
      status: status || 'pending',
      createdBy: req.user._id,
    });

    const populated = await Task.findById(task._id)
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email')
      .populate('project', 'title color')
      .populate('comments.author', 'name email avatar');

    // Notify assigned user
    if (assignedTo) {
      await User.findByIdAndUpdate(assignedTo, {
        $push: {
          notifications: {
            message: `You were assigned task: "${title}" in project "${proj.title}"`,
            type: 'task_assigned',
            link: `/projects/${project}`,
          },
        },
      });
    }

    await Activity.create({
      user: req.user._id,
      action: `created task "${title}"`,
      entity: 'task',
      entityId: task._id,
      entityName: title,
      project: project,
    });

    res.status(201).json({ success: true, task: populated });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update task
 * @route   PUT /api/tasks/:id
 * @access  Private
 */
const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id).populate('project', 'title members');
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const isAdmin = req.user.role === 'admin';
    const isAssigned = task.assignedTo && task.assignedTo.toString() === req.user._id.toString();

    // Members can only update status of their own tasks
    if (!isAdmin && !isAssigned) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const allowedFields = isAdmin
      ? ['title', 'description', 'assignedTo', 'priority', 'dueDate', 'status', 'project']
      : ['status'];

    const updateData = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updateData[field] = req.body[field];
    });

    // Handle new assignee notification
    if (req.body.assignedTo && req.body.assignedTo !== (task.assignedTo || '').toString()) {
      await User.findByIdAndUpdate(req.body.assignedTo, {
        $push: {
          notifications: {
            message: `You were assigned task: "${task.title}"`,
            type: 'task_assigned',
            link: `/projects/${task.project._id}`,
          },
        },
      });
    }

    const updated = await Task.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    })
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email')
      .populate('project', 'title color')
      .populate('comments.author', 'name email avatar');

    await Activity.create({
      user: req.user._id,
      action: `updated task "${updated.title}"${updateData.status ? ` → ${updateData.status}` : ''}`,
      entity: 'task',
      entityId: task._id,
      entityName: updated.title,
      project: task.project._id,
    });

    // Notify task creator if status changed
    if (updateData.status && task.createdBy.toString() !== req.user._id.toString()) {
      await User.findByIdAndUpdate(task.createdBy, {
        $push: {
          notifications: {
            message: `Task "${task.title}" status changed to ${updateData.status}`,
            type: 'status_updated',
            link: `/projects/${task.project._id}`,
          },
        },
      });
    }

    res.json({ success: true, task: updated });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete task
 * @route   DELETE /api/tasks/:id
 * @access  Private/Admin
 */
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    await task.deleteOne();

    await Activity.create({
      user: req.user._id,
      action: `deleted task "${task.title}"`,
      entity: 'task',
      entityId: task._id,
      entityName: task.title,
      project: task.project,
    });

    res.json({ success: true, message: 'Task deleted successfully' });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add comment to task
 * @route   POST /api/tasks/:id/comments
 * @access  Private
 */
const addComment = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    task.comments.push({ text: req.body.text, author: req.user._id });
    await task.save();

    const updated = await Task.findById(req.params.id)
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email')
      .populate('project', 'title color')
      .populate('comments.author', 'name email avatar');

    await Activity.create({
      user: req.user._id,
      action: `commented on task "${task.title}"`,
      entity: 'comment',
      entityId: task._id,
      entityName: task.title,
      project: task.project,
    });

    res.json({ success: true, task: updated });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Upload attachment to task
 * @route   POST /api/tasks/:id/attachments
 * @access  Private
 */
const uploadAttachment = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const attachment = {
      filename: req.file.originalname,
      url: `/uploads/${req.file.filename}`,
      uploadedAt: new Date(),
    };

    task.attachments.push(attachment);
    await task.save();

    res.json({ success: true, attachment });
  } catch (error) {
    next(error);
  }
};

module.exports = { getTasks, createTask, updateTask, deleteTask, addComment, uploadAttachment };
