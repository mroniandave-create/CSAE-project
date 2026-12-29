// =========================================
// 1. NAVIGATION BETWEEN VIEWS
// =========================================
const views = ['splash-view', 'login-view', 'register-view', 'dashboard-view'];

function showView(viewId) {
    views.forEach(id => {
        document.getElementById(id).classList.add('hidden');
    });
    document.getElementById(viewId).classList.remove('hidden');
    window.scrollTo(0, 0);
}

// Bottle animation timer -> pagkatapos mapuno, diretso sa Splash Screen
window.addEventListener('DOMContentLoaded', () => {
    renderNotices();
    setTimeout(() => {
        const loader = document.getElementById('bottle-loader');
        loader.classList.add('fade-out');
        setTimeout(() => {
            loader.style.display = 'none';
            showView('splash-view');
        }, 500);
    }, 2500);
});

// =========================================
// 2. NOTICES DATA & LOCALSTORAGE
// =========================================
const defaultNotices = [
    { title: "Library hours extended", date: "October 12, 2026", category: "Academic", message: "The library stays open until 9 PM during midterm week." },
    { title: "Foundation Day program", date: "October 15, 2026", category: "Event", message: "The program starts at 8 AM at the university gym. Wear your college shirt." },
    { title: "Enrollment reminder", date: "October 18, 2026", category: "General", message: "The last day to add or drop subjects is Friday. Submit your forms to the registrar." },
    { title: "Programming contest", date: "October 20, 2026", category: "Event", message: "Sign up at the CCS office by Monday. Teams of three are allowed." },
    { title: "Wi-Fi maintenance", date: "October 24, 2026", category: "General", message: "The campus network will be down on Sunday morning for maintenance." },
    { title: "Scholarship applications open", date: "October 27, 2026", category: "Academic", message: "Students with a grade average of 1.75 or better can apply at the Student Affairs office." }
];

function getNotices() {
    const saved = localStorage.getItem('campusNotices');
    return saved ? JSON.parse(saved) : defaultNotices;
}

function saveNotices(notices) {
    localStorage.setItem('campusNotices', JSON.stringify(notices));
}

// =========================================
// 3. RENDER, SEARCH, FILTER & POST
// =========================================
const noticesGrid = document.getElementById('noticesGrid');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');

function renderNotices() {
    const query = searchInput.value.toLowerCase();
    const selectedCategory = categoryFilter.value;
    const notices = getNotices();

    noticesGrid.innerHTML = '';

    const filtered = notices.filter(n => {
        const matchesSearch = n.title.toLowerCase().includes(query);
        const matchesCategory = (selectedCategory === 'All' || n.category === selectedCategory);
        return matchesSearch && matchesCategory;
    });

    if (filtered.length === 0) {
        noticesGrid.innerHTML = '<p>No notices found.</p>';
        return;
    }

    filtered.forEach(n => {
        const article = document.createElement('article');
        article.classList.add('notice');
        article.innerHTML = `
            <h3>${n.title}</h3>
            <p class="meta">${n.date} · <span>${n.category}</span></p>
            <p>${n.message}</p>
        `;
        noticesGrid.appendChild(article);
    });
}

searchInput.addEventListener('input', renderNotices);
categoryFilter.addEventListener('change', renderNotices);

document.getElementById('postForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('title').value.trim();
    const category = document.getElementById('category').value;
    const dateVal = document.getElementById('date').value;
    const message = document.getElementById('message').value.trim();

    const dateObj = new Date(dateVal + 'T00:00:00');
    const formattedDate = dateObj.toLocaleDateString('en-US', {
        month: 'long', day: 'numeric', year: 'numeric'
    });

    const notices = getNotices();
    notices.unshift({ title, date: formattedDate, category, message });
    saveNotices(notices);

    e.target.reset();
    renderNotices();
    alert('Notice posted!');
});

// =========================================
// 4. REGISTER & LOGIN LOGIC
// =========================================
document.getElementById('registerForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;
    const confirm = document.getElementById('reg-confirm').value;

    if (password !== confirm) {
        alert('Passwords do not match!');
        return;
    }

    const users = JSON.parse(localStorage.getItem('campusUsers')) || [];
    if (users.some(u => u.email === email)) {
        alert('Email is already registered!');
        return;
    }

    users.push({ name, email, password });
    localStorage.setItem('campusUsers', JSON.stringify(users));
    alert('Account created successfully! Please log in.');
    e.target.reset();
    showView('login-view');
});

document.getElementById('loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;

    const users = JSON.parse(localStorage.getItem('campusUsers')) || [];
    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
        alert('Invalid email or password! (Register first if you don\'t have an account)');
        return;
    }

    alert(`Welcome back, ${user.name}!`);
    e.target.reset();
    showView('dashboard-view');
});