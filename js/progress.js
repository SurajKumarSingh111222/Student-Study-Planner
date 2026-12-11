/* =====================================================
   PROGRESS.JS - Progress Page Logic
   
   This file handles:
   1. Displaying overall stats
   2. Drawing charts with Chart.js
   3. Showing subject-wise progress bars
   4. Calculating study statistics
   ===================================================== */

// --- Shared utility functions ---

function getSubjects() {
    const stored = localStorage.getItem('studyPlanner_subjects');
    if (stored) return JSON.parse(stored);
    return [];
}

function getTasks() {
    const stored = localStorage.getItem('studyPlanner_tasks');
    if (stored) return JSON.parse(stored);
    return [];
}

function getTodayDate() {
    return new Date().toISOString().split('T')[0];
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
    // Re-draw charts to match new theme colors
    drawAllCharts();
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

function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// =====================================================
// SECTION 1: UPDATE STATISTICS CARDS
// =====================================================

function updateStats() {
    const tasks = getTasks();
    const subjects = getSubjects();

    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;

    const totalEl = document.getElementById('totalTasks');
    const completedEl = document.getElementById('completedTasks');
    const pendingEl = document.getElementById('pendingTasks');
    const subjectsEl = document.getElementById('totalSubjects');

    if (totalEl) totalEl.textContent = total;
    if (completedEl) completedEl.textContent = completed;
    if (pendingEl) pendingEl.textContent = pending;
    if (subjectsEl) subjectsEl.textContent = subjects.length;
}

// =====================================================
// SECTION 2: BIG PROGRESS CIRCLE
// Uses a conic-gradient CSS trick to show a circle.
// =====================================================

function updateBigProgress() {
    const tasks = getTasks();
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

    const circle = document.getElementById('bigProgressCircle');
    const percentText = document.getElementById('bigProgressPercent');
    const summary = document.getElementById('progressSummary');

    if (percentText) percentText.textContent = percent + '%';

    if (circle) {
        // The conic-gradient creates the colored arc
        const color = document.body.classList.contains('dark-mode') ? '#4361ee' : '#4361ee';
        const bgColor = document.body.classList.contains('dark-mode') ? '#1a1a2e' : '#f0f2f5';
        circle.style.background = `conic-gradient(${color} ${percent * 3.6}deg, ${bgColor} ${percent * 3.6}deg)`;
    }

    if (summary) {
        if (total === 0) {
            summary.textContent = "You haven't added any tasks yet. Start by adding subjects and tasks!";
        } else if (percent === 100) {
            summary.textContent = "🎉 Amazing! You've completed all your study tasks! Keep up the great work!";
        } else if (percent >= 75) {
            summary.textContent = `Great progress! You've completed ${completed} out of ${total} tasks. Almost there!`;
        } else if (percent >= 50) {
            summary.textContent = `Good job! You're halfway through with ${completed} of ${total} tasks done. Keep going!`;
        } else if (percent >= 25) {
            summary.textContent = `You've completed ${completed} of ${total} tasks. Stay consistent and you'll reach your goals!`;
        } else {
            summary.textContent = `You've completed ${completed} of ${total} tasks. Let's pick up the pace! 💪`;
        }
    }
}

// =====================================================
// SECTION 3: CHARTS USING CHART.JS
// We store chart instances so we can destroy them before
// re-creating (needed when toggling dark mode).
// =====================================================

let completionChartInstance = null;
let priorityChartInstance = null;
let subjectChartInstance = null;

function getChartTextColor() {
    return document.body.classList.contains('dark-mode') ? '#aaaaaa' : '#555555';
}

function getChartGridColor() {
    return document.body.classList.contains('dark-mode') ? '#2a2a3e' : '#e0e0e0';
}

/** Draw all three charts */
function drawAllCharts() {
    drawCompletionChart();
    drawPriorityChart();
    drawSubjectChart();
}

/** Doughnut chart: Completed vs Pending */
function drawCompletionChart() {
    const canvas = document.getElementById('completionChart');
    if (!canvas) return;

    // Destroy old chart if it exists
    if (completionChartInstance) {
        completionChartInstance.destroy();
    }

    const tasks = getTasks();
    const completed = tasks.filter(t => t.completed).length;
    const pending = tasks.length - completed;

    completionChartInstance = new Chart(canvas, {
        type: 'doughnut',
        data: {
            labels: ['Completed', 'Pending'],
            datasets: [{
                data: [completed, pending],
                backgroundColor: ['#2ecc71', '#e74c3c'],
                borderWidth: 0,
                hoverOffset: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: getChartTextColor(),
                        padding: 16,
                        font: { size: 13, family: 'Inter' }
                    }
                }
            }
        }
    });
}

/** Doughnut chart: Tasks by Priority */
function drawPriorityChart() {
    const canvas = document.getElementById('priorityChart');
    if (!canvas) return;

    if (priorityChartInstance) {
        priorityChartInstance.destroy();
    }

    const tasks = getTasks();
    const high = tasks.filter(t => t.priority === 'High').length;
    const medium = tasks.filter(t => t.priority === 'Medium').length;
    const low = tasks.filter(t => t.priority === 'Low').length;

    priorityChartInstance = new Chart(canvas, {
        type: 'doughnut',
        data: {
            labels: ['High', 'Medium', 'Low'],
            datasets: [{
                data: [high, medium, low],
                backgroundColor: ['#e74c3c', '#f39c12', '#2ecc71'],
                borderWidth: 0,
                hoverOffset: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: getChartTextColor(),
                        padding: 16,
                        font: { size: 13, family: 'Inter' }
                    }
                }
            }
        }
    });
}

/** Bar chart: Tasks per Subject (completed vs pending) */
function drawSubjectChart() {
    const canvas = document.getElementById('subjectChart');
    if (!canvas) return;

    if (subjectChartInstance) {
        subjectChartInstance.destroy();
    }

    const subjects = getSubjects();
    const tasks = getTasks();

    const labels = subjects;
    const completedData = subjects.map(sub =>
        tasks.filter(t => t.subject === sub && t.completed).length
    );
    const pendingData = subjects.map(sub =>
        tasks.filter(t => t.subject === sub && !t.completed).length
    );

    subjectChartInstance = new Chart(canvas, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Completed',
                    data: completedData,
                    backgroundColor: '#2ecc71',
                    borderRadius: 6
                },
                {
                    label: 'Pending',
                    data: pendingData,
                    backgroundColor: '#e74c3c',
                    borderRadius: 6
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    ticks: { color: getChartTextColor(), font: { family: 'Inter' } },
                    grid: { display: false }
                },
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: getChartTextColor(),
                        stepSize: 1,
                        font: { family: 'Inter' }
                    },
                    grid: { color: getChartGridColor() }
                }
            },
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: getChartTextColor(),
                        padding: 16,
                        font: { size: 13, family: 'Inter' }
                    }
                }
            }
        }
    });
}

// =====================================================
// SECTION 4: SUBJECT-WISE PROGRESS BARS
// =====================================================

function updateSubjectProgressBars() {
    const subjects = getSubjects();
    const tasks = getTasks();
    const container = document.getElementById('subjectProgressBars');

    if (!container) return;

    if (subjects.length === 0) {
        container.innerHTML = '<p class="empty-message">No subjects to show progress for.</p>';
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

// =====================================================
// SECTION 5: STUDY STATISTICS
// Calculates interesting stats about the user's tasks.
// =====================================================

function updateStatistics() {
    const tasks = getTasks();
    const subjects = getSubjects();
    const today = getTodayDate();

    // Most active subject (most tasks)
    let mostActive = '-';
    if (subjects.length > 0) {
        let maxCount = 0;
        subjects.forEach(sub => {
            const count = tasks.filter(t => t.subject === sub).length;
            if (count > maxCount) {
                maxCount = count;
                mostActive = sub;
            }
        });
        if (maxCount === 0) mostActive = '-';
    }
    const mostActiveEl = document.getElementById('mostActiveSubject');
    if (mostActiveEl) mostActiveEl.textContent = mostActive;

    // Highest completion rate subject
    let highestCompletion = '-';
    let highestPercent = 0;
    subjects.forEach(sub => {
        const subTasks = tasks.filter(t => t.subject === sub);
        if (subTasks.length > 0) {
            const percent = Math.round(
                (subTasks.filter(t => t.completed).length / subTasks.length) * 100
            );
            if (percent > highestPercent) {
                highestPercent = percent;
                highestCompletion = `${sub} (${percent}%)`;
            }
        }
    });
    const highCompEl = document.getElementById('highestCompletion');
    if (highCompEl) highCompEl.textContent = highestCompletion;

    // High priority tasks count
    const highPriority = tasks.filter(t => t.priority === 'High' && !t.completed).length;
    const highPriorityEl = document.getElementById('highPriorityCount');
    if (highPriorityEl) highPriorityEl.textContent = highPriority;

    // Tasks due today
    const dueToday = tasks.filter(t => t.date === today && !t.completed).length;
    const dueTodayEl = document.getElementById('dueTodayCount');
    if (dueTodayEl) dueTodayEl.textContent = dueToday;

    // Overdue tasks (past date and not completed)
    const overdue = tasks.filter(t => t.date < today && !t.completed).length;
    const overdueEl = document.getElementById('overdueCount');
    if (overdueEl) overdueEl.textContent = overdue;

    // Overall completion rate
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
    const rateEl = document.getElementById('completionRate');
    if (rateEl) rateEl.textContent = rate + '%';
}

// =====================================================
// SECTION 6: INITIALIZATION
// =====================================================

document.addEventListener('DOMContentLoaded', function() {
    loadTheme();
    setupMobileSidebar();

    const themeToggle = document.getElementById('themeToggle');
    const themeToggleMobile = document.getElementById('themeToggleMobile');
    if (themeToggle) themeToggle.addEventListener('click', toggleTheme);
    if (themeToggleMobile) themeToggleMobile.addEventListener('click', toggleTheme);

    // Progress page logic
    updateStats();
    updateBigProgress();
    drawAllCharts();
    updateSubjectProgressBars();
    updateStatistics();
});