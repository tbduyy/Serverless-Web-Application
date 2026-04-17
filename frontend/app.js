// Configuration
// In Week 2, you will replace this with your API Gateway endpoint
const API_BASE_URL = 'https://api.example.com'; // Placeholder
const USER_ID = 'test-user-123'; // Hardcoded for Demo purposes

// DOM Elements
const taskForm = document.getElementById('taskForm');
const taskList = document.getElementById('taskList');
const filterPriority = document.getElementById('filterPriority');
const filterStatus = document.getElementById('filterStatus');
const refreshBtn = document.getElementById('refreshBtn');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toastMessage');

// State
let tasks = [];

// Show Toast Notification
function showToast(message, isError = false) {
    toastMessage.textContent = message;
    toast.style.borderLeft = `4px solid var(--${isError ? 'danger' : 'success'})`;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Fetch Tasks
async function fetchTasks() {
    taskList.innerHTML = '<div class="loading-state">Loading tasks...</div>';
    try {
        // Uncomment once API is ready:
        // const response = await fetch(`${API_BASE_URL}/tasks?userId=${USER_ID}`);
        // if (!response.ok) throw new Error('Failed to fetch tasks');
        // tasks = await response.json();
        
        // Mock data for Week 1 local testing:
        if (tasks.length === 0 && !window.hasFetched) {
            tasks = [
                { taskId: '1', title: 'Complete Cloud Architecture Demo', description: 'Setup DynamoDB and Lambdas', dueDate: '2025-06-15', priority: 'high', status: 'pending' },
                { taskId: '2', title: 'Write Documentation', description: 'Explain Request Flow and Scaling', dueDate: '2025-06-20', priority: 'medium', status: 'done' }
            ];
            window.hasFetched = true;
        }
        
        renderTasks();
    } catch (error) {
        console.error(error);
        showToast('Error loading tasks', true);
        taskList.innerHTML = '<div class="empty-state">Failed to load tasks. Check console.</div>';
    }
}

// Create Task
async function createTask(taskData) {
    try {
        const newTask = {
            ...taskData,
            userId: USER_ID,
            status: 'pending',
            createdAt: new Date().toISOString(),
            taskId: Date.now().toString() // Mock ID for local testing
        };

        // Uncomment once API is ready:
        // const response = await fetch(`${API_BASE_URL}/tasks`, {
        //     method: 'POST',
        //     headers: { 'Content-Type': 'application/json' },
        //     body: JSON.stringify(newTask)
        // });
        // if (!response.ok) throw new Error('Failed to create task');
        
        tasks.unshift(newTask);
        renderTasks();
        showToast('Task added successfully!');
        taskForm.reset();
    } catch (error) {
        console.error(error);
        showToast('Error adding task', true);
    }
}

// Update Task Status
async function updateTaskStatus(taskId, currentStatus) {
    try {
        const newStatus = currentStatus === 'pending' ? 'done' : 'pending';
        
        // Uncomment once API is ready:
        // const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
        //     method: 'PUT',
        //     headers: { 'Content-Type': 'application/json' },
        //     body: JSON.stringify({ status: newStatus, userId: USER_ID })
        // });
        // if (!response.ok) throw new Error('Failed to update task');
        
        const taskIndex = tasks.findIndex(t => t.taskId === taskId);
        if (taskIndex > -1) {
            tasks[taskIndex].status = newStatus;
            renderTasks();
            showToast('Task updated!');
        }
    } catch (error) {
        console.error(error);
        showToast('Error updating task', true);
    }
}

// Delete Task
async function deleteTask(taskId) {
    if (!confirm('Are you sure you want to delete this task?')) return;
    
    try {
        // Uncomment once API is ready:
        // const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
        //     method: 'DELETE',
        //     headers: { 'Content-Type': 'application/json' },
        //     body: JSON.stringify({ userId: USER_ID })
        // });
        // if (!response.ok) throw new Error('Failed to delete task');
        
        tasks = tasks.filter(t => t.taskId !== taskId);
        renderTasks();
        showToast('Task deleted successfully!');
    } catch (error) {
        console.error(error);
        showToast('Error deleting task', true);
    }
}

// Render Tasks
function renderTasks() {
    const pFilter = filterPriority.value;
    const sFilter = filterStatus.value;
    
    const filteredTasks = tasks.filter(task => {
        const matchPriority = pFilter === 'all' || task.priority === pFilter;
        const matchStatus = sFilter === 'all' || task.status === sFilter;
        return matchPriority && matchStatus;
    });

    if (filteredTasks.length === 0) {
        taskList.innerHTML = '<div class="empty-state">No tasks found. Create one above!</div>';
        return;
    }

    taskList.innerHTML = filteredTasks.map(task => `
        <div class="task-item glass-card">
            <div class="task-header">
                <h3 class="task-title">${task.title}</h3>
                <span class="task-status status-${task.status}">${task.status}</span>
            </div>
            <p class="task-desc">${task.description || 'No description provided.'}</p>
            <div class="task-meta">
                <span>📅 ${task.dueDate}</span>
                <span class="priority-${task.priority}">🔥 ${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} Priority</span>
            </div>
            <div class="task-actions">
                <button class="btn btn-small btn-success" onclick="updateTaskStatus('${task.taskId}', '${task.status}')">
                    ${task.status === 'pending' ? '✓ Mark Done' : '↺ Mark Pending'}
                </button>
                <button class="btn btn-small btn-danger" onclick="deleteTask('${task.taskId}')">
                    🗑️ Delete
                </button>
            </div>
        </div>
    `).join('');
}

// Event Listeners
taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const formData = new FormData(taskForm);
    createTask(Object.fromEntries(formData.entries()));
});

filterPriority.addEventListener('change', renderTasks);
filterStatus.addEventListener('change', renderTasks);
refreshBtn.addEventListener('click', fetchTasks);

// Initial load
document.addEventListener('DOMContentLoaded', fetchTasks);
