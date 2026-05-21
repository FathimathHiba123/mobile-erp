const express = require("express");
const cors = require("cors");

const pool = require("./db/db");

const productRoutes = require("./routes/products");
const customerRoutes = require("./routes/customers");
const salesRoutes = require("./routes/sales");
const dashboardRoutes = require("./routes/dashboard");

const app = express();

app.use(cors());
app.use(express.json());


// HEALTH CHECK
app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    message: "Mobile ERP Backend Running"
  });
});


// DATABASE TEST
app.get("/db-test", async (req, res) => {

  try {

    const result = await pool.query("SELECT NOW()");

    res.json({
      success: true,
      time: result.rows[0]
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      success: false,
      error: error.message
    });

  }

});


// ROUTES
app.use("/products", productRoutes);
app.use("/customers", customerRoutes);
app.use("/sales", salesRoutes);
app.use("/dashboard", dashboardRoutes);


// SERVER
app.listen(5000, () => {
  console.log("Server running on port 5000");
});