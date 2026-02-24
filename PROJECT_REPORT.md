# ☕ CaféBliss - Project Technical Report

## 1. 📖 Project Overview
**CaféBliss** is a comprehensive, full-stack capable web application designed to manage the operations of a modern cafe. It bridges the gap between customers and management by providing two distinct interfaces:
1.  **Customer Portal:** For browsing the menu, placing orders, and making payments.
2.  **Manager Dashboard:** For administrative tasks like tracking revenue, managing orders, and monitoring user activity.

---

## 2. ⚙️ How It Works (The Workflow)

The application follows a **Full-Stack** architecture, ensuring data persistence and separation of concerns.

### 🔄 The Data Flow
1.  **Initialization:** When the app loads, the frontend fetches initial data (menu, user session) from the **SQLite Backend API**.
2.  **User Action:**
    *   *Example:* A customer orders a "Cappuccino".
    *   **Logic:** The frontend sends a POST request to `/api/orders` with the order details.
    *   **Persistence:** The backend validates the request and stores the order in the **SQLite Database** (`cafe.db`).
3.  **Real-Time Updates:**
    *   The frontend dynamically updates the UI based on the response from the server.
4.  **Manager View:**
    *   The Manager Dashboard fetches live data from the API (`/api/stats`, `/api/orders`).
    *   It renders charts and tables based on the persistent data stored in the database.

---

## 3. 💻 Technologies Used & Their Roles

### 🏛️ 1. HTML5 (HyperText Markup Language)
*   **What it does:** Provides the structural skeleton of the application.
*   **Why used:** It is the standard for web structure. We used **Semantic HTML** (tags like `<header>`, `<nav>`, `<main>`, `<section>`) which improves accessibility and code readability compared to using generic `<div>` tags everywhere.

### 🎨 2. CSS3 (Cascading Style Sheets)
*   **What it does:** Handles the visual appearance, layout, and responsiveness.
*   **Why used:**
    *   **Flexbox & Grid:** Used for complex layouts like the Menu Grid and Dashboard Sidebar.
    *   **CSS Variables:** We defined color palettes (e.g., `--color-primary`) in a central place, making it easy to change the theme globally.
    *   **Glassmorphism:** A modern design trend (translucent backgrounds with blur) used in the Login cards to give a premium feel.
    *   **Media Queries:** Ensures the site looks perfect on mobile phones (`@media (max-width: 768px)`).

### 🧠 3. Vanilla JavaScript (ES6+)
*   **What it does:** Acts as the "Brain" of the application, handling all logic and interactivity.
*   **Why used:** Developing without frameworks (like React) demonstrates a solid understanding of core programming concepts.
*   **Key Functions:**
    *   **DOM Manipulation:** Inserting HTML for menu items dynamically from `data.js`.
    *   **Event Listeners:** Handling button clicks for "Add to Cart" or "Login".
    *   **Array Methods:** Using `.map()`, `.filter()`, and `.reduce()` to calculate totals and search through lists.

### 💾 4. SQLite Database
*   **What it does:** A lightweight, disk-based database engine that doesn't strictly require a separate server process.
*   **Why used:**
    *   **Persistence:** Stores Users, Orders, Menu Items, and Reviews reliably in a file (`cafe.db`).
    *   **Relational Data:** Allows for structured data storage with relationships (e.g., Orders are linked to Users and Menu Items).
    *   **SQL Power:** Enables complex queries for reporting and data management.

### 🚀 5. Node.js & Express (Backend)
*   **What it does:** Provides the API layer that interacts with the SQLite database.
*   **Why used:** Acts as the bridge between the Frontend and the Database. It handles:
    *   **API Routes:** defining endpoints like `/api/auth/login` and `/api/orders`.
    *   **Validation:** Ensuring data integrity before saving to the database.
    *   **Security:** Hashing passwords (conceptually) and managing sessions.

---

## 4. 🌟 Key Features Implementation

### Authentication System
*   **Hashing:** Passwords are efficiently hashed (conceptually) before storage for security.
*   **Session Management:** The app remembers who is logged in (`currentUser`) across pages.

### Dynamic Menu System
*   **Data Driven:** The menu isn't hardcoded in HTML. It lives in `js/data.js`. Changing a price there updates the entire website instantly.
*   **Real Images:** Integration with Unsplash APIs for high-quality food photography.

### Manager Dashboard
*   **Real-Time Stats:** JavaScript calculates Revenue and Order counts on page load.
*   **Role-Based Access:** Only users with `isManager: true` can access `dashboard.html`.

---

## 5. 🎯 Conclusion
This project demonstrates the ability to build a **complete, interactive web application** from scratch, mastering the fundamental triad of Web Development (HTML/CSS/JS) while implementing complex logic like Authentication, State Management, and Role-Based Access Control.
