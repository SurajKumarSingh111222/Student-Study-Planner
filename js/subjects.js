/* =====================================================
   SUBJECTS.JS - Subjects Page Logic
   
   This file handles:
   1. Displaying subject cards with progress
   2. Adding new subjects
   3. Deleting subjects (with confirmation)
   4. Loading theme & sidebar on this page
   ===================================================== */

// =====================================================
// We need some utility functions from app.js.
// Since each page loads its own JS file, we re-declare
// the shared functions here. In a larger project, you'd
// use modules, but for simplicity we keep them inline.
// =====================================================

// --- LocalStorage Helpers ---

function getSubjects() {
    const stored = localStorage.getItem('studyPlanner_subjects');
    if (stored) return JSON.parse(stored);
    const defaults = ["JavaScript", "DSA", "Python", "DBMS", "Cloud Computing"];
    localStorage.setItem('studyPlanner_subjects', JSON.stringify(defaults));
    return [...defaults];
}

function saveSubjects(subjects) {
    localStorage.setItem('studyPlanner_subjects', JSON.stringify(subjects));
}

function getTasks() {
    const stored = localStorage.getItem('studyPlanner_tasks');
    if (stored) return JSON.parse(stored);
    return [];
}

function saveTasks(tasks) {
    localStorage.setItem('studyPlanner_tasks', JSON.stringify(tasks));
}

// --- Theme Helpers ---

function loadTheme() {
    const darkMode = localStorage.getItem('studyPlanner_darkMode');
    if (darkMode === 'true') {
        document.body.classList.add('dark-mode');
        updateThemeButton(true);
    }
}

function toggleTheme() {
    const isDark = document.body.classList.toggle('dark-mode');
    localStorage.setItem('studyPlanner_darkMode', isDark);
    updateThemeButton(isDark);
}

function updateThemeButton(isDark) {
    const icon = document.getElementById('themeIcon');
    const text = document.getElementById('themeText');
    if (icon) icon.textContent = isDark ? '☀️' : '🌙';
    if (text) text.textContent = isDark ? 'Light Mode' : 'Dark Mode';
    const mobileBtn = document.getElementById('themeToggleMobile');
    if (mobileBtn) mobileBtn.textContent = isDark ? '☀️' : '🌙';
}

// --- Mobile Sidebar ---

function setupMobileSidebar() {
    const menuBtn = document.getElementById('menuBtn');
    const sidebar = document.getElementById('sidebar');
    if (!menuBtn || !sidebar) return;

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

// --- Toast ---

function showToast(message, type = 'success') {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 400);
    }, 3000);
}

// --- HTML Escaping ---

function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// =====================================================
// SECTION 1: DISPLAY SUBJECTS
// Renders all subject cards with their task progress.
// =====================================================

function displaySubjects() {
    const subjects = getSubjects();
    const tasks = getTasks();
    const grid = document.getElementById('subjectsGrid');

    if (!grid) return;

    // If there are no subjects, show an empty message
    if (subjects.length === 0) {
        grid.innerHTML = '<p class="empty-message">No subjects added yet. Click "Add Subject" to get started!</p>';
        return;
    }

    // Build a card for each subject
    grid.innerHTML = subjects.map(subject => {
        // Count tasks belonging to this subject
        const subjectTasks = tasks.filter(t => t.subject === subject);
        const total = subjectTasks.length;
        const completed = subjectTasks.filter(t => t.completed).length;
        const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

        return `
            <div class="subject-card">
                <div class="subject-card-header">
                    <h3>📖 ${escapeHTML(subject)}</h3>
                    <button class="delete-btn" onclick="deleteSubject('${escapeHTML(subject)}')" title="Delete Subject">🗑️</button>
                </div>
                <div class="subject-stats">
                    <span>Total: ${total}</span>
                    <span>Completed: ${completed}</span>
                    <span>Pending: ${total - completed}</span>
                </div>
                <div class="progress-bar-container">
                    <div class="progress-bar" style="width: ${percent}%"></div>
                </div>
                <div class="subject-progress-text">${percent}% Complete</div>
            </div>
        `;
    }).join('');
}

// =====================================================
// SECTION 2: ADD NEW SUBJECT
// Shows/hides the form and adds a subject to the list.
// =====================================================

function setupAddSubjectForm() {
    const addBtn = document.getElementById('addSubjectBtn');
    const formCard = document.getElementById('addSubjectForm');
    const cancelBtn = document.getElementById('cancelSubject');
    const form = document.getElementById('subjectForm');

    if (!addBtn || !formCard || !form) return;

    // Toggle form visibility
    addBtn.addEventListener('click', function() {
        formCard.style.display = formCard.style.display === 'none' ? 'block' : 'none';
        // Focus the input field when form opens
        if (formCard.style.display === 'block') {
            document.getElementById('subjectName').focus();
        }
    });

    cancelBtn.addEventListener('click', function() {
        formCard.style.display = 'none';
        form.reset();
    });

    // Handle form submission
    form.addEventListener('submit', function(e) {
        e.preventDefault();

        const name = document.getElementById('subjectName').value.trim();

        // Validate: not empty
        if (!name) {
            showToast('Please enter a subject name', 'error');
            return;
        }

        // Validate: no duplicates (case-insensitive)
        const subjects = getSubjects();
        if (subjects.some(s => s.toLowerCase() === name.toLowerCase())) {
            showToast('This subject already exists!', 'error');
            return;
        }

        // Add and save
        subjects.push(name);
        saveSubjects(subjects);

        // Reset form, hide it, refresh display
        form.reset();
        formCard.style.display = 'none';
        displaySubjects();
        showToast(`Subject "${name}" added! 📖`);
    });
}

// =====================================================
// SECTION 3: DELETE SUBJECT
// Removes a subject and optionally its tasks too.
// =====================================================

function deleteSubject(subjectName) {
    // Count how many tasks belong to this subject
    const tasks = getTasks();
    const relatedTasks = tasks.filter(t => t.subject === subjectName);

    let message = `Are you sure you want to delete "${subjectName}"?`;
    if (relatedTasks.length > 0) {
        message += `\n\nThis will also delete ${relatedTasks.length} task(s) in this subject.`;
    }

    if (!confirm(message)) return;

    // Remove from subjects array
    let subjects = getSubjects();
    subjects = subjects.filter(s => s !== subjectName);
    saveSubjects(subjects);

    // Remove related tasks
    const remainingTasks = tasks.filter(t => t.subject !== subjectName);
    saveTasks(remainingTasks);

    // Refresh display
    displaySubjects();
    showToast(`Subject "${subjectName}" deleted`);
}

// =====================================================
// SECTION 4: INITIALIZATION
// Runs when subjects.html loads.
// =====================================================

document.addEventListener('DOMContentLoaded', function() {
    loadTheme();
    setupMobileSidebar();

    // Theme toggle
    const themeToggle = document.getElementById('themeToggle');
    const themeToggleMobile = document.getElementById('themeToggleMobile');
    if (themeToggle) themeToggle.addEventListener('click', toggleTheme);
    if (themeToggleMobile) themeToggleMobile.addEventListener('click', toggleTheme);

    // Subjects page logic
    displaySubjects();
    setupAddSubjectForm();
});