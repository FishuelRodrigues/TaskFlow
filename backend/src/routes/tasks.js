const express = require('express');
const { query } = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

router.use(authMiddleware);

// Priority must be an integer in the range 1..5.
const isValidPriority = (value) => {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 && n <= 5;
};

// Create a task for the current user.
router.post('/', async (req, res) => {
  const { title, description, priority, status, deadline, category_id } = req.body || {};

  if (typeof title !== 'string' || !title.trim()) {
    return res.status(400).json({ error: 'Title is required' });
  }

  if (priority !== undefined && !isValidPriority(priority)) {
    return res.status(400).json({ error: 'Priority must be an integer between 1 and 5' });
  }

  try {
    const result = await query(
      `INSERT INTO tasks (user_id, category_id, title, description, priority, status, deadline)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        req.user.userId,
        category_id || null,
        title.trim(),
        description || null,
        priority || 2,
        status || 'pending',
        deadline || null,
      ]
    );

    return res.status(201).json({ task: result.rows[0] });
  } catch (err) {
    console.error('POST /api/tasks failed:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// List own tasks with pagination and optional filters.
router.get('/', async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);
  const offset = (page - 1) * limit;
  const status = req.query.status;

  let sql = 'SELECT * FROM tasks WHERE user_id = $1';
  const params = [req.user.userId];

  if (status) {
    params.push(status);
    sql += ` AND status = $${params.length}`;
  }

  // Free-text search across title and description (case-insensitive).
  if (req.query.q && req.query.q.trim()) {
    params.push(`%${req.query.q.trim()}%`);
    sql += ` AND (title ILIKE $${params.length} OR description ILIKE $${params.length})`;
  }

  if (req.query.overdue === 'true') {
    sql += ` AND deadline < NOW() AND status <> $${params.length + 1}`;
    params.push('done');
  }

  sql += ' ORDER BY deadline ASC NULLS LAST, id DESC';
  params.push(limit);
  sql += ` LIMIT $${params.length}`;
  params.push(offset);
  sql += ` OFFSET $${params.length}`;

  const result = await query(sql, params);
  return res.json({
    page,
    limit,
    tasks: result.rows,
  });
});

// Get a single task (must belong to the current user).
router.get('/:id', async (req, res) => {
  const result = await query(
    'SELECT * FROM tasks WHERE id = $1 AND user_id = $2',
    [req.params.id, req.user.userId]
  );

  if (result.rowCount === 0) {
    return res.status(404).json({ error: 'Task not found' });
  }

  return res.json({ task: result.rows[0] });
});

// Update a task.
router.put('/:id', async (req, res) => {
  const { title, description, priority, status, deadline, category_id } = req.body || {};

  const fields = [];
  const params = [];

  const assign = (column, value) => {
    params.push(value);
    fields.push(`${column} = $${params.length}`);
  };

  if (title !== undefined) {
    if (typeof title !== 'string' || !title.trim() || title.trim().length > 200) {
      return res.status(400).json({ error: 'Title must contain 1 to 200 characters' });
    }
    // Unicode text, including Cyrillic, is supported.
    assign('title', title.trim());
  }
  if (description !== undefined) assign('description', description);
  if (priority !== undefined) {
    if (!isValidPriority(priority)) {
      return res.status(400).json({ error: 'Priority must be an integer between 1 and 5' });
    }
    assign('priority', priority);
  }
  if (status !== undefined) {
    if (!['pending', 'done'].includes(status)) {
      return res.status(400).json({ error: 'Status must be pending or done' });
    }
    assign('status', status);
  }
  if (deadline !== undefined) assign('deadline', deadline);
  if (category_id !== undefined) assign('category_id', category_id);

  if (fields.length === 0) {
    return res.status(400).json({ error: 'No fields to update' });
  }

  assign('updated_at', new Date());

  const setClause = fields.join(', ');
  // Task id and owner are passed as parameters; the user_id condition
  // prevents both SQL injection and IDOR (updating someone else's task).
  params.push(req.params.id, req.user.userId);
  try {
    const result = await query(
      `UPDATE tasks SET ${setClause} WHERE id = $${params.length - 1} AND user_id = $${params.length} RETURNING *`,
      params
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    return res.json({ task: result.rows[0] });
  } catch (err) {
    console.error(`PUT /api/tasks/${req.params.id} failed:`, err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete a task.
router.delete('/:id', async (req, res) => {
  const result = await query(
    'DELETE FROM tasks WHERE id = $1 AND user_id = $2 RETURNING id',
    [req.params.id, req.user.userId]
  );

  if (result.rowCount === 0) {
    return res.status(404).json({ error: 'Task not found' });
  }

  return res.status(204).send();
});

module.exports = router;
