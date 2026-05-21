const express = require("express");
const router = express.Router();

const pool = require("../db/db");
const { v4: uuidv4 } = require("uuid");


// ADD CUSTOMER
router.post("/add", async (req, res) => {
  try {
    const { name, phone, email } = req.body;

    if (!name || !phone) {
      return res.status(400).json({
        success: false,
        error: "Name and phone are required",
      });
    }

    const id = uuidv4();

    const result = await pool.query(
      `
      INSERT INTO customers (id, name, phone, email)
      VALUES ($1, $2, $3, $4)
      RETURNING *
      `,
      [id, name.trim(), phone.trim(), email?.trim() || null]
    );

    res.json({
      success: true,
      customer: result.rows[0],
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});


// UPDATE CUSTOMER
router.put("/update/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, email } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        error: "Name is required"
      });
    }

    const result = await pool.query(
      `
      UPDATE customers
      SET name = $1,
          phone = $2,
          email = $3,
          updated_at = NOW()
      WHERE id = $4 AND deleted = false
      RETURNING *
      `,
      [name, phone, email || null, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: "Customer not found"
      });
    }

    res.json({
      success: true,
      customer: result.rows[0]
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});


// SOFT DELETE CUSTOMER
router.delete("/delete/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `
      UPDATE customers
      SET deleted = true,
          updated_at = NOW()
      WHERE id = $1 AND deleted = false
      RETURNING *
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: "Customer not found"
      });
    }

    res.json({
      success: true,
      message: "Customer deleted successfully",
      customer: result.rows[0]
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.put("/update/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone } = req.body;

    const result = await pool.query(
      `
      UPDATE customers
      SET name = $1,
          phone = $2
      WHERE id = $3
      RETURNING *
      `,
      [name, phone, id]
    );

    res.json({
      success: true,
      customer: result.rows[0],
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `
      SELECT id, name, phone, email, deleted
      FROM customers
      WHERE deleted = false
      ORDER BY name ASC
      `
    );

    res.json({
      success: true,
      customers: result.rows,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});
module.exports = router;