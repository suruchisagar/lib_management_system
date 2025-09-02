const express= require('express');
const pool = require('../db.js');
const rolesRouter= express.Router();

const{requireSuperAdmin, authenticate} = require('../middleware.js');


//roles
rolesRouter.get('/', authenticate, requireSuperAdmin, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM roles ORDER BY id');
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching roles:', err);
    res.status(500).json({ message: "Server error" });
  }
});

//Get specific role info by ID
rolesRouter.get('/:id', authenticate, requireSuperAdmin, async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('SELECT * FROM roles WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Role not found" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error fetching role:', err);
    res.status(500).json({ message: "Server error" });
  }
});

// Create new role (super admin only)
rolesRouter.post('/',authenticate, requireSuperAdmin, async (req, res) => {
  const { name, description } = req.body;
  console.log("the name is ****************:",name);
  if (!name) {
    return res.status(400).json({ message: "Role name is required" });
  }

  try {
    const result = await pool.query(
      'INSERT INTO roles (name, description) VALUES ($1, $2) RETURNING *',
      [name, description]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error creating role:', err);
    res.status(500).json({ message: "Server error" });
  }
});

//Update role details
rolesRouter.put('/:id',authenticate, requireSuperAdmin, async (req, res) => {
  const { id } = req.params;
  const { name, description } = req.body;

  try {
    // Build dynamic query based on provided fields
    const fields = [];
    const values = [];
    let index = 1;

    if (name) {
      fields.push(`name = $${index++}`);
      values.push(name);
    }
    if (description) {
      fields.push(`description = $${index++}`);
      values.push(description);
    }

    if (fields.length === 0) {
      return res.status(400).json({ message: "No fields provided for update" });
    }

    values.push(id); // Add id as the last parameter

    const query = `UPDATE roles SET ${fields.join(', ')} WHERE id = $${index} RETURNING *`;

    const result = await pool.query(query, values);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Role not found" });
    }

    res.json({ message: "Role updated successfully", role: result.rows[0] });
  } catch (err) {
    console.error('Error updating role:', err);
    res.status(500).json({ message: "Server error" });
  }
});

// Delete a role
rolesRouter.delete('/:id',authenticate, requireSuperAdmin, async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM roles WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Role not found" });
    }
    res.json({ message: "Role deleted successfully", role: result.rows[0] });
  } catch (err) {
    console.error('Error deleting role:', err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports= rolesRouter;
