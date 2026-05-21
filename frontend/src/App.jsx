import { useEffect, useMemo, useState } from "react";

const API = "http://localhost:5000";

function App() {
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [sales, setSales] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");

  const [productForm, setProductForm] = useState({
    name: "",
    price: "",
    stock: "",
  });

  const [customerForm, setCustomerForm] = useState({
  name: "",
  phone: "",
  email: "",
});

  const [saleForm, setSaleForm] = useState({
    customer_id: "",
    product_id: "",
    quantity: 1,
  });

  useEffect(() => {
    refreshAll();
  }, []);

  async function refreshAll() {
    try {
      await Promise.all([
        loadDashboard(),
        loadProducts(),
        loadCustomers(),
        loadSales(),
      ]);
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function loadDashboard() {
    const res = await fetch(`${API}/dashboard`);
    const data = await res.json();

    if (data.success) {
      setDashboard(data.dashboard);
    }
  }

  async function loadProducts() {
    const res = await fetch(`${API}/products`);
    const data = await res.json();

    if (data.success) {
      setProducts(data.products || []);
    }
  }

  async function loadCustomers() {
    const res = await fetch(`${API}/customers`);
    const data = await res.json();

    if (data.success) {
      setCustomers(data.customers || []);
    }
  }

  async function loadSales() {
    const res = await fetch(`${API}/sales`);
    const data = await res.json();

    if (data.success) {
      setSales(data.sales || []);
    }
  }

  async function addProduct(e) {
    e.preventDefault();
    setMessage("");

    if (
      !productForm.name.trim() ||
      Number(productForm.price) <= 0 ||
      Number(productForm.stock) < 0
    ) {
      setMessage("Enter valid product details");
      return;
    }

    const res = await fetch(`${API}/products/add`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: productForm.name.trim(),
        price: Number(productForm.price),
        stock: Number(productForm.stock),
      }),
    });

    const data = await res.json();

    if (!data.success) {
      setMessage(data.error || "Failed to add product");
      return;
    }

    setProductForm({
      name: "",
      price: "",
      stock: "",
    });

    setMessage("Product added successfully");
    await refreshAll();
  }

  async function editProduct(product) {
    const name = prompt("Enter product name", product.name);
    if (name === null) return;

    const price = prompt("Enter price", product.price);
    if (price === null) return;

    const stock = prompt("Enter stock", product.stock);
    if (stock === null) return;

    if (!name.trim() || Number(price) <= 0 || Number(stock) < 0) {
      setMessage("Enter valid product details");
      return;
    }

    const res = await fetch(`${API}/products/update/${product.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim(),
        price: Number(price),
        stock: Number(stock),
      }),
    });

    const data = await res.json();

    if (!data.success) {
      setMessage(data.error || "Failed to update product");
      return;
    }

    setMessage("Product updated successfully");
    await refreshAll();
  }

  async function deleteProduct(id) {
    if (!window.confirm("Delete this product?")) return;

    const res = await fetch(`${API}/products/delete/${id}`, {
      method: "DELETE",
    });

    const data = await res.json();

    if (!data.success) {
      setMessage(data.error || "Failed to delete product");
      return;
    }

    setMessage("Product deleted successfully");
    await refreshAll();
  }

  async function addCustomer(e) {
    e.preventDefault();
    setMessage("");

    if (!customerForm.name.trim() || customerForm.phone.trim().length < 5) {
      setMessage("Enter valid customer details");
      return;
    }

    const res = await fetch(`${API}/customers/add`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      
      body: JSON.stringify({
  name: customerForm.name.trim(),
  phone: customerForm.phone.trim(),
  email: customerForm.email.trim(),
}),
       
    });

    const data = await res.json();

    if (!data.success) {
      setMessage(data.error || "Failed to add customer");
      return;
    }

    setCustomerForm({
      name: "",
      phone: "",
    });

    setMessage("Customer added successfully");
    await refreshAll();
  }
async function editCustomer(customer) {
  const name = prompt("Enter customer name", customer.name);
  if (name === null) return;

  const phone = prompt("Enter phone", customer.phone);
  if (phone === null) return;

   const email = prompt("Enter email", customer.email || "");
  if (email === null) return;

  const res = await fetch(`${API}/customers/update/${customer.id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
    name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),  
    }),
  });

  const data = await res.json();

  if (!data.success) {
    setMessage(data.error || "Failed to update customer");
    return;
  }

  setMessage("Customer updated successfully");
  await refreshAll();
}
  async function deleteCustomer(id) {
    if (!window.confirm("Delete this customer?")) return;

    const res = await fetch(`${API}/customers/delete/${id}`, {
      method: "DELETE",
    });

    const data = await res.json();

    if (!data.success) {
      setMessage(data.error || "Failed to delete customer");
      return;
    }

    setMessage("Customer deleted successfully");
    await refreshAll();
  }

  async function createSale(e) {
    e.preventDefault();
    setMessage("");

    if (
      !saleForm.customer_id ||
      !saleForm.product_id ||
      Number(saleForm.quantity) <= 0
    ) {
      setMessage("Please select customer, product, and quantity");
      return;
    }

    const res = await fetch(`${API}/sales/create`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customer_id: saleForm.customer_id,
        items: [
          {
            product_id: saleForm.product_id,
            quantity: Number(saleForm.quantity),
          },
        ],
      }),
    });

    const data = await res.json();

    if (!data.success) {
      setMessage(data.error || "Failed to create sale");
      return;
    }

    setSaleForm({
      customer_id: "",
      product_id: "",
      quantity: 1,
    });

    setMessage("Sale created successfully");
    await refreshAll();
  }

  const filteredProducts = products.filter((p) =>
    (p.name || "").toLowerCase().includes(search.toLowerCase())
  );

  const filteredCustomers = customers.filter((c) =>
    (c.name || "").toLowerCase().includes(search.toLowerCase())
  );

  const selectedProduct = products.find(
    (p) => String(p.id) === String(saleForm.product_id)
  );

  const saleTotal =
    Number(selectedProduct?.price || 0) * Number(saleForm.quantity || 0);

  const lowStockCount = useMemo(
    () => products.filter((p) => Number(p.stock) < 5).length,
    [products]
  );

  return (
    <div style={styles.page}>
      <div style={styles.sidebar}>
        <h2 style={styles.logo}>ERP</h2>

        <div
          style={styles.menuItem}
          onClick={() =>
            document.getElementById("dashboard-section")?.scrollIntoView({
              behavior: "smooth",
            })
          }
        >
          🏠 Dashboard
        </div>

        <div
          style={styles.menuItem}
          onClick={() =>
            document.getElementById("products-section")?.scrollIntoView({
              behavior: "smooth",
            })
          }
        >
          📦 Products
        </div>

        <div
          style={styles.menuItem}
          onClick={() =>
            document.getElementById("customers-section")?.scrollIntoView({
              behavior: "smooth",
            })
          }
        >
          👥 Customers
        </div>

        <div
          style={styles.menuItem}
          onClick={() =>
            document.getElementById("sales-section")?.scrollIntoView({
              behavior: "smooth",
            })
          }
        >
          💰 Sales
        </div>
      </div>

      <div style={styles.mainContent}>
        <div style={styles.container}>
          <h1 style={styles.title}>Mobile ERP</h1>
          <p style={styles.subtitle}>Products, customers, sales, and dashboard</p>

          <div id="dashboard-section">
            {dashboard && (
              <div style={styles.kpiRow}>
                <div style={styles.kpiCard}>
                  <div style={styles.kpiLabel}>Total Products</div>
                  <div style={styles.kpiValue}>{dashboard.total_products}</div>
                </div>

                <div style={styles.kpiCard}>
                  <div style={styles.kpiLabel}>Total Customers</div>
                  <div style={styles.kpiValue}>{dashboard.total_customers}</div>
                </div>

                <div style={styles.kpiCard}>
                  <div style={styles.kpiLabel}>Total Sales</div>
                  <div style={styles.kpiValue}>{dashboard.total_sales}</div>
                </div>

                <div style={styles.kpiCard}>
                  <div style={styles.kpiLabel}>Low Stock Items</div>
                  <div style={styles.kpiValue}>{dashboard.low_stock_items}</div>
                </div>

                <div style={styles.kpiCard}>
                  <div style={styles.kpiLabel}>Today Sales</div>
                  <div style={styles.kpiValue}>₹{dashboard.today_sales}</div>
                </div>
              </div>
            )}
          </div>

          {message && <div style={styles.message}>{message}</div>}

          <div style={{ marginBottom: "20px" }}>
            <input
              style={styles.input}
              placeholder="Search products or customers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div style={styles.grid}>
            <div id="products-section" style={styles.card}>
              <h2 style={styles.sectionTitle}>Add Product</h2>

              <form style={styles.form} onSubmit={addProduct}>
                <input
                  style={styles.input}
                  placeholder="Product name"
                  value={productForm.name}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      name: e.target.value,
                    })
                  }
                />

                <input
                  style={styles.input}
                  placeholder="Price"
                  type="number"
                  value={productForm.price}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      price: e.target.value,
                    })
                  }
                />

                <input
                  style={styles.input}
                  placeholder="Stock"
                  type="number"
                  value={productForm.stock}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      stock: e.target.value,
                    })
                  }
                />

                <button style={styles.button} type="submit">
                  Add Product
                </button>
              </form>

              <h2 style={styles.tableTitle}>Products List</h2>

              <div style={styles.tableWrap}>
                <table style={styles.table}>
                  <thead>
                    <tr style={styles.tableHeader}>
                      <th>Name</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredProducts.map((p) => (
                      <tr key={p.id} style={styles.tableRow}>
                        <td>{p.name}</td>
                        <td>₹{p.price}</td>
                        <td
  style={{
    color: p.stock < 5 ? "red" : "black",
    fontWeight: p.stock < 5 ? "700" : "500",
  }}
>
  {p.stock}
</td>
                        <td style={styles.actionCell}>
                          <button
                            type="button"
                            style={styles.editButton}
                            onClick={() => editProduct(p)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            style={styles.deleteButton}
                            onClick={() => deleteProduct(p.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div id="customers-section" style={styles.card}>
              <h2 style={styles.sectionTitle}>Add Customer</h2>

              <form style={styles.form} onSubmit={addCustomer}>
                <input
                  style={styles.input}
                  placeholder="Customer name"
                  value={customerForm.name}
                  onChange={(e) =>
                    setCustomerForm({
                      ...customerForm,
                      name: e.target.value,
                    })
                  }
                />

                <input
  style={styles.input}
  placeholder="Phone"
  value={customerForm.phone}
  onChange={(e) =>
    setCustomerForm({
      ...customerForm,
      phone: e.target.value,
    })
  }
/>

<input
  style={styles.input}
  placeholder="Email"
  value={customerForm.email}
  onChange={(e) =>
    setCustomerForm({
      ...customerForm,
      email: e.target.value,
    })
  }
/>

                <button style={styles.button} type="submit">
                  Add Customer
                </button>
              </form>

              <h2 style={styles.tableTitle}>Customers List</h2>

              <div style={styles.tableWrap}>
                <table style={styles.table}>
                 <thead>
  <tr style={styles.tableHeader}>
    <th>Name</th>
    <th>Phone</th>
    <th>Email</th>
    <th>Action</th>
  </tr>
</thead>

                  <tbody>
                    {filteredCustomers.map((c) => (
                      <tr key={c.id} style={styles.tableRow}>
                        <td>{c.name}</td>
                        <td>{c.phone}</td>
                       <td>{c.email || "-"}</td>
  
                        <td>
                          <button
  type="button"
  style={styles.editButton}
  onClick={() => editCustomer(c)}
>
  Edit
</button>
                          <button
                            type="button"
                            style={styles.deleteButton}
                            onClick={() => deleteCustomer(c.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div id="sales-section" style={styles.cardWide}>
              <h2 style={styles.sectionTitle}>Sales / Invoice</h2>

              <form style={styles.saleForm} onSubmit={createSale}>
                <select
                  style={styles.input}
                  value={saleForm.customer_id}
                  onChange={(e) =>
                    setSaleForm({
                      ...saleForm,
                      customer_id: e.target.value,
                    })
                  }
                >
                  <option value="">Select Customer</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>

                <select
                  style={styles.input}
                  value={saleForm.product_id}
                  onChange={(e) =>
                    setSaleForm({
                      ...saleForm,
                      product_id: e.target.value,
                    })
                  }
                >
                  <option value="">Select Product</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>

                <input
                  style={styles.input}
                  type="number"
                  min="1"
                  value={saleForm.quantity}
                  onChange={(e) =>
                    setSaleForm({
                      ...saleForm,
                      quantity: e.target.value,
                    })
                  }
                />

                <div style={styles.totalBox}>Total: ₹{saleTotal}</div>

                <button style={styles.button} type="submit">
                  Create Sale
                </button>
              </form>

              <h2 style={styles.tableTitle}>Sales List</h2>

              <div style={styles.tableWrap}>
                <table style={styles.table}>
                  <thead>
                    <tr style={styles.tableHeader}>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Product</th>
                      <th>Qty</th>
                      <th>Total</th>
                      <th>Date</th>
                    </tr>
                  </thead>

                  <tbody>
                    {sales.map((s, index) => (
                      <tr key={s.id || index} style={styles.tableRow}>
                        <td>{index + 1}</td>
                        <td style={{ color: "#000" }}>
                          {s.customerName || s.customer_name || "-"}
                        </td>
                        <td style={{ color: "#000" }}>
                          {s.productName || s.product_name || "-"}
                        </td>
                        <td style={{ color: "#000" }}>{s.qty || s.quantity || "-"}</td>
                        <td style={{ color: "#000" }}>₹{s.total || "-"}</td>
                        <td style={{ color: "#000" }}>
                          {s.sale_date
                            ? new Intl.DateTimeFormat("en-IN", {
                                day: "2-digit",
                                month: "2-digit",
                                year: "numeric",
                                timeZone: "Asia/Kolkata",
                              }).format(new Date(s.sale_date))
                            : "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p style={styles.note}>Low stock count: {lowStockCount}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(to right, #eef2ff, #f8fafc)",
    fontFamily: "'Poppins', sans-serif",
    display: "flex",
  },

  sidebar: {
    width: "240px",
    background: "#1e293b",
    color: "white",
    minHeight: "100vh",
    padding: "30px 20px",
    position: "fixed",
    left: 0,
    top: 0,
  },

  logo: {
    textAlign: "center",
    marginBottom: "40px",
    fontSize: "32px",
    fontWeight: "900",
  },

  menuItem: {
    padding: "14px",
    marginBottom: "12px",
    borderRadius: "12px",
    background: "rgba(255,255,255,0.08)",
    fontWeight: "600",
    cursor: "pointer",
  },

  mainContent: {
    marginLeft: "280px",
    width: "100%",
    padding: "20px",
  },

  container: {
    maxWidth: "1200px",
    margin: "0 auto",
  },

  title: {
    textAlign: "center",
    fontSize: "60px",
    fontWeight: "900",
    color: "#1e3a8a",
    marginBottom: "10px",
  },

  subtitle: {
    textAlign: "center",
    color: "#64748b",
    marginBottom: "30px",
    fontSize: "20px",
  },

  kpiRow: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "20px",
    marginBottom: "30px",
  },

  kpiCard: {
    background: "linear-gradient(135deg, #2563eb, #4f46e5)",
    color: "white",
    borderRadius: "20px",
    padding: "24px",
    textAlign: "center",
  },

  kpiLabel: {
    fontSize: "18px",
    marginBottom: "10px",
  },

  kpiValue: {
    fontSize: "40px",
    fontWeight: "900",
  },

  message: {
    background: "#fff4d6",
    padding: "14px",
    borderRadius: "12px",
    marginBottom: "20px",
    textAlign: "center",
    fontWeight: "600",
    color: "#92400e",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "1fr",
    gap: "25px",
  },

  card: {
    background: "white",
    borderRadius: "24px",
    padding: "40px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
  },

  cardWide: {
    gridColumn: "1 / -1",
    background: "white",
    borderRadius: "24px",
    padding: "25px",
    marginTop: "25px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
  },

  sectionTitle: {
    textAlign: "center",
    fontSize: "28px",
    color: "#1e3a8a",
    marginBottom: "20px",
    fontWeight: "800",
  },

  form: {
    display: "grid",
    gap: "14px",
  },

  input: {
    padding: "14px",
    borderRadius: "14px",
    border: "2px solid #dbeafe",
    fontSize: "16px",
    color: "#000",
    WebkitTextFillColor: "#000",
    background: "#fff",
  },

  button: {
    padding: "14px",
    borderRadius: "14px",
    border: "none",
    background: "linear-gradient(135deg, #2563eb, #4f46e5)",
    color: "white",
    fontWeight: "800",
    fontSize: "18px",
    cursor: "pointer",
  },

  editButton: {
    padding: "10px 14px",
    borderRadius: "10px",
    border: "none",
    background: "#22c55e",
    color: "white",
    fontWeight: "700",
    cursor: "pointer",
    whiteSpace: "nowrap",
  },

  deleteButton: {
    padding: "10px 14px",
    borderRadius: "10px",
    border: "none",
    background: "#ef4444",
    color: "white",
    fontWeight: "700",
    cursor: "pointer",
    whiteSpace: "nowrap",
  },

  actionCell: {
    display: "flex",
    gap: "8px",
    justifyContent: "center",
  },

  tableWrap: {
    overflowX: "auto",
    marginTop: "20px",
  },

  tableTitle: {
    textAlign: "center",
    marginTop: "25px",
    marginBottom: "10px",
    fontSize: "24px",
    color: "#334155",
    fontWeight: "800",
  },

  table: {
  width: "100%",
  borderCollapse: "separate",
  borderSpacing: "0 12px",
  textAlign: "center",
  tableLayout: "fixed",
},
    

  tableHeader: {
    background: "#2563eb",
    color: "white",
  },

  tableRow: {
    background: "#f8fafc",
    color: "#000",
    fontWeight: "500",
  },

  saleForm: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "14px",
    marginBottom: "20px",
  },

  totalBox: {
    padding: "14px",
    borderRadius: "14px",
    background: "#eef2ff",
    fontWeight: "700",
    textAlign: "center",
    fontSize: "20px",
    color: "#1e3a8a",
  },

  note: {
    marginTop: "20px",
    color: "#666",
    textAlign: "center",
  },
};

export default App;
