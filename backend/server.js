const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Static inventory data for Assignment A
const inventoryData = [
  { id: 1, product_name: 'Laptop', category: 'Electronics', price: 500 },
  { id: 2, product_name: 'Chair', category: 'Furniture', price: 100 },
  { id: 3, product_name: 'Book', category: 'Books', price: 20 },
  { id: 4, product_name: 'Phone', category: 'Electronics', price: 300 },
  { id: 5, product_name: 'Table', category: 'Furniture', price: 200 },
  { id: 6, product_name: 'Pen', category: 'Stationery', price: 5 },
  { id: 7, product_name: 'Monitor', category: 'Electronics', price: 150 },
  { id: 8, product_name: 'Sofa', category: 'Furniture', price: 400 },
  { id: 9, product_name: 'Notebook', category: 'Stationery', price: 10 },
  { id: 10, product_name: 'Headphones', category: 'Electronics', price: 80 },
  { id: 11, product_name: 'Desk', category: 'Furniture', price: 250 },
  { id: 12, product_name: 'Pencil', category: 'Stationery', price: 2 },
  { id: 13, product_name: 'Keyboard', category: 'Electronics', price: 50 },
  { id: 14, product_name: 'Lamp', category: 'Furniture', price: 30 },
  { id: 15, product_name: 'Eraser', category: 'Stationery', price: 1 }
];

// Database setup for Assignment B
const db = new sqlite3.Database('./backend/inventory.db');

// Create tables
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS suppliers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    city TEXT NOT NULL
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS inventory (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    supplier_id INTEGER NOT NULL,
    product_name TEXT NOT NULL,
    quantity INTEGER NOT NULL CHECK(quantity >= 0),
    price REAL NOT NULL CHECK(price > 0),
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
  )`);
});

// API for Assignment A: Search
app.get('/search', (req, res) => {
  const { q, category, minPrice, maxPrice } = req.query;
  let results = inventoryData;

  if (q) {
    results = results.filter(item => item.product_name.toLowerCase().includes(q.toLowerCase()));
  }

  if (category) {
    results = results.filter(item => item.category.toLowerCase() === category.toLowerCase());
  }

  if (minPrice) {
    const min = parseFloat(minPrice);
    if (!isNaN(min)) {
      results = results.filter(item => item.price >= min);
    }
  }

  if (maxPrice) {
    const max = parseFloat(maxPrice);
    if (!isNaN(max)) {
      results = results.filter(item => item.price <= max);
    }
  }

  res.json(results);
});

// APIs for Assignment B
app.post('/supplier', (req, res) => {
  const { name, city } = req.body;
  if (!name || !city) {
    return res.status(400).json({ error: 'Name and city are required' });
  }
  db.run('INSERT INTO suppliers (name, city) VALUES (?, ?)', [name, city], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ id: this.lastID });
  });
});

app.post('/inventory', (req, res) => {
  const { supplier_id, product_name, quantity, price } = req.body;
  if (!supplier_id || !product_name || quantity === undefined || price === undefined) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  if (quantity < 0 || price <= 0) {
    return res.status(400).json({ error: 'Invalid quantity or price' });
  }
  // Check if supplier exists
  db.get('SELECT id FROM suppliers WHERE id = ?', [supplier_id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(400).json({ error: 'Supplier does not exist' });
    }
    db.run('INSERT INTO inventory (supplier_id, product_name, quantity, price) VALUES (?, ?, ?, ?)', [supplier_id, product_name, quantity, price], function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ id: this.lastID });
    });
  });
});

app.get('/inventory', (req, res) => {
  const query = `
    SELECT s.name AS supplier_name, s.city, SUM(i.quantity * i.price) AS total_value
    FROM inventory i
    JOIN suppliers s ON i.supplier_id = s.id
    GROUP BY s.id, s.name, s.city
    ORDER BY total_value DESC
  `;
  db.all(query, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});