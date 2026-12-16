const express = require('express');
const { query } = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

router.use(authMiddleware);

// Create a category.
router.post('/', async (req, res) => {
  const { name } = req.body || {};

  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Category name is required' });
  }

  const result = await query(
    'INSERT INTO categories (user_id, name) VALUES ($1, $2) RETURNING *',
    [req.user.userId, name.trim()]
  );

  return res.status(201).json({ category: result.rows[0] });
});

// List own categories with task counts.
router.get('/', async (req, res) => {
  // NOTE: COUNT(t.id) ignores NULLs produced by LEFT JOIN for categories
  // without tasks, so the cast to int is safe here.
  const result = await query(
    `SELECT c.*, COUNT(t.id)::int AS task_count
     FROM categories c
     LEFT JOIN tasks t ON t.category_id = c.id
     WHERE c.user_id = $1
     GROUP BY c.id
     ORDER BY c.created_at ASC`,
    [req.user.userId]
  );

  return res.json({ categories: result.rows });
});

// Rename a category.
router.put('/:id', async (req, res) => {
  const { name } = req.body || {};

  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Category name is required' });
  }

  const check = await query(
    'SELECT id FROM categories WHERE id = $1 AND user_id = $2',
    [req.params.id, req.user.userId]
  );
  if (check.rowCount === 0) {
    return res.status(404).json({ error: 'Category not found' });
  }

  const result = await query(
    'UPDATE categories SET name = $1 WHERE id = $2 RETURNING *',
    [name.trim(), req.params.id]
  );

  return res.json({ category: result.rows[0] });
});

// Delete a category. Tasks that referenced it are detached automatically.
router.delete('/:id', async (req, res) => {
  const check = await query(
    'SELECT id FROM categories WHERE id = $1 AND user_id = $2',
    [req.params.id, req.user.userId]
  );
  if (check.rowCount === 0) {
    return res.status(404).json({ error: 'Category not found' });
  }

  // FK is ON DELETE SET NULL, so the tasks are detached automatically —
  // deleting them here would destroy user data.
  await query('DELETE FROM categories WHERE id = $1', [req.params.id]);

  return res.status(204).send();
});

module.exports = router;
