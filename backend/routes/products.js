const express = require("express");
const router = express.Router();

const pool = require("../db/db");
const { v4: uuidv4 } = require("uuid");

// GET ALL PRODUCTS
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `
      SELECT id, name, price, stock, deleted
      FROM products
      WHERE deleted = false
      ORDER BY name ASC
      `
    );

    res.json({
      success: true,
      products: result.rows,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// ADD PRODUCT
router.post("/add", async (req, res) => {
  try {
    const { name, price, stock } = req.body;

    if (!name || Number(price) <= 0 || Number(stock) < 0) {
      return res.status(400).json({
        success: false,
        error: "Enter valid product details",
      });
    }

    const id = uuidv4();

    const result = await pool.query(
      `
      INSERT INTO products (id, name, price, stock)
      VALUES ($1, $2, $3, $4)
      RETURNING *
      `,
      [id, name, Number(price), Number(stock)]
    );

    res.json({
      success: true,
      product: result.rows[0],
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// UPDATE PRODUCT
router.put("/update/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name, price, stock } = req.body;

    if (!name || Number(price) <= 0 || Number(stock) < 0) {
      return res.status(400).json({
        success: false,
        error: "Enter valid product details",
      });
    }

    const result = await pool.query(
      `
      UPDATE products
      SET name = $1,
          price = $2,
          stock = $3
      WHERE id = $4 AND deleted = false
      RETURNING *
      `,
      [name, Number(price), Number(stock), id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: "Product not found",
      });
    }

    res.json({
      success: true,
      product: result.rows[0],
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// DELETE PRODUCT
router.delete("/delete/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `
      UPDATE products
      SET deleted = true
      WHERE id = $1 AND deleted = false
      RETURNING *
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: "Product not found",
      });
    }

    res.json({
      success: true,
      message: "Product deleted successfully",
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