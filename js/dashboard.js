/**
 * CaféBliss - Manager Dashboard Logic (FULL STACK)
 */

// API_BASE_URL is defined in script.js which is loaded before this file

// Initialize Dashboard
function initDashboard() {
    const manager = getManager();
    if (manager) {
        document.getElementById('managerName').textContent = manager.name;
    }

    // Tab navigation
    document.querySelectorAll('.sidebar-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const tab = link.dataset.tab;
            switchTab(tab);
        });
    });

    // View all links
    document.querySelectorAll('.view-all').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const tab = link.dataset.tab;
            switchTab(tab);
        });
    });

    // Mobile menu toggle
    document.getElementById('menuToggle').addEventListener('click', () => {
        document.getElementById('sidebar').classList.toggle('active');
    });

    // Edit user form
    document.getElementById('editUserForm').addEventListener('submit', (e) => {
        e.preventDefault();
        saveUserChanges();
    });

    // Load initial data
    refreshDashboardData();
}

// Global data refresh
async function refreshDashboardData() {
    await loadOverviewStats();
    await loadRecentOrders();
    await loadRecentReviews();
    await loadAllOrders();
    await loadAllUsers();
    await loadAllReviews();
}

// Tab Switching
function switchTab(tabName) {
    document.querySelectorAll('.sidebar-link').forEach(link => {
        link.classList.toggle('active', link.dataset.tab === tabName);
    });

    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.getElementById(`${tabName}-tab`).classList.add('active');

    const titles = {
        'overview': 'Overview',
        'orders': 'Orders Management',
        'users': 'User Management',
        'reviews': 'Customer Reviews'
    };
    document.getElementById('pageTitle').textContent = titles[tabName] || tabName;
    document.getElementById('sidebar').classList.remove('active');
}

// Load Overview Stats
async function loadOverviewStats() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/stats`);
        const data = await response.json();

        if (data.success) {
            const { stats } = data;
            document.getElementById('totalOrders').textContent = stats.totalOrders;
            document.getElementById('totalRevenue').textContent = `₹${stats.totalRevenue.toLocaleString()}`;
            document.getElementById('totalUsers').textContent = stats.totalUsers;
            document.getElementById('avgRating').textContent = stats.avgRating;
        }
    } catch (error) {
        console.error('Failed to load stats');
    }
}

// Load All Orders
async function loadAllOrders() {
    const tbody = document.getElementById('ordersTableBody');
    const emptyState = document.getElementById('noOrders');
    const tableContainer = document.querySelector('#orders-tab .table-container');
    try {
        const response = await fetch(`${API_BASE_URL}/api/orders`);
        const data = await response.json();
        const orders = data.orders;

        if (!orders || orders.length === 0) {
            tableContainer.style.display = 'none';
            emptyState.style.display = 'block';
            return;
        }

        tableContainer.style.display = 'block';
        emptyState.style.display = 'none';

        tbody.innerHTML = orders.sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate)).map(order => `
            <tr data-status="${order.paymentStatus}">
                <td><strong>${order.orderId}</strong></td>
                <td>${order.userName || 'Customer'}</td>
                <td>${order.items.length} item(s)</td>
                <td><strong>₹${order.totalAmount}</strong></td>
                <td>
                    <span class="status-badge status-${order.paymentStatus.toLowerCase()}">
                        ${order.paymentStatus}
                    </span>
                </td>
                <td>${formatDate(order.orderDate)}</td>
                <td>
                    <button class="action-btn view" onclick="viewOrder('${order.orderId}')">View</button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Failed to load orders');
    }
}

async function loadRecentOrders() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/orders`);
        const data = await response.json();
        const container = document.getElementById('recentOrders');
        const recentOrders = data.orders.sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate)).slice(0, 5);

        if (recentOrders.length === 0) {
            container.innerHTML = '<div class="empty-state" style="padding: 2rem;"><p>No orders yet</p></div>';
            return;
        }

        container.innerHTML = recentOrders.map(order => `
            <div class="order-item">
                <div class="order-item-header">
                    <span class="order-id">${order.orderId}</span>
                    <span class="order-amount">₹${order.totalAmount}</span>
                </div>
                <div class="order-item-meta">
                    <span>${order.userName || 'Customer'}</span>
                    <span>${formatDate(order.orderDate)}</span>
                </div>
            </div>
        `).join('');
    } catch (error) { }
}

// Load All Users
async function loadAllUsers() {
    const tbody = document.getElementById('usersTableBody');
    const emptyState = document.getElementById('noUsers');
    const tableContainer = document.querySelector('#users-tab .table-container');

    try {
        const response = await fetch(`${API_BASE_URL}/api/users`);
        const data = await response.json();
        const customers = data.users;

        if (!customers || customers.length === 0) {
            tableContainer.style.display = 'none';
            emptyState.style.display = 'block';
            return;
        }

        tableContainer.style.display = 'block';
        emptyState.style.display = 'none';

        tbody.innerHTML = customers.map(user => `
            <tr data-name="${user.name.toLowerCase()}" data-email="${user.email.toLowerCase()}">
                <td>${user.id.substring(0, 12)}...</td>
                <td><strong>${user.name}</strong></td>
                <td>${user.email}</td>
                <td>${user.orderCount || 0}</td>
                <td>
                    <button class="action-btn edit" onclick="editUser('${user.id}')">Edit</button>
                    <button class="action-btn delete" onclick="deleteUser('${user.id}')">Delete</button>
                </td>
            </tr>
        `).join('');
    } catch (error) { }
}

// Edit User Action
async function saveUserChanges() {
    const userId = document.getElementById('editUserId').value;
    const name = document.getElementById('editUserName').value;
    const email = document.getElementById('editUserEmail').value;

    try {
        const response = await fetch(`${API_BASE_URL}/api/users/${userId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email })
        });
        const result = await response.json();

        if (result.success) {
            closeModal('editUserModal');
            loadAllUsers();
            showToast('User updated successfully!', 'success');
        }
    } catch (error) {
        showToast('Failed to update user', 'error');
    }
}

// Delete User Action
async function deleteUser(userId) {
    if (!confirm('Are you sure you want to delete this user?')) return;

    try {
        const response = await fetch(`${API_BASE_URL}/api/users/${userId}`, {
            method: 'DELETE'
        });
        const result = await response.json();

        if (result.success) {
            loadAllUsers();
            loadOverviewStats();
            showToast('User removed from database', 'success');
        }
    } catch (error) {
        showToast('Failed to delete user', 'error');
    }
}

// View Order Details
async function viewOrder(orderId) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/orders/${orderId}`);
        const data = await response.json();
        const order = data.order;

        if (!order) return;

        const container = document.getElementById('orderDetails');
        container.innerHTML = `
            <div class="order-detail-row">
                <span class="order-detail-label">Order ID</span>
                <span class="order-detail-value">${order.orderId}</span>
            </div>
            <div class="order-detail-row">
                <span class="order-detail-label">Customer</span>
                <span class="order-detail-value">${order.userName || 'Customer'}</span>
            </div>
            <div class="order-detail-row">
                <span class="order-detail-label">Date</span>
                <span class="order-detail-value">${formatDateTime(order.orderDate)}</span>
            </div>
            <div class="order-detail-row">
                <span class="order-detail-label">Status</span>
                <span class="order-detail-value">
                    <span class="status-badge status-${order.paymentStatus.toLowerCase()}">${order.paymentStatus}</span>
                </span>
            </div>
            <div>
                <p class="order-detail-label" style="margin-bottom: 0.5rem;">Items</p>
                <div class="order-items-list">
                    ${order.items.map(item => `
                        <div class="order-item-detail">
                            <span>${item.name} × ${item.quantity}</span>
                            <span>₹${item.price * item.quantity}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
            <div class="order-detail-row" style="border-bottom: none; padding-bottom: 0;">
                <span class="order-detail-label" style="font-size: 1.1rem;">Total Amount</span>
                <span class="order-detail-value" style="font-size: 1.25rem; color: var(--color-gold);">₹${order.totalAmount}</span>
            </div>
        `;

        document.getElementById('viewOrderModal').classList.add('active');
    } catch (error) { }
}

// Load All Reviews
async function loadAllReviews() {
    const container = document.getElementById('allReviews');
    const emptyState = document.getElementById('noReviews');

    try {
        const response = await fetch(`${API_BASE_URL}/api/reviews`);
        const data = await response.json();
        const reviews = data.reviews;

        if (!reviews || reviews.length === 0) {
            container.style.display = 'none';
            emptyState.style.display = 'block';
            return;
        }

        container.style.display = 'grid';
        emptyState.style.display = 'none';

        container.innerHTML = reviews.map(review => `
            <div class="review-card-dash" data-rating="${review.rating}">
                <div class="review-card-header">
                    <div class="reviewer-info">
                        <div class="reviewer-avatar">👤</div>
                        <span class="reviewer-name">${review.userName}</span>
                    </div>
                    <span class="review-stars">${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}</span>
                </div>
                <p class="review-text-dash">${review.text}</p>
                <div class="review-meta">
                    <span>${review.orderId ? `Order: ${review.orderId}` : 'Verified Customer'}</span>
                    <span>${formatDate(review.date)}</span>
                </div>
            </div>
        `).join('');
    } catch (error) { }
}

async function loadRecentReviews() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/reviews`);
        const data = await response.json();
        const container = document.getElementById('recentReviews');
        const recentReviews = data.reviews.slice(0, 5);

        if (recentReviews.length === 0) {
            container.innerHTML = '<div class="empty-state" style="padding: 2rem;"><p>No reviews yet</p></div>';
            return;
        }

        container.innerHTML = recentReviews.map(review => `
            <div class="review-item-dash">
                <div class="order-item-header">
                    <span class="order-id">${review.userName}</span>
                    <span class="review-stars">${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}</span>
                </div>
                <p style="font-size: 0.9rem; color: var(--color-text-secondary); margin-top: 0.5rem;">
                    ${review.text.substring(0, 60)}${review.text.length > 60 ? '...' : ''}
                </p>
            </div>
        `).join('');
    } catch (error) { }
}

// Utility Functions
function filterOrders() {
    const filter = document.getElementById('orderFilter').value;
    const rows = document.querySelectorAll('#ordersTableBody tr');
    rows.forEach(row => {
        if (filter === 'all' || row.dataset.status === filter) row.style.display = '';
        else row.style.display = 'none';
    });
}

function searchUsers() {
    const query = document.getElementById('userSearch').value.toLowerCase();
    const rows = document.querySelectorAll('#usersTableBody tr');
    rows.forEach(row => {
        const name = row.dataset.name || '';
        const email = row.dataset.email || '';
        if (name.includes(query) || email.includes(query)) row.style.display = '';
        else row.style.display = 'none';
    });
}

function filterReviews() {
    const filter = document.getElementById('reviewFilter').value;
    const cards = document.querySelectorAll('.review-card-dash');
    cards.forEach(card => {
        if (filter === 'all' || card.dataset.rating === filter) card.style.display = '';
        else card.style.display = 'none';
    });
}

function editUser(userId) {
    // We would ideally fetch the single user here, but for now we look in the table rows
    // or we can just call loadAllUsers again.
    const row = document.querySelector(`tr:has(button[onclick*='${userId}'])`);
    if (row) {
        const name = row.querySelector('td:nth-child(2)').innerText;
        const email = row.querySelector('td:nth-child(3)').innerText;
        document.getElementById('editUserId').value = userId;
        document.getElementById('editUserName').value = name;
        document.getElementById('editUserEmail').value = email;
        document.getElementById('editUserModal').classList.add('active');
    }
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatDateTime(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function logoutManager() {
    localStorage.removeItem('cafebliss_manager');
    window.location.href = 'manager-login.html';
}
