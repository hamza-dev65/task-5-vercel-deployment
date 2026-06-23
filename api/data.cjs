let nextId = 6;
let nextReminderId = 1;

let interns = [
  { _id: '1', name: 'Alice Johnson', email: 'alice@example.com', department: 'Engineering', createdAt: new Date('2026-06-01') },
  { _id: '2', name: 'Bob Smith', email: 'bob@example.com', department: 'Design', createdAt: new Date('2026-06-02') },
  { _id: '3', name: 'Charlie Brown', email: 'charlie@example.com', department: 'Marketing', createdAt: new Date('2026-06-03') },
];

let tasks = [
  { _id: '1', title: 'Setup development environment', description: 'Install tools and clone repositories', dueDate: new Date('2026-06-30'), priority: 'high', status: 'completed', assignedTo: '1', scheduledAt: null, completedAt: new Date('2026-06-22'), createdAt: new Date('2026-06-20') },
  { _id: '2', title: 'Design landing page mockup', description: 'Create Figma mockup for landing page', dueDate: new Date('2026-07-02'), priority: 'medium', status: 'in-progress', assignedTo: '2', scheduledAt: null, completedAt: null, createdAt: new Date('2026-06-21') },
  { _id: '3', title: 'Write API documentation', description: 'Document all REST endpoints with examples', dueDate: new Date('2026-07-05'), priority: 'low', status: 'pending', assignedTo: '1', scheduledAt: null, completedAt: null, createdAt: new Date('2026-06-22') },
  { _id: '4', title: 'Implement user authentication', description: 'Add JWT authentication to backend', dueDate: new Date('2026-06-18'), priority: 'high', status: 'pending', assignedTo: '3', scheduledAt: null, completedAt: null, createdAt: new Date('2026-06-15') },
  { _id: '5', title: 'CSS animation for home page', description: 'Add scroll-triggered animations', dueDate: new Date('2026-07-01'), priority: 'medium', status: 'scheduled', assignedTo: '2', scheduledAt: new Date(Date.now() + 120000), completedAt: null, createdAt: new Date('2026-06-23') },
];

let reminders = [];

function genId() { return String(nextId++); }
function genReminderId() { return String(nextReminderId++); }

function populateIntern(obj) {
  if (!obj) return obj;
  const intern = interns.find(i => i._id === obj.assignedTo);
  return { ...obj, assignedTo: intern ? { _id: intern._id, name: intern.name, email: intern.email } : null };
}

function populateTask(obj) {
  if (!obj) return obj;
  const task = tasks.find(t => t._id === obj.task);
  return { ...obj, task: task ? { _id: task._id, title: task.title, dueDate: task.dueDate } : null };
}

function getInterns() {
  return [...interns].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function getIntern(id) {
  return interns.find(i => i._id === id) || null;
}

function createIntern(data) {
  const intern = { _id: genId(), ...data, createdAt: new Date() };
  interns.push(intern);
  return intern;
}

function updateIntern(id, data) {
  const idx = interns.findIndex(i => i._id === id);
  if (idx === -1) return null;
  interns[idx] = { ...interns[idx], ...data };
  return interns[idx];
}

function deleteIntern(id) {
  const len = interns.length;
  interns = interns.filter(i => i._id !== id);
  tasks = tasks.filter(t => t.assignedTo !== id);
  reminders = reminders.filter(r => r.intern !== id);
  return interns.length < len;
}

function activateScheduledTasks() {
  const now = new Date();
  const activated = tasks.filter(t => t.status === 'scheduled' && t.scheduledAt && new Date(t.scheduledAt) <= now);
  for (const task of activated) {
    task.status = 'pending';
    task.scheduledAt = null;
    reminders.push({
      _id: genReminderId(),
      task: task._id,
      intern: task.assignedTo,
      isAdmin: false,
      message: `New task assigned: "${task.title}"`,
      read: false,
      sentAt: new Date(),
    });
  }
  return activated.length;
}

function getTasks(filter = {}) {
  activateScheduledTasks();
  let result = [...tasks];
  if (filter.status) result = result.filter(t => t.status === filter.status);
  if (filter.intern) result = result.filter(t => t.assignedTo === filter.intern);
  result.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  return result.map(populateIntern);
}

function createTask(data) {
  const task = {
    _id: genId(),
    title: data.title,
    description: data.description || '',
    dueDate: new Date(data.dueDate),
    priority: data.priority || 'medium',
    status: 'pending',
    assignedTo: data.assignedTo,
    scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : null,
    completedAt: null,
    createdAt: new Date(),
  };
  if (task.scheduledAt && task.scheduledAt > new Date()) {
    task.status = 'scheduled';
  }
  tasks.push(task);
  if (task.status !== 'scheduled') {
    reminders.push({
      _id: genReminderId(),
      task: task._id,
      intern: task.assignedTo,
      isAdmin: false,
      message: `New task assigned: "${task.title}"`,
      read: false,
      sentAt: new Date(),
    });
  }
  return populateIntern(task);
}

function getTask(id) {
  const task = tasks.find(t => t._id === id);
  return populateIntern(task);
}

function updateTask(id, data) {
  const idx = tasks.findIndex(t => t._id === id);
  if (idx === -1) return null;
  tasks[idx] = { ...tasks[idx], ...data };
  return populateIntern(tasks[idx]);
}

function deleteTask(id) {
  const idx = tasks.findIndex(t => t._id === id);
  if (idx === -1) return false;
  tasks.splice(idx, 1);
  reminders = reminders.filter(r => r.task !== id);
  return true;
}

function countTasks(filter = {}) {
  let result = [...tasks];
  if (filter.status) result = result.filter(t => t.status === filter.status);
  if (filter.dueDate) {
    if (filter.dueDate.$lt) result = result.filter(t => new Date(t.dueDate) < filter.dueDate.$lt);
    if (filter.dueDate.$gte) result = result.filter(t => new Date(t.dueDate) >= filter.dueDate.$gte);
    if (filter.dueDate.$lte) result = result.filter(t => new Date(t.dueDate) <= filter.dueDate.$lte);
  }
  if (filter.statusNe) result = result.filter(t => t.status !== filter.statusNe);
  if (filter.status && filter.$ne) {
    result = result.filter(t => t.status !== filter.$ne);
    delete filter.$ne;
  }
  return result.length;
}

function getStats() {
  activateScheduledTasks();
  const total = tasks.length;
  const completed = tasks.filter(t => t.status === 'completed').length;
  const now = new Date();
  const overdue = tasks.filter(t => new Date(t.dueDate) < now && t.status !== 'completed').length;
  const byStatus = {};
  for (const t of tasks) {
    byStatus[t.status] = (byStatus[t.status] || 0) + 1;
  }
  const byIntern = {};
  for (const t of tasks) {
    if (!byIntern[t.assignedTo]) {
      const intern = interns.find(i => i._id === t.assignedTo);
      byIntern[t.assignedTo] = { _id: t.assignedTo, name: intern ? intern.name : 'Unknown', total: 0, completed: 0 };
    }
    byIntern[t.assignedTo].total++;
    if (t.status === 'completed') byIntern[t.assignedTo].completed++;
  }
  return {
    total,
    completed,
    overdue,
    byStatus: Object.entries(byStatus).map(([key, value]) => ({ _id: key, count: value })),
    byIntern: Object.values(byIntern),
  };
}

function getReminders(filter = {}) {
  let result = [...reminders];
  if (filter.intern) result = result.filter(r => r.intern === filter.intern);
  if (filter.admin) result = result.filter(r => r.isAdmin === true);
  if (filter.unread) result = result.filter(r => !r.read);
  result.sort((a, b) => new Date(b.sentAt) - new Date(a.sentAt));
  return result.map(populateTask);
}

function createReminder(data) {
  const reminder = { _id: genReminderId(), ...data, read: false, sentAt: new Date() };
  reminders.push(reminder);
  return populateTask(reminder);
}

function updateReminder(id, data) {
  const idx = reminders.findIndex(r => r._id === id);
  if (idx === -1) return null;
  reminders[idx] = { ...reminders[idx], ...data };
  return populateTask(reminders[idx]);
}

function findReminder(filter) {
  let result = reminders;
  if (filter.task) result = result.filter(r => r.task === filter.task);
  if (filter.intern) result = result.filter(r => r.intern === filter.intern);
  if (filter.message && filter.message.$regex) {
    const re = new RegExp(filter.message.$regex, filter.message.$options || '');
    result = result.filter(r => re.test(r.message));
  }
  return result.length > 0 ? result[0] : null;
}

module.exports = {
  getInterns, getIntern, createIntern, updateIntern, deleteIntern,
  getTasks, getTask, createTask, updateTask, deleteTask,
  countTasks, getStats,
  getReminders, createReminder, updateReminder, findReminder,
  activateScheduledTasks,
};
