const Task = require('../models/Task');
const Project = require('../models/Project');
const User = require('../models/User');
const Activity = require('../models/Activity');

/**
 * @desc    Get dashboard statistics
 * @route   GET /api/dashboard/stats
 * @access  Private
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const isAdmin = req.user.role === 'admin';
    const userId = req.user._id;

    let projectQuery = isAdmin ? {} : { members: userId };
    let taskQuery = {};

    const userProjects = await Project.find(projectQuery).select('_id');
    const projectIds = userProjects.map((p) => p._id);

    if (!isAdmin) {
      taskQuery.project = { $in: projectIds };
    }

    const now = new Date();

    const [
      totalProjects,
      totalTasks,
      completedTasks,
      pendingTasks,
      inProgressTasks,
      overdueTasks,
      myTasks,
      totalUsers,
    ] = await Promise.all([
      Project.countDocuments(projectQuery),
      Task.countDocuments(taskQuery),
      Task.countDocuments({ ...taskQuery, status: 'completed' }),
      Task.countDocuments({ ...taskQuery, status: 'pending' }),
      Task.countDocuments({ ...taskQuery, status: 'in-progress' }),
      Task.countDocuments({ ...taskQuery, status: { $ne: 'completed' }, dueDate: { $lt: now } }),
      Task.find({ assignedTo: userId, status: { $ne: 'completed' } })
        .populate('project', 'title color')
        .populate('assignedTo', 'name avatar')
        .sort({ dueDate: 1 })
        .limit(10),
      isAdmin ? User.countDocuments() : 0,
    ]);

    // Recent activity
    const recentActivity = await Activity.find(
      isAdmin ? {} : { project: { $in: projectIds } }
    )
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(15);

    // Project-wise task stats (for charts)
    const projectStats = await Promise.all(
      userProjects.slice(0, 6).map(async (project) => {
        const proj = await Project.findById(project._id).select('title color');
        const total = await Task.countDocuments({ project: project._id });
        const completed = await Task.countDocuments({ project: project._id, status: 'completed' });
        const inProgress = await Task.countDocuments({ project: project._id, status: 'in-progress' });
        const pending = await Task.countDocuments({ project: project._id, status: 'pending' });
        return {
          id: project._id,
          name: proj ? proj.title : 'Unknown',
          color: proj ? proj.color : '#6366f1',
          total,
          completed,
          inProgress,
          pending,
          progress: total === 0 ? 0 : Math.round((completed / total) * 100),
        };
      })
    );

    // Task status distribution for pie chart
    const taskStatusData = [
      { name: 'Completed', value: completedTasks, color: '#22c55e' },
      { name: 'In Progress', value: inProgressTasks, color: '#3b82f6' },
      { name: 'Pending', value: pendingTasks, color: '#f59e0b' },
      { name: 'Overdue', value: overdueTasks, color: '#ef4444' },
    ];

    res.json({
      success: true,
      stats: {
        totalProjects,
        totalTasks,
        completedTasks,
        pendingTasks,
        inProgressTasks,
        overdueTasks,
        totalUsers,
        myTasks,
        recentActivity,
        projectStats,
        taskStatusData,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats };
