const express = require('express');
const app = express();
app.use(express.json());
const PORT = 3000;

// Simulación de base de datos en memoria
let tasks = [];
let nextId = 1;

// GET /tasks (opcionalmente filtra por estado)
app.get('/tasks', (req, res) => {
  const { status } = req.query;
  if (status) {
    return res.json(tasks.filter(t => t.status === status));
  }
  res.json(tasks);
});

// GET /tasks/summary
app.get('/tasks/summary', (req, res) => {
  const summary = { todo: 0, doing: 0, done: 0 };

  tasks.forEach(task => {
    if (summary[task.status] !== undefined) {
      summary[task.status]++;
    }
  });

  res.json(summary);
});

// GET /tasks/:id
app.get('/tasks/:id', (req, res) => {
  const task = tasks.find(t => t.id === parseInt(req.params.id));
  if (!task) return res.status(404).json({ message: '404 task not found' });
  res.json(task);
});

// POST /tasks
app.post('/tasks', (req, res) => {
  const { title, description } = req.body;
  if (!title) return res.status(400).json({ message: 'Title is required' });

  const newTask = {
    id: nextId++,
    title,
    description: description || '',
    status: 'todo'
  };
  tasks.push(newTask);
  res.status(201).json(newTask);
});

// PUT /tasks/:id
app.put('/tasks/:id', (req, res) => {
  const { title, description, status } = req.body;
  const task = tasks.find(t => t.id === parseInt(req.params.id));
  if (!task) return res.status(404).json({ message: '404 task not found' });

  task.title = title;
  task.description = description;
  task.status = status;
  res.json(task);
});

// PATCH /tasks/:id/status
app.patch('/tasks/:id/status', (req, res) => {
  const { status } = req.body;
  const validStatuses = ['todo', 'doing', 'done'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }

  const task = tasks.find(t => t.id === parseInt(req.params.id));
  if (!task) return res.status(404).json({ message: '404 task not found' });

  task.status = status;
  res.json(task);
});

// DELETE /tasks/:id
app.delete('/tasks/:id', (req, res) => {
  const taskIndex = tasks.findIndex(t => t.id === parseInt(req.params.id));
  if (taskIndex === -1) return res.status(404).json({ message: '404 task not found' });

  tasks.splice(taskIndex, 1);
  res.json({ message: 'Task deleted successfully' });
});


// Servidor
app.use(express.static('public'));
app.listen(PORT, () => console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`));
