const express = require('express');

const app = express();
app.use(express.json());

let nextId = 1;
const tasks = [];

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'pulseboard-cicd',
    version: process.env.APP_VERSION || '1.0.0',
    build: process.env.BUILD_NUMBER || 'local',
  });
});

app.get('/', (req, res) => {
  res.type('html').send('<h1>PulseBoard CI/CD</h1><p>Service is running.</p>');
});

app.get('/api/tasks', (req, res) => {
  const { status } = req.query;
  const allowed = ['open', 'done'];
  if (status && !allowed.includes(status)) {
    return res.status(400).json({ error: 'Invalid status filter' });
  }
  const filtered = status ? tasks.filter((t) => t.status === status) : tasks;
  res.json({ tasks: filtered });
});

app.post('/api/tasks', (req, res) => {
  const { title, type = 'task' } = req.body || {};
  if (typeof title !== 'string' || !title.trim() || title.trim().length > 120) {
    return res.status(400).json({ error: 'Title must be 1-120 characters' });
  }
  if (!['task', 'bug'].includes(type)) {
    return res.status(400).json({ error: 'Type must be task or bug' });
  }
  const task = { id: nextId++, title: title.trim(), type, status: 'open' };
  tasks.push(task);
  res.status(201).json(task);
});

app.patch('/api/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  const task = tasks.find((t) => t.id === id);
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }
  if (req.body.status !== undefined) {
    if (!['open', 'done'].includes(req.body.status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    task.status = req.body.status;
  }
  if (req.body.title !== undefined) {
    if (typeof req.body.title !== 'string' || !req.body.title.trim()) {
      return res.status(400).json({ error: 'Invalid title' });
    }
    task.title = req.body.title.trim();
  }
  if (req.body.type !== undefined) {
    if (!['task', 'bug'].includes(req.body.type)) {
      return res.status(400).json({ error: 'Invalid type' });
    }
    task.type = req.body.type;
  }
  res.json(task);
});

app.delete('/api/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  const idx = tasks.findIndex((t) => t.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }
  tasks.splice(idx, 1);
  res.status(204).send();
});

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Not found' });
});

if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`PulseBoard listening on port ${port}`);
  });
}

module.exports = app;