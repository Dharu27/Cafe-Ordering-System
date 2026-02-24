# CaféBliss - Cafe Ordering System

A modern, full-stack cafe ordering website built with HTML, CSS, JavaScript, and Node.js.

---

## 🚀 How to Execute the Project

### **Option 1: Client-Side Only (No Installation Required)**

This method uses localStorage for data storage - perfect for demos and testing.

1. **Navigate to the project folder:**
   ```
   C:\Users\dhara\.gemini\antigravity\scratch\cafe-ordering-app
   ```

2. **Double-click `index.html`** to open in browser

3. **OR** use VS Code Live Server:
   - Open folder in VS Code
   - Install "Live Server" extension
   - Right-click `index.html` → "Open with Live Server"

---

### **Option 2: Full-Stack (Client + Server)**

This method runs a Node.js backend server with REST APIs.

#### Prerequisites:
1. **Install Node.js** from [nodejs.org](https://nodejs.org/)
   - Download the LTS version
   - Run the installer
   - Restart your terminal/VS Code

#### Steps:
```powershell
# 1. Navigate to project folder
cd C:\Users\dhara\.gemini\antigravity\scratch\cafe-ordering-app

# 2. Install dependencies
npm install

# 3. Start the server
npm start

# 4. Open browser to:
# http://localhost:3000
```

---

## 📁 Project Structure

```
cafe-ordering-app/
├── 📄 Frontend (Client-Side)
│   ├── index.html          # Home page with menu
│   ├── login.html          # Customer login
│   ├── register.html       # Customer registration
│   ├── cart.html           # Shopping cart
│   ├── payment.html        # Payment page
│   ├── review.html         # Order review
│   ├── manager-login.html  # Manager login
│   ├── dashboard.html      # Manager dashboard
│   ├── css/
│   │   ├── style.css       # Main styles
│   │   └── dashboard.css   # Dashboard styles
│   └── js/
│       ├── data.js         # Menu items & data
│       ├── script.js       # Main logic
│       └── dashboard.js    # Dashboard logic
│
├── 📄 Backend (Server-Side)
│   ├── server.js           # Express.js server
│   ├── package.json        # Node.js dependencies
│   └── node_modules/       # Installed packages
│
└── 📄 Documentation
    ├── README.md           # This file
    └── .gitignore          # Git ignore rules
```

---

## 🔌 API Endpoints (Server-Side)

When running with Node.js, these REST APIs are available:

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Customer login |
| POST | `/api/auth/manager-login` | Manager login |
| GET | `/api/users` | Get all users |
| PUT | `/api/users/:id` | Update user |
| DELETE | `/api/users/:id` | Delete user |
| POST | `/api/orders` | Create order |
| GET | `/api/orders` | Get all orders |
| GET | `/api/orders/:orderId` | Get order by ID |
| POST | `/api/reviews` | Create review |
| GET | `/api/reviews` | Get all reviews |
| GET | `/api/stats` | Dashboard statistics |
| GET | `/api/menu` | Get menu items |

---

## 🔐 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| **Customer** | demo@cafebliss.com | demo123 |
| **Manager** | manager@cafebliss.com | admin123 |

---

## 🌟 Features

### Customer Features
- ✅ User Registration & Login
- ✅ Browse Menu with Real Images
- ✅ Shopping Cart Management
- ✅ Checkout & Payment Simulation
- ✅ Order Reviews & Ratings

### Manager Features
- ✅ Admin Dashboard
- ✅ Order Management
- ✅ User Management (Edit/Delete)
- ✅ Review Monitoring
- ✅ Revenue Statistics

---

## 💻 Technologies Used

### Client-Side
- HTML5
- CSS3 (Flexbox, Grid, Variables)
- Vanilla JavaScript
- LocalStorage API

### Server-Side
- Node.js
- Express.js
- REST API
- In-Memory Database (demo)

---

## 📱 Browser Support

- ✅ Chrome
- ✅ Firefox
- ✅ Edge
- ✅ Safari

---

## 🎨 Design Features

- Dark coffee-themed aesthetic
- Glassmorphism effects
- Smooth CSS animations
- Real food photography
- Responsive design
- Premium UI/UX

---

## 📝 For Academic Submission

This project demonstrates:
1. **Frontend Development** - HTML, CSS, JavaScript
2. **Backend Development** - Node.js, Express.js
3. **REST API Design** - CRUD operations
4. **Database Concepts** - Data modeling
5. **Authentication** - Login/Register flow
6. **Responsive Design** - Mobile-friendly

---

## 👤 Author

**Dharu27**  
Email: dharanisaraa27@gmail.com

---

## 📄 License

This is an academic project created for educational purposes.
