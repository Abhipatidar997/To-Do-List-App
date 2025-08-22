document.addEventListener('DOMContentLoaded', function() {
    const taskInput = document.getElementById('task-input');
    const addBtn = document.getElementById('add-btn');
    const taskList = document.getElementById('task-list');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const notification = document.getElementById('notification');

    let state = {
        tasks: JSON.parse(localStorage.getItem('tasks')) || [],
        currentFilter: 'all',
    };

    function addTask() {
        const taskText = taskInput.value.trim();
        if (taskText === '') {
            showNotification('Task cannot be empty!', 'error');
            return;
        }

        const newTask = {
            id: Date.now(),
            text: taskText,
            completed: false,
        };

        state.tasks.push(newTask);
        taskInput.value = '';
        taskInput.focus();
        saveAndRender();
        showNotification('Task added successfully!', 'success');
    }

    function toggleTask(id) {
        state.tasks = state.tasks.map(task =>
            task.id === id ? { ...task, completed: !task.completed } : task
        );
        saveAndRender();
    }

    function deleteTask(id) {
        state.tasks = state.tasks.filter(task => task.id !== id);
        saveAndRender();
        showNotification('Task deleted successfully!', 'success');
    }
    
    function enterEditMode(taskItem, taskTextSpan) {
        taskItem.classList.add('editing');
        const currentText = taskTextSpan.textContent;
        const editInput = document.createElement('input');
        editInput.type = 'text';
        editInput.className = 'edit-input';
        editInput.value = currentText;

        taskTextSpan.style.display = 'none';
        taskItem.querySelector('.task-actions').style.display = 'none';
        taskItem.insertBefore(editInput, taskTextSpan.nextSibling);
        editInput.focus();

        const finishEditing = () => {
            const newText = editInput.value.trim();
            if (newText && newText !== currentText) {
                updateTaskText(Number(taskItem.dataset.id), newText);
                showNotification('Task updated!', 'success');
            }
            exitEditMode(taskItem, taskTextSpan); 
        };

        editInput.addEventListener('blur', finishEditing);
        editInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                finishEditing();
            }
        });
    }

    function updateTaskText(id, newText) {
        state.tasks = state.tasks.map(task =>
            task.id === id ? { ...task, text: newText } : task
        );
        saveAndRender();
    }

    function exitEditMode(taskItem, taskTextSpan) {
        const editInput = taskItem.querySelector('.edit-input');
        if (editInput) {
            taskItem.removeChild(editInput);
        }
        taskItem.classList.remove('editing');
        taskTextSpan.style.display = 'inline';
        taskItem.querySelector('.task-actions').style.display = 'flex';
    }

    function renderTasks() {
        const filteredTasks = state.tasks.filter(task => {
            if (state.currentFilter === 'active') return !task.completed;
            if (state.currentFilter === 'completed') return task.completed;
            return true;
        });

        taskList.innerHTML = '';

        if (filteredTasks.length === 0) {
            const emptyStateMessage = `
                <div class="empty-state">
                    <p>You have no ${state.currentFilter !== 'all' ? state.currentFilter : ''} tasks.</p>
                </div>`;
            taskList.innerHTML = emptyStateMessage;
            return;
        }

        filteredTasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''}`;
            li.dataset.id = task.id;

            li.innerHTML = `
                <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} aria-label="Mark task as complete">
                <span class="task-text">${task.text}</span>
                <div class="task-actions">
                    <button class="edit-btn" aria-label="Edit task"><i class="fas fa-edit"></i></button>
                    <button class="delete-btn" aria-label="Delete task"><i class="fas fa-trash-alt"></i></button>
                </div>
            `;
            taskList.appendChild(li);
        });
    }

    function setupEventListeners() {
        addBtn.addEventListener('click', addTask);
        taskInput.addEventListener('keypress', e => {
            if (e.key === 'Enter') addTask();
        });

        taskList.addEventListener('click', e => {
            const taskItem = e.target.closest('.task-item');
            if (!taskItem) return;

            const taskId = Number(taskItem.dataset.id);

            if (e.target.matches('.task-checkbox')) {
                toggleTask(taskId);
            }
            else if (e.target.closest('.delete-btn')) {
                if (confirm('Are you sure you want to delete this task?')) {
                    deleteTask(taskId);
                }
            }
            else if (e.target.closest('.edit-btn')) {
                const taskTextSpan = taskItem.querySelector('.task-text');
                enterEditMode(taskItem, taskTextSpan);
            }
        });

        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                state.currentFilter = btn.dataset.filter;
                renderTasks();
            });
        });
    }

    function saveAndRender() {
        localStorage.setItem('tasks', JSON.stringify(state.tasks));
        renderTasks();
    }

    function showNotification(message, type) {
        notification.textContent = message;
        notification.className = `notification ${type} show`;
        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }

    function init() {
        setupEventListeners();
        renderTasks();
    }

    init();
});