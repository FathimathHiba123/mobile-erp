const express = require("express");
const router = express.Router();

const pool = require("../db/db");
const { v4: uuidv4 } = require("uuid");

// CREATE SALE
router.post("/create", async (req, res) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const { customer_id, items } = req.body;

    if (!customer_id || !items || items.length === 0) {
      return res.status(400).json({
        success: false,
        error: "Customer and items are required",
      });
    }

    let totalAmount = 0;
    const saleId = uuidv4();

    for (const item of items) {
      const productResult = await client.query(
        `
        SELECT * FROM products
        WHERE id = $1 AND deleted = false
        `,
        [item.product_id]
      );

      if (productResult.rows.length === 0) {
        throw new Error("Product not found");
      }

      const product = productResult.rows[0];

      if (Number(product.stock) < Number(item.quantity)) {
        throw new Error(`Not enough stock for ${product.name}`);
      }

      const lineTotal =
        Number(product.price) * Number(item.quantity);

      totalAmount += lineTotal;
    }

    await client.query(
      `
      INSERT INTO sales
      (id, customer_id, total_amount)
      VALUES ($1, $2, $3)
      `,
      [saleId, customer_id, totalAmount]
    );

    for (const item of items) {
      const productResult = await client.query(
        `
        SELECT * FROM products
        WHERE id = $1 AND deleted = false
        `,
        [item.product_id]
      );

      const product = productResult.rows[0];

      const lineTotal =
        Number(product.price) * Number(item.quantity);

      await client.query(
        `
        INSERT INTO sale_items
        (id, sale_id, product_id, quantity, price, line_total)
        VALUES ($1, $2, $3, $4, $5, $6)
        `,
        [
          uuidv4(),
          saleId,
          item.product_id,
          item.quantity,
          product.price,
          lineTotal,
        ]
      );

      await client.query(
        `
        UPDATE products
        SET stock = stock - $1,
            updated_at = NOW()
        WHERE id = $2
        `,
        [item.quantity, item.product_id]
      );
    }

    await client.query("COMMIT");

    res.json({
      success: true,
      sale_id: saleId,
      total_amount: totalAmount,
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.log(error);

    res.status(500).json({
      success: false,
      error: error.message,
    });
  } finally {
    client.release();
  }
});

// GET ALL SALES
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `
      SELECT 
        s.id,
        c.name AS customer_name,
        p.name AS product_name,
        si.quantity AS qty,
        s.total_amount AS total,
        s.sale_date
      FROM sales s
      LEFT JOIN customers c 
        ON s.customer_id = c.id
      LEFT JOIN sale_items si 
        ON s.id = si.sale_id
      LEFT JOIN products p 
        ON si.product_id = p.id
      WHERE s.deleted = false
      ORDER BY s.sale_date DESC
      `
    );

    const formattedSales = result.rows.map((sale) => ({
      id: sale.id,
      customerName: sale.customer_name,
      productName: sale.product_name,
      qty: sale.qty,
      total: sale.total,
      sale_date: sale.sale_date,
    }));

    res.json({
      success: true,
      sales: formattedSales,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// GET SALE DETAIL
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const saleResult = await pool.query(
      `
      SELECT 
        s.id,
        s.customer_id,
        c.name AS customer_name,
        c.phone AS customer_phone,
        s.total_amount,
        s.sale_date,
        s.updated_at
      FROM sales s
      LEFT JOIN customers c 
        ON s.customer_id = c.id
      WHERE s.id = $1
      AND s.deleted = false
      `,
      [id]
    );

    if (saleResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: "Sale not found",
      });
    }

    const itemsResult = await pool.query(
      `
      SELECT 
        si.id,
        si.product_id,
        p.name AS product_name,
        si.quantity,
        si.price,
        si.line_total
      FROM sale_items si
      LEFT JOIN products p 
        ON si.product_id = p.id
      WHERE si.sale_id = $1
      `,
      [id]
    );

    res.json({
      success: true,
      sale: saleResult.rows[0],
      items: itemsResult.rows,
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