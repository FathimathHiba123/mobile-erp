const express = require("express");
const router = express.Router();

const pool = require("../db/db");

function getIstDayRange() {
  const now = new Date();

  // IST = UTC + 5:30
  const istOffsetMs = 5.5 * 60 * 60 * 1000;

  // Convert current time to IST
  const istNow = new Date(now.getTime() + istOffsetMs);

  // Start of today in IST, expressed back in UTC time
  const startOfIstDayUtcMs =
    Date.UTC(
      istNow.getUTCFullYear(),
      istNow.getUTCMonth(),
      istNow.getUTCDate()
    ) - istOffsetMs;

  const start = new Date(startOfIstDayUtcMs);
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);

  return { start, end };
}

router.get("/", async (req, res) => {
  try {
    const totalProductsResult = await pool.query(
      `SELECT COUNT(*)::int AS count FROM products WHERE deleted = false`
    );

    const totalCustomersResult = await pool.query(
      `SELECT COUNT(*)::int AS count FROM customers WHERE deleted = false`
    );

    const totalSalesResult = await pool.query(
      `SELECT COUNT(*)::int AS count FROM sales WHERE deleted = false`
    );

    const lowStockResult = await pool.query(
      `SELECT COUNT(*)::int AS count FROM products WHERE deleted = false AND stock < 5`
    );

    const { start, end } = getIstDayRange();

    const todaySalesResult = await pool.query(
  `
  SELECT COALESCE(SUM(total_amount), 0) AS today_sales
  FROM sales
  WHERE deleted = false
    AND (sale_date AT TIME ZONE 'Asia/Kolkata')::date
        = (NOW() AT TIME ZONE 'Asia/Kolkata')::date
  `
);

    res.json({
      success: true,
      dashboard: {
        total_products: totalProductsResult.rows[0].count,
        total_customers: totalCustomersResult.rows[0].count,
        total_sales: totalSalesResult.rows[0].count,
        low_stock_items: lowStockResult.rows[0].count,
        today_sales: Number(todaySalesResult.rows[0].today_sales),
      },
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