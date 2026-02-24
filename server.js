/**
 * CaféBliss - Express Server (Backend)
 * Handles API requests with SQLite Database
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// ===== UTILITY FUNCTIONS =====
function generateId(prefix = 'ID') {
    return prefix + '_' + Date.now().toString(36).toUpperCase();
}

// ===== AUTH ROUTES =====

// Register User
app.post('/api/auth/register', (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    const checkSql = "SELECT email FROM users WHERE email = ?";
    db.get(checkSql, [email.toLowerCase()], (err, row) => {
        if (err) return res.status(500).json({ success: false, message: err.message });
        if (row) return res.status(400).json({ success: false, message: 'Email already registered' });

        const id = generateId('USER');
        const insertSql = "INSERT INTO users (id, name, email, password, isManager) VALUES (?, ?, ?, ?, ?)";
        db.run(insertSql, [id, name, email.toLowerCase(), password, 0], function (err) {
            if (err) return res.status(500).json({ success: false, message: err.message });

            res.json({
                success: true,
                message: 'Registration successful',
                user: { id, name, email: email.toLowerCase() }
            });
        });
    });
});

// Login User
app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    const sql = "SELECT id, name, email, isManager FROM users WHERE email = ? AND password = ? AND isManager = 0";

    db.get(sql, [email.toLowerCase(), password], (err, row) => {
        if (err) return res.status(500).json({ success: false, message: err.message });
        if (row) {
            res.json({ success: true, user: row });
        } else {
            res.status(401).json({ success: false, message: 'Invalid email or password' });
        }
    });
});

// Login Manager (STRICT ENFORCEMENT)
app.post('/api/auth/manager-login', (req, res) => {
    const { email, password } = req.body;

    // STRICT: Only allow specific manager credentials
    const STRICT_MANAGER_EMAIL = 'manager@cafebliss.com';
    const STRICT_MANAGER_PASS = 'admin123';

    if (email.toLowerCase() !== STRICT_MANAGER_EMAIL || password !== STRICT_MANAGER_PASS) {
        return res.status(401).json({ success: false, message: 'Invalid manager credentials' });
    }

    const sql = "SELECT id, name, email, isManager FROM users WHERE email = ? AND password = ? AND isManager = 1";

    db.get(sql, [email.toLowerCase(), password], (err, row) => {
        if (err) return res.status(500).json({ success: false, message: err.message });
        if (row) {
            res.json({ success: true, user: { ...row, isManager: true } });
        } else {
            // This should structurally not happen if our hardcoded check passes, unless DB is missing the user
            res.status(401).json({ success: false, message: 'Manager account not found in database' });
        }
    });
});

// ===== USER ROUTES =====

// Get All Users (Manager only)
app.get('/api/users', (req, res) => {
    const sql = `
        SELECT u.id, u.name, u.email, COUNT(o.orderId) as orderCount 
        FROM users u 
        LEFT JOIN orders o ON u.id = o.userId 
        WHERE u.isManager = 0 
        GROUP BY u.id
    `;
    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ success: false, message: err.message });
        res.json({ success: true, users: rows });
    });
});

// Update User
app.put('/api/users/:id', (req, res) => {
    const { id } = req.params;
    const { name, email } = req.body;

    // First check if user exists
    db.get("SELECT * FROM users WHERE id = ?", [id], (err, row) => {
        if (err) return res.status(500).json({ success: false, message: err.message });
        if (!row) return res.status(404).json({ success: false, message: 'User not found' });

        const newName = name || row.name;
        const newEmail = email || row.email;

        db.run("UPDATE users SET name = ?, email = ? WHERE id = ?", [newName, newEmail, id], function (err) {
            if (err) return res.status(500).json({ success: false, message: err.message });
            res.json({ success: true, message: 'User updated successfully' });
        });
    });
});

// Delete User
app.delete('/api/users/:id', (req, res) => {
    const { id } = req.params;
    db.run("DELETE FROM users WHERE id = ?", [id], function (err) {
        if (err) return res.status(500).json({ success: false, message: err.message });
        if (this.changes === 0) return res.status(404).json({ success: false, message: 'User not found' });
        res.json({ success: true, message: 'User deleted successfully' });
    });
});

// ===== ORDER ROUTES =====

// Create Order
app.post('/api/orders', (req, res) => {
    const { userId, userName, items, totalAmount } = req.body;

    if (!items || items.length === 0) {
        return res.status(400).json({ success: false, message: 'Order must have items' });
    }

    console.log('Received order request:', req.body);
    const orderId = generateId('ORD');
    const orderDate = new Date().toISOString();

    db.serialize(() => {
        db.run("BEGIN TRANSACTION");

        const orderSql = "INSERT INTO orders (orderId, userId, userName, totalAmount, paymentStatus, orderDate) VALUES (?, ?, ?, ?, ?, ?)";
        db.run(orderSql, [orderId, userId, userName, totalAmount, 'Success', orderDate], function (err) {
            if (err) {
                db.run("ROLLBACK");
                return res.status(500).json({ success: false, message: err.message });
            }

            const itemSql = "INSERT INTO order_items (orderId, menuItemId, name, quantity, price) VALUES (?, ?, ?, ?, ?)";
            const stmt = db.prepare(itemSql);

            items.forEach(item => {
                stmt.run(orderId, item.id, item.name, item.quantity, item.price);
            });

            stmt.finalize(err => {
                if (err) {
                    db.run("ROLLBACK");
                    return res.status(500).json({ success: false, message: err.message });
                }

                db.run("COMMIT", err => {
                    if (err) return res.status(500).json({ success: false, message: err.message });

                    // Return the dummy order object structure the frontend expects
                    const newOrder = {
                        orderId,
                        userId,
                        userName,
                        items,
                        totalAmount,
                        paymentStatus: 'Success',
                        orderDate
                    };
                    res.json({ success: true, order: newOrder });
                });
            });
        });
    });
});

// Get All Orders
app.get('/api/orders', (req, res) => {
    // Get orders (ASC to match frontend expectation of array push behavior)
    db.all("SELECT * FROM orders ORDER BY orderDate ASC", [], (err, orders) => {
        if (err) return res.status(500).json({ success: false, message: err.message });

        // For each order, we *could* get items, but for list views often main info is enough.
        // However, the frontend might expect items. Let's fetch items for each order?
        // That's N+1 queries. Better to do a join or just return basic info if frontend handles it.
        // Looking at script.js regarding orders, it just lists them or assumes structure.
        // Let's attach items to make it robust.

        // Actually, doing a promise all to fetch items for all orders
        const promises = orders.map(order => {
            return new Promise((resolve, reject) => {
                db.all("SELECT menuItemId as id, name, quantity, price FROM order_items WHERE orderId = ?", [order.orderId], (err, items) => {
                    if (err) reject(err);
                    else {
                        order.items = items;
                        resolve(order);
                    }
                });
            });
        });

        Promise.all(promises)
            .then(ordersWithItems => {
                res.json({ success: true, orders: ordersWithItems });
            })
            .catch(err => {
                res.status(500).json({ success: false, message: err.message });
            });
    });
});

// Get Order by ID
app.get('/api/orders/:orderId', (req, res) => {
    const { orderId } = req.params;
    db.get("SELECT * FROM orders WHERE orderId = ?", [orderId], (err, order) => {
        if (err) return res.status(500).json({ success: false, message: err.message });
        if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

        db.all("SELECT menuItemId as id, name, quantity, price FROM order_items WHERE orderId = ?", [orderId], (err, items) => {
            if (err) return res.status(500).json({ success: false, message: err.message });

            order.items = items;
            res.json({ success: true, order });
        });
    });
});

// Get Orders by User
app.get('/api/orders/user/:userId', (req, res) => {
    const { userId } = req.params;
    db.all("SELECT * FROM orders WHERE userId = ? ORDER BY orderDate ASC", [userId], (err, orders) => {
        if (err) return res.status(500).json({ success: false, message: err.message });

        const promises = orders.map(order => {
            return new Promise((resolve, reject) => {
                db.all("SELECT menuItemId as id, name, quantity, price FROM order_items WHERE orderId = ?", [order.orderId], (err, items) => {
                    if (err) reject(err);
                    else {
                        order.items = items;
                        resolve(order);
                    }
                });
            });
        });

        Promise.all(promises)
            .then(ordersWithItems => {
                res.json({ success: true, orders: ordersWithItems });
            })
            .catch(err => res.status(500).json({ success: false, message: err.message }));
    });
});

// ===== REVIEW ROUTES =====

// Create Review
app.post('/api/reviews', (req, res) => {
    const { userId, userName, orderId, rating, text } = req.body;

    if (!rating || rating < 1 || rating > 5) {
        return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
    }

    const date = new Date().toISOString();
    const sql = "INSERT INTO reviews (userId, userName, orderId, rating, text, date) VALUES (?, ?, ?, ?, ?, ?)";

    db.run(sql, [userId, userName, orderId, rating, text || 'No comment provided.', date], function (err) {
        if (err) return res.status(500).json({ success: false, message: err.message });

        res.json({
            success: true,
            review: { id: this.lastID, userId, userName, orderId, rating, text, date }
        });
    });
});

// Get All Reviews
app.get('/api/reviews', (req, res) => {
    db.all("SELECT * FROM reviews ORDER BY date DESC", [], (err, rows) => {
        if (err) return res.status(500).json({ success: false, message: err.message });
        res.json({ success: true, reviews: rows });
    });
});

// ===== STATS ROUTE =====
app.get('/api/stats', (req, res) => {
    db.serialize(() => {
        const stats = {};

        db.get("SELECT COUNT(*) as count FROM orders", (err, row) => {
            if (err) return res.status(500).json({ success: false });
            stats.totalOrders = row.count;

            db.get("SELECT SUM(totalAmount) as total FROM orders", (err, row) => {
                stats.totalRevenue = row.total || 0;

                db.get("SELECT COUNT(*) as count FROM users WHERE isManager = 0", (err, row) => {
                    stats.totalUsers = row.count;

                    db.get("SELECT AVG(rating) as avg FROM reviews", (err, row) => {
                        stats.avgRating = row.avg ? row.avg.toFixed(1) : 0;

                        res.json({ success: true, stats });
                    });
                });
            });
        });
    });
});

// ===== MENU ROUTE =====
app.get('/api/menu', (req, res) => {
    db.all("SELECT * FROM menu_items", [], (err, rows) => {
        if (err) return res.status(500).json({ success: false, message: err.message });
        res.json({ success: true, menu: rows });
    });
});

// ===== SERVE FRONTEND =====
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Catch-all for HTML pages
app.get('*.html', (req, res) => {
    res.sendFile(path.join(__dirname, req.path));
});

// ===== START SERVER =====
app.listen(PORT, () => {
    console.log('');
    console.log('╔═══════════════════════════════════════════════════════════╗');
    console.log('║                                                           ║');
    console.log('║   ☕ CaféBliss Server Running with SQLite!                ║');
    console.log('║                                                           ║');
    console.log(`║   🌐 Frontend: http://localhost:${PORT}                       ║`);
    console.log(`║   🔌 API Base: http://localhost:${PORT}/api                   ║`);
    console.log('║                                                           ║');
    console.log('╚═══════════════════════════════════════════════════════════╝');
    console.log('');
});
