/* =====================================================
   TASKS.JS - Tasks Page Logic
   
   This file handles:
   1. Displaying all tasks with filters and search
   2. Adding new tasks via form
   3. Marking tasks as completed/pending
   4. Deleting tasks
   5. Filtering by subject, status, priority
   6. Searching tasks by name
   7. Sorting tasks
   ===================================================== */

// --- Shared utility functions (same as other files) ---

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

function generateId() {
    const tasks = getTasks();
    if (tasks.length === 0) return 1;
    return Math.max(...tasks.map(t => t.id)) + 1;
}

function getTodayDate() {
    return new Date().toISOString().split('T')[0];
}

function formatDate(dateStr) {
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function loadTheme() {
    if (localStorage.getItem('studyPlanner_darkMode') === 'true') {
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
    menuBtn.addEventListener('click', () => {
        sidebar.classList.toggle('active');
        overlay.classList.toggle('active');
    });
    overlay.addEventListener('click', () => {
        sidebar.classList.remove('active');
        overlay.classList.remove('active');
    });
}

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

function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// =====================================================
// SECTION 1: POPULATE DROPDOWNS
// Fill subject dropdown in both the add-task form
// and the filter dropdown.
// =====================================================

function populateSubjectDropdowns() {
    const subjects = getSubjects();

    // Add Task form dropdown
    const taskSubjectSelect = document.getElementById('taskSubject');
    if (taskSubjectSelect) {
        taskSubjectSelect.innerHTML = '<option value="">Select Subject</option>';
        subjects.forEach(sub => {
            taskSubjectSelect.innerHTML += `<option value="${escapeHTML(sub)}">${escapeHTML(sub)}</option>`;
        });
    }

    // Filter dropdown
    const filterSubjectSelect = document.getElementById('filterSubject');
    if (filterSubjectSelect) {
        filterSubjectSelect.innerHTML = '<option value="all">All Subjects</option>';
        subjects.forEach(sub => {
            filterSubjectSelect.innerHTML += `<option value="${escapeHTML(sub)}">${escapeHTML(sub)}</option>`;
        });
    }
}

// =====================================================
// SECTION 2: DISPLAY TASKS
// Shows all tasks, applying current filters and search.
// =====================================================

function displayTasks() {
    const allTasks = getTasks();

    // Get current filter/search values
    const searchQuery = (document.getElementById('searchInput')?.value || '').toLowerCase().trim();
    const filterSubject = document.getElementById('filterSubject')?.value || 'all';
    const filterStatus = document.getElementById('filterStatus')?.value || 'all';
    const filterPriority = document.getElementById('filterPriority')?.value || 'all';
    const sortBy = document.getElementById('sortTasks')?.value || 'date-desc';

    // Step 1: Filter the tasks
    let filtered = allTasks.filter(task => {
        // Search filter: check if task title contains the search query
        if (searchQuery && !task.title.toLowerCase().includes(searchQuery)) {
            return false;
        }
        // Subject filter
        if (filterSubject !== 'all' && task.subject !== filterSubject) {
            return false;
        }
        // Status filter
        if (filterStatus === 'completed' && !task.completed) return false;
        if (filterStatus === 'pending' && task.completed) return false;
        // Priority filter
        if (filterPriority !== 'all' && task.priority !== filterPriority) {
            return false;
        }
        return true;
    });

    // Step 2: Sort the tasks
    filtered = sortTasks(filtered, sortBy);

    // Step 3: Update the task count text
    const countEl = document.getElementById('taskCount');
    if (countEl) {
        countEl.textContent = `Showing ${filtered.length} of ${allTasks.length} tasks`;
    }

    // Step 4: Render the tasks
    const container = document.getElementById('tasksList');
    if (!container) return;

    if (filtered.length === 0) {
        container.innerHTML = '<p class="empty-message">No tasks match your filters. Try changing your search or filters.</p>';
        return;
    }

    container.innerHTML = filtered.map(task => `
        <div class="task-item ${task.completed ? 'completed' : ''}">
            <input type="checkbox" class="task-checkbox" 
                   ${task.completed ? 'checked' : ''} 
                   onchange="toggleTask(${task.id})">
            <div class="task-details">
                <div class="task-title">${escapeHTML(task.title)}</div>
                <div class="task-meta">
                    <span class="subject-badge">${escapeHTML(task.subject)}</span>
                    <span>📅 ${formatDate(task.date)}</span>
                    <span class="priority-badge priority-${task.priority.toLowerCase()}">${task.priority}</span>
                    <span>${task.completed ? '✅ Completed' : '⏳ Pending'}</span>
                </div>
            </div>
            <div class="task-actions">
                <button class="btn btn-sm ${task.completed ? 'btn-secondary' : 'btn-success'}" 
                        onclick="toggleTask(${task.id})">
                    ${task.completed ? 'Undo' : 'Done'}
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteTask(${task.id})">
                    Delete
                </button>
            </div>
        </div>
    `).join('');
}

// =====================================================
// SECTION 3: SORT TASKS
// Takes an array of tasks and a sort criteria string,
// returns the sorted array.
// =====================================================

function sortTasks(tasks, sortBy) {
    const priorityOrder = { 'High': 1, 'Medium': 2, 'Low': 3 };

    switch (sortBy) {
        case 'date-desc':
            return tasks.sort((a, b) => new Date(b.date) - new Date(a.date));
        case 'date-asc':
            return tasks.sort((a, b) => new Date(a.date) - new Date(b.date));
        case 'name-asc':
            return tasks.sort((a, b) => a.title.localeCompare(b.title));
        case 'name-desc':
            return tasks.sort((a, b) => b.title.localeCompare(a.title));
        case 'priority':
            return tasks.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
        default:
            return tasks;
    }
}

// =====================================================
// SECTION 4: TOGGLE TASK COMPLETION
// =====================================================

function toggleTask(taskId) {
    const tasks = getTasks();
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.completed = !task.completed;
        saveTasks(tasks);
        displayTasks();
        showToast(task.completed ? 'Task completed! ✅' : 'Task marked as pending');
    }
}

// =====================================================
// SECTION 5: DELETE TASK
// =====================================================

function deleteTask(taskId) {
    if (!confirm('Are you sure you want to delete this task?')) return;

    let tasks = getTasks();
    tasks = tasks.filter(t => t.id !== taskId);
    saveTasks(tasks);
    displayTasks();
    showToast('Task deleted');
}

// =====================================================
// SECTION 6: ADD TASK FORM
// Handles showing the form and processing submissions.
// =====================================================

function setupAddTaskForm() {
    const showBtn = document.getElementById('showAddTaskForm');
    const formCard = document.getElementById('addTaskFormCard');
    const cancelBtn = document.getElementById('cancelTask');
    const form = document.getElementById('taskForm');

    if (!showBtn || !formCard || !form) return;

    // Toggle form visibility
    showBtn.addEventListener('click', function() {
        if (formCard.style.display === 'none' || formCard.style.display === '') {
            formCard.style.display = 'block';
            populateSubjectDropdowns();
            // Set default date to today
            document.getElementById('taskDate').value = getTodayDate();
            document.getElementById('taskTitle').focus();
        } else {
            formCard.style.display = 'none';
        }
    });

    cancelBtn.addEventListener('click', function() {
        formCard.style.display = 'none';
        form.reset();
    });

    // Form submission
    form.addEventListener('submit', function(e) {
        e.preventDefault();

        const title = document.getElementById('taskTitle').value.trim();
        const subject = document.getElementById('taskSubject').value;
        const date = document.getElementById('taskDate').value;
        const priority = document.getElementById('taskPriority').value;

        // Validate
        if (!title) {
            showToast('Please enter a task name', 'error');
            return;
        }
        if (!subject) {
            showToast('Please select a subject', 'error');
            return;
        }
        if (!date) {
            showToast('Please select a date', 'error');
            return;
        }
        if (!priority) {
            showToast('Please select a priority', 'error');
            return;
        }

        // Create task object
        const newTask = {
            id: generateId(),
            title: title,
            subject: subject,
            date: date,
            priority: priority,
            completed: false
        };

        // Save
        const tasks = getTasks();
        tasks.push(newTask);
        saveTasks(tasks);

        // Reset and refresh
        form.reset();
        formCard.style.display = 'none';
        displayTasks();
        showToast('Task added successfully! 📝');
    });
}

// =====================================================
// SECTION 7: SETUP FILTER/SEARCH EVENT LISTENERS
// When any filter changes, re-render the task list.
// =====================================================

function setupFilters() {
    const searchInput = document.getElementById('searchInput');
    const filterSubject = document.getElementById('filterSubject');
    const filterStatus = document.getElementById('filterStatus');
    const filterPriority = document.getElementById('filterPriority');
    const sortTasks = document.getElementById('sortTasks');

    // All of these should trigger a re-display when changed
    if (searchInput) searchInput.addEventListener('input', displayTasks);
    if (filterSubject) filterSubject.addEventListener('change', displayTasks);
    if (filterStatus) filterStatus.addEventListener('change', displayTasks);
    if (filterPriority) filterPriority.addEventListener('change', displayTasks);
    if (sortTasks) sortTasks.addEventListener('change', displayTasks);
}

// =====================================================
// SECTION 8: INITIALIZATION
// =====================================================

document.addEventListener('DOMContentLoaded', function() {
    loadTheme();
    setupMobileSidebar();

    const themeToggle = document.getElementById('themeToggle');
    const themeToggleMobile = document.getElementById('themeToggleMobile');
    if (themeToggle) themeToggle.addEventListener('click', toggleTheme);
    if (themeToggleMobile) themeToggleMobile.addEventListener('click', toggleTheme);

    // Tasks page logic
    populateSubjectDropdowns();
    displayTasks();
    setupAddTaskForm();
    setupFilters();
});