const Project = require('../models/Project');
const Task = require('../models/Task');
const User = require('../models/User');
const Activity = require('../models/Activity');

/**
 * @desc    Get all projects (admin: all, member: assigned)
 * @route   GET /api/projects
 * @access  Private
 */
const getProjects = async (req, res, next) => {
  try {
    let query = {};

    if (req.user.role !== 'admin') {
      query = { members: req.user._id };
    }

    const projects = await Project.find(query)
      .populate('members', 'name email avatar role')
      .populate('createdBy', 'name email avatar')
      .sort({ createdAt: -1 });

    // Attach progress to each project
    const projectsWithProgress = await Promise.all(
      projects.map(async (project) => {
        const tasks = await Task.find({ project: project._id });
        const total = tasks.length;
        const completed = tasks.filter((t) => t.status === 'completed').length;
        const progress = total === 0 ? 0 : Math.round((completed / total) * 100);
        return { ...project.toObject(), progress, taskCount: total };
      })
    );

    res.json({ success: true, count: projects.length, projects: projectsWithProgress });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a project
 * @route   POST /api/projects
 * @access  Private/Admin
 */
const createProject = async (req, res, next) => {
  try {
    const { title, description, deadline, status, members, color, tags } = req.body;

    const project = await Project.create({
      title,
      description,
      deadline,
      status: status || 'planning',
      members: members || [],
      createdBy: req.user._id,
      color: color || '#6366f1',
      tags: tags || [],
    });

    const populated = await Project.findById(project._id)
      .populate('members', 'name email avatar role')
      .populate('createdBy', 'name email avatar');

    // Notify members
    if (members && members.length > 0) {
      await User.updateMany(
        { _id: { $in: members } },
        {
          $push: {
            notifications: {
              message: `You were added to project: ${title}`,
              type: 'general',
              link: `/projects/${project._id}`,
            },
          },
        }
      );
    }

    await Activity.create({
      user: req.user._id,
      action: `created project "${title}"`,
      entity: 'project',
      entityId: project._id,
      entityName: title,
      project: project._id,
    });

    res.status(201).json({ success: true, project: { ...populated.toObject(), progress: 0, taskCount: 0 } });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single project
 * @route   GET /api/projects/:id
 * @access  Private
 */
const getProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('members', 'name email avatar role bio')
      .populate('createdBy', 'name email avatar');

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    // Check access
    if (req.user.role !== 'admin' && !project.members.some((m) => m._id.toString() === req.user._id.toString())) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const tasks = await Task.find({ project: project._id })
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email')
      .populate('comments.author', 'name email avatar')
      .sort({ createdAt: -1 });

    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'completed').length;
    const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

    res.json({ success: true, project: { ...project.toObject(), progress, taskCount: total }, tasks });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update project
 * @route   PUT /api/projects/:id
 * @access  Private/Admin
 */
const updateProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const { title, description, deadline, status, members, color, tags } = req.body;

    const updated = await Project.findByIdAndUpdate(
      req.params.id,
      { title, description, deadline, status, members, color, tags },
      { new: true, runValidators: true }
    )
      .populate('members', 'name email avatar role')
      .populate('createdBy', 'name email avatar');

    await Activity.create({
      user: req.user._id,
      action: `updated project "${updated.title}"`,
      entity: 'project',
      entityId: project._id,
      entityName: updated.title,
      project: project._id,
    });

    const tasks = await Task.find({ project: project._id });
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'completed').length;
    const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

    res.json({ success: true, project: { ...updated.toObject(), progress, taskCount: total } });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete project
 * @route   DELETE /api/projects/:id
 * @access  Private/Admin
 */
const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    // Delete all tasks in this project
    await Task.deleteMany({ project: req.params.id });

    await project.deleteOne();

    await Activity.create({
      user: req.user._id,
      action: `deleted project "${project.title}"`,
      entity: 'project',
      entityId: project._id,
      entityName: project.title,
    });

    res.json({ success: true, message: 'Project deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProjects, createProject, getProject, updateProject, deleteProject };
