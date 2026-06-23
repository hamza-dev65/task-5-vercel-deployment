const express = require('express');
const cors = require('cors');
const data = require('./data.cjs');

const app = express();
app.use(cors());
app.use(express.json());

// ---- Interns ----

app.get('/api/interns', (req, res) => {
  res.json(data.getInterns());
});

app.get('/api/interns/:id', (req, res) => {
  const intern = data.getIntern(req.params.id);
  if (!intern) return res.status(404).json({ error: 'Not found' });
  res.json(intern);
});

app.post('/api/interns', (req, res) => {
  const intern = data.createIntern(req.body);
  res.status(201).json(intern);
});

app.put('/api/interns/:id', (req, res) => {
  const intern = data.updateIntern(req.params.id, req.body);
  if (!intern) return res.status(404).json({ error: 'Not found' });
  res.json(intern);
});

app.delete('/api/interns/:id', (req, res) => {
  data.deleteIntern(req.params.id);
  res.json({ message: 'Deleted' });
});

// ---- Tasks ----

app.get('/api/tasks', (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.intern) filter.intern = req.query.intern;
  res.json(data.getTasks(filter));
});

app.post('/api/tasks', (req, res) => {
  const task = data.createTask(req.body);
  res.status(201).json(task);
});

app.put('/api/tasks/:id', (req, res) => {
  const task = data.updateTask(req.params.id, req.body);
  if (!task) return res.status(404).json({ error: 'Not found' });
  res.json(task);
});

app.patch('/api/tasks/:id/status', (req, res) => {
  const { status } = req.body;
  const update = { status };
  if (status === 'completed') update.completedAt = new Date();
  if (status !== 'completed') update.completedAt = null;
  const task = data.updateTask(req.params.id, update);
  if (!task) return res.status(404).json({ error: 'Not found' });

  if (status === 'completed') {
    const intern = data.getIntern(task.assignedTo._id);
    data.createReminder({
      task: task._id,
      isAdmin: true,
      message: `${intern ? intern.name : 'An intern'} submitted task: "${task.title}"`,
    });
  }

  res.json(task);
});

app.delete('/api/tasks/:id', (req, res) => {
  data.deleteTask(req.params.id);
  res.json({ message: 'Deleted' });
});

app.get('/api/tasks/stats', (req, res) => {
  res.json(data.getStats());
});

// ---- Reminders ----

app.get('/api/reminders', (req, res) => {
  const filter = {};
  if (req.query.intern) filter.intern = req.query.intern;
  if (req.query.admin) filter.admin = true;
  if (req.query.unread) filter.unread = true;
  res.json(data.getReminders(filter));
});

app.patch('/api/reminders/:id/read', (req, res) => {
  const reminder = data.updateReminder(req.params.id, { read: true });
  if (!reminder) return res.status(404).json({ error: 'Not found' });
  res.json(reminder);
});

// ---- Health ----

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

module.exports = app;
