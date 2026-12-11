/* =====================================================
   APP.JS - Dashboard Logic and Shared Utilities
   
   This file handles:
   1. Loading/saving data from LocalStorage
   2. Default data creation for first-time users
   3. Dashboard statistics and display
   4. Theme (dark mode) toggle
   5. Mobile sidebar toggle
   6. Quick "Add Task" modal on the dashboard
   ===================================================== */

// =====================================================
// SECTION 1: DEFAULT DATA
// When a user opens the app for the first time, we create
// some example subjects and tasks so the app isn't empty.
// =====================================================

const DEFAULT_SUBJECTS = [
    "JavaScript",
    "DSA",
    "Python",
    "DBMS",
    "Cloud Computing"
];

const DEFAULT_TASKS = [
    {
        id: 1,
        title: "Learn Promises",
        subject: "JavaScript",
        date: getTodayDate(),
        priority: "High",
        completed: false
    },
    {
        id: 2,
        title: "Async/Await",
        subject: "JavaScript",
        date: getTodayDate(),
        priority: "Medium",
        completed: true
    },
    {
        id: 3,
        title: "Binary Search",
        subject: "DSA",
        date: getFutureDate(1),
        priority: "High",
        completed: false
    },
    {
        id: 4,
        title: "Recursion",
        subject: "DSA",
        date: getFutureDate(2),
        priority: "Medium",
        completed: false
    },
    {
        id: 5,
        title: "Functions",
        subject: "Python",
        date: getPastDate(1),
        priority: "Low",
        completed: true
    },
    {
        id: 6,
        title: "SQL Queries",
        subject: "DBMS",
        date: getFutureDate(3),
        priority: "High",
        completed: false
    },
    {
        id: 7,
        title: "Closures",
        subject: "JavaScript",
        date: getPastDate(2),
        priority: "Medium",
        completed: true
    },
    {
        id: 8,
        title: "Linked Lists",
        subject: "DSA",
        date: getFutureDate(4),
        priority: "High",
        completed: false
    },
    {
        id: 9,
        title: "List Comprehension",
        subject: "Python",
        date: getFutureDate(1),
        priority: "Low",
        completed: false
    },
    {
        id: 10,
        title: "AWS Basics",
        subject: "Cloud Computing",
        date: getFutureDate(5),
        priority: "Medium",
        completed: false
    }
];

// =====================================================
// SECTION 2: HELPER FUNCTIONS FOR DATES
// These functions help us create dates relative to today.
// =====================================================

/** Returns today's date in YYYY-MM-DD format */
function getTodayDate() {
    const today = new Date();
    return today.toISOString().split('T')[0];
}

/** Returns a date N days in the future in YYYY-MM-DD format */
function getFutureDate(days) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date.toISOString().split('T')[0];
}

/** Returns a date N days in the past in YYYY-MM-DD format */
function getPastDate(days) {
    const date = new Date();
    date.setDate(date.getDate() - days);
    return date.toISOString().split('T')[0];
}

/** Formats a date string to a more readable format like "Aug 26, 2026" */
function formatDate(dateStr) {
    const date = new Date(dateStr + 'T00:00:00');
    const options = { month: 'short', day: 'numeric', year: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

// =====================================================
// SECTION 3: LOCALSTORAGE FUNCTIONS
// These functions save and load data so it persists
// even after closing or refreshing the browser.
// =====================================================

/**
 * Get subjects from LocalStorage.
 * If no data exists (first visit), create default subjects.
 */
function getSubjects() {
    const stored = localStorage.getItem('studyPlanner_subjects');
    if (stored) {
        return JSON.parse(stored);
    }
    // First time: save defaults and return them
    localStorage.setItem('studyPlanner_subjects', JSON.stringify(DEFAULT_SUBJECTS));
    return [...DEFAULT_SUBJECTS];
}

/**
 * Save subjects array to LocalStorage.
 */
function saveSubjects(subjects) {
    localStorage.setItem('studyPlanner_subjects', JSON.stringify(subjects));
}

/**
 * Get tasks from LocalStorage.
 * If no data exists, create default tasks.
 */
function getTasks() {
    const stored = localStorage.getItem('studyPlanner_tasks');
    if (stored) {
        return JSON.parse(stored);
    }
    // First time: save defaults and return them
    localStorage.setItem('studyPlanner_tasks', JSON.stringify(DEFAULT_TASKS));
    return [...DEFAULT_TASKS];
}

/**
 * Save tasks array to LocalStorage.
 */
function saveTasks(tasks) {
    localStorage.setItem('studyPlanner_tasks', JSON.stringify(tasks));
}

/**
 * Generate a unique ID for new tasks.
 * Finds the highest existing ID and adds 1.
 */
function generateId() {
    const tasks = getTasks();
    if (tasks.length === 0) return 1;
    const maxId = Math.max(...tasks.map(t => t.id));
    return maxId + 1;
}

// =====================================================
// SECTION 4: THEME (DARK MODE) MANAGEMENT
// We save the user's preference so it stays after refresh.
// =====================================================

/** Load the saved theme when any page opens */
function loadTheme() {
    const darkMode = localStorage.getItem('studyPlanner_darkMode');
    if (darkMode === 'true') {
        document.body.classList.add('dark-mode');
        updateThemeButton(true);
    }
}

/** Toggle between light and dark mode */
function toggleTheme() {
    const isDark = document.body.classList.toggle('dark-mode');
    localStorage.setItem('studyPlanner_darkMode', isDark);
    updateThemeButton(isDark);
}

/** Update the theme button text and icon */
function updateThemeButton(isDark) {
    // Desktop sidebar button
    const icon = document.getElementById('themeIcon');
    const text = document.getElementById('themeText');
    if (icon) icon.textContent = isDark ? '☀️' : '🌙';
    if (text) text.textContent = isDark ? 'Light Mode' : 'Dark Mode';

    // Mobile header button
    const mobileBtn = document.getElementById('themeToggleMobile');
    if (mobileBtn) mobileBtn.textContent = isDark ? '☀️' : '🌙';
}

// =====================================================
// SECTION 5: MOBILE SIDEBAR TOGGLE
// On small screens we show a hamburger menu.
// =====================================================

function setupMobileSidebar() {
    const menuBtn = document.getElementById('menuBtn');
    const sidebar = document.getElementById('sidebar');

    if (!menuBtn || !sidebar) return;

    // Create overlay element for closing sidebar on mobile
    let overlay = document.querySelector('.sidebar-overlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.classList.add('sidebar-overlay');
        document.body.appendChild(overlay);
    }

    menuBtn.addEventListener('click', function() {
        sidebar.classList.toggle('active');
        overlay.classList.toggle('active');
    });

    overlay.addEventListener('click', function() {
        sidebar.classList.remove('active');
        overlay.classList.remove('active');
    });
}

// =====================================================
// SECTION 6: TOAST NOTIFICATIONS
// Small popup messages that appear at bottom-right.
// =====================================================

function showToast(message, type = 'success') {
    // Remove any existing toast
    const existingToast = document.querySelector('.toast');
    if (existingToast) existingToast.remove();

    // Create toast element
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    // Show with animation
    setTimeout(() => toast.classList.add('show'), 10);

    // Auto-hide after 3 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 400);
    }, 3000);
}

// =====================================================
// SECTION 7: DASHBOARD-SPECIFIC FUNCTIONS
// These only run on the dashboard page (index.html).
// =====================================================

/** Calculate and display all dashboard statistics */
function updateDashboard() {
    const tasks = getTasks();
    const subjects = getSubjects();

    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;
    const progressPercent = total > 0 ? Math.round((completed / total) * 100) : 0;

    // Update stat cards
    const totalEl = document.getElementById('totalTasks');
    const completedEl = document.getElementById('completedTasks');
    const pendingEl = document.getElementById('pendingTasks');
    const progressEl = document.getElementById('overallProgress');

    if (totalEl) totalEl.textContent = total;
    if (completedEl) completedEl.textContent = completed;
    if (pendingEl) pendingEl.textContent = pending;
    if (progressEl) progressEl.textContent = progressPercent + '%';

    // Update overall progress bar
    const progressBar = document.getElementById('overallProgressBar');
    const progressText = document.getElementById('progressText');
    if (progressBar) progressBar.style.width = progressPercent + '%';
    if (progressText) progressText.textContent = `${completed} of ${total} tasks completed`;

    // Update today's tasks
    updateTodayTasks(tasks);

    // Update recent tasks
    updateRecentTasks(tasks);

    // Update subject progress
    updateSubjectProgress(tasks, subjects);
}

/** Display tasks that are scheduled for today */
function updateTodayTasks(tasks) {
    const container = document.getElementById('todayTasks');
    if (!container) return;

    const today = getTodayDate();
    const todayTasks = tasks.filter(t => t.date === today);

    if (todayTasks.length === 0) {
        container.innerHTML = '<p class="empty-message">No tasks scheduled for today. 🎉</p>';
        return;
    }

    container.innerHTML = todayTasks.map(task => `
        <div class="task-mini-item ${task.completed ? 'completed' : ''}">
            <div class="task-mini-left">
                <input type="checkbox" class="task-mini-checkbox" 
                       ${task.completed ? 'checked' : ''} 
                       onchange="toggleTaskFromDashboard(${task.id})">
                <div class="task-mini-info">
                    <h4>${escapeHTML(task.title)}</h4>
                    <div class="task-mini-meta">
                        <span class="subject-badge">${escapeHTML(task.subject)}</span>
                        <span class="priority-badge priority-${task.priority.toLowerCase()}">${task.priority}</span>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

/** Display the 5 most recent tasks (sorted by date) */
function updateRecentTasks(tasks) {
    const container = document.getElementById('recentTasks');
    if (!container) return;

    if (tasks.length === 0) {
        container.innerHTML = '<p class="empty-message">No tasks yet.</p>';
        return;
    }

    // Sort by date descending, then take the first 5
    const sorted = [...tasks].sort((a, b) => new Date(b.date) - new Date(a.date));
    const recent = sorted.slice(0, 5);

    container.innerHTML = recent.map(task => `
        <div class="task-mini-item ${task.completed ? 'completed' : ''}">
            <div class="task-mini-left">
                <input type="checkbox" class="task-mini-checkbox" 
                       ${task.completed ? 'checked' : ''} 
                       onchange="toggleTaskFromDashboard(${task.id})">
                <div class="task-mini-info">
                    <h4>${escapeHTML(task.title)}</h4>
                    <div class="task-mini-meta">
                        <span class="subject-badge">${escapeHTML(task.subject)}</span>
                        <span>${formatDate(task.date)}</span>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

/** Show a progress bar for each subject on the dashboard */
function updateSubjectProgress(tasks, subjects) {
    const container = document.getElementById('subjectProgressList');
    if (!container) return;

    if (subjects.length === 0) {
        container.innerHTML = '<p class="empty-message">No subjects added yet.</p>';
        return;
    }

    container.innerHTML = subjects.map(subject => {
        const subjectTasks = tasks.filter(t => t.subject === subject);
        const total = subjectTasks.length;
        const completed = subjectTasks.filter(t => t.completed).length;
        const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

        return `
            <div class="subject-progress-item">
                <span class="subject-progress-name">${escapeHTML(subject)}</span>
                <div class="subject-progress-bar-wrapper">
                    <div class="progress-bar-container">
                        <div class="progress-bar" style="width: ${percent}%"></div>
                    </div>
                    <span class="subject-progress-percent">${percent}%</span>
                </div>
            </div>
        `;
    }).join('');
}

/** Toggle a task's completed status from the dashboard */
function toggleTaskFromDashboard(taskId) {
    const tasks = getTasks();
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.completed = !task.completed;
        saveTasks(tasks);
        updateDashboard();
        showToast(task.completed ? 'Task completed! ✅' : 'Task marked as pending');
    }
}

/** Escape HTML to prevent XSS (security best practice) */
function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// =====================================================
// SECTION 8: QUICK ADD TASK MODAL (Dashboard)
// The modal that pops up when you click "Add Task" on
// the dashboard page.
// =====================================================

function setupQuickAddModal() {
    const addBtn = document.getElementById('quickAddTask');
    const modal = document.getElementById('taskModal');
    const closeBtn = document.getElementById('closeModal');
    const cancelBtn = document.getElementById('cancelModal');
    const form = document.getElementById('quickTaskForm');
    const subjectSelect = document.getElementById('taskSubject');

    // Only run this if we're on the dashboard page
    if (!addBtn || !modal) return;

    // Populate the subject dropdown
    function populateSubjects() {
        const subjects = getSubjects();
        subjectSelect.innerHTML = '<option value="">Select Subject</option>';
        subjects.forEach(sub => {
            subjectSelect.innerHTML += `<option value="${escapeHTML(sub)}">${escapeHTML(sub)}</option>`;
        });
    }

    // Open modal
    addBtn.addEventListener('click', function() {
        populateSubjects();
        // Set default date to today
        document.getElementById('taskDate').value = getTodayDate();
        modal.classList.add('active');
    });

    // Close modal
    function closeModal() {
        modal.classList.remove('active');
        form.reset();
    }

    closeBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);

    // Close when clicking outside the modal
    modal.addEventListener('click', function(e) {
        if (e.target === modal) closeModal();
    });

    // Handle form submission
    form.addEventListener('submit', function(e) {
        e.preventDefault();

        const title = document.getElementById('taskTitle').value.trim();
        const subject = document.getElementById('taskSubject').value;
        const date = document.getElementById('taskDate').value;
        const priority = document.getElementById('taskPriority').value;

        // Validate all fields
        if (!title || !subject || !date || !priority) {
            showToast('Please fill in all fields', 'error');
            return;
        }

        // Create new task object
        const newTask = {
            id: generateId(),
            title: title,
            subject: subject,
            date: date,
            priority: priority,
            completed: false
        };

        // Save to LocalStorage
        const tasks = getTasks();
        tasks.push(newTask);
        saveTasks(tasks);

        // Close modal, refresh dashboard, show success message
        closeModal();
        updateDashboard();
        showToast('Task added successfully! 📝');
    });
}

// =====================================================
// SECTION 9: WELCOME MESSAGE
// Shows a time-based greeting on the dashboard.
// =====================================================

function setWelcomeMessage() {
    const el = document.getElementById('welcomeMsg');
    if (!el) return;

    const hour = new Date().getHours();
    let greeting;
    if (hour < 12) greeting = 'Good morning';
    else if (hour < 17) greeting = 'Good afternoon';
    else greeting = 'Good evening';

    el.textContent = `${greeting}, Student! Here's your study overview.`;
}

// =====================================================
// SECTION 10: INITIALIZATION
// This runs when any page loads. It sets up the theme,
// mobile sidebar, and page-specific features.
// =====================================================

document.addEventListener('DOMContentLoaded', function() {
    // Load saved theme (runs on every page)
    loadTheme();

    // Setup mobile sidebar (runs on every page)
    setupMobileSidebar();

    // Setup theme toggle buttons
    const themeToggle = document.getElementById('themeToggle');
    const themeToggleMobile = document.getElementById('themeToggleMobile');
    if (themeToggle) themeToggle.addEventListener('click', toggleTheme);
    if (themeToggleMobile) themeToggleMobile.addEventListener('click', toggleTheme);

    // Dashboard-specific initialization
    // We check if dashboard elements exist to know if we're on the dashboard
    if (document.getElementById('totalTasks') && document.getElementById('quickAddTask')) {
        setWelcomeMessage();
        updateDashboard();
        setupQuickAddModal();
    }
});