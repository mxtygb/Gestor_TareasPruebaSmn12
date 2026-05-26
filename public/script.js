// URL relativa para evitar problemas de CORS
const API_URL = '/api/tareas';

// API Key requerida por el middleware de autenticación
const API_KEY = 'eval-s12-2024';

const taskList = document.getElementById('taskList');
const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const errorDiv = document.getElementById('error');
const totalTareas = document.getElementById('totalTareas');

function showError(message) {
    errorDiv.style.display = 'block';
    errorDiv.textContent = message;
    setTimeout(() => {
        errorDiv.style.display = 'none';
    }, 3000);
}

async function loadTasks() {
    try {
        console.log('Cargando tareas...');
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('Tareas cargadas:', data);

        // El backend ahora devuelve { ok, total, items }
        const tasks = data.items !== undefined ? data.items : data;
        renderTasks(tasks);

    } catch (error) {
        console.error('Error cargando tareas:', error);
        showError('Error cargando tareas. Verifica que el servidor esté corriendo.');
    }
}

function renderTasks(tasks) {
    taskList.innerHTML = '';
    totalTareas.textContent = tasks.length;

    if (tasks.length === 0) {
        taskList.innerHTML = `
            <li class="task">
                <span class="task-text">No hay tareas disponibles</span>
            </li>
        `;
        return;
    }

    tasks.forEach(task => {
        const li = document.createElement('li');
        li.className = task.completada ? 'task completed' : 'task';
        li.innerHTML = `
            <span class="task-text">${task.descripcion}</span>
            <div class="actions">
                ${!task.completada ? `<button class="complete-btn">✓</button>` : ''}
                <button class="delete-btn">🗑</button>
            </div>
        `;

        const completeBtn = li.querySelector('.complete-btn');
        if (completeBtn) {
            completeBtn.addEventListener('click', () => completeTask(task.id));
        }
        li.querySelector('.delete-btn').addEventListener('click', () => deleteTask(task.id));

        taskList.appendChild(li);
    });
}

async function addTask() {
    const descripcion = taskInput.value.trim();

    if (!descripcion) {
        showError('La tarea no puede estar vacía');
        return;
    }

    try {
        console.log('Agregando tarea:', descripcion);

        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': API_KEY          // ← header de autenticación
            },
            body: JSON.stringify({ descripcion })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error || 'Error del servidor');
        }

        const data = await response.json();
        console.log('Tarea agregada:', data);

        taskInput.value = '';
        loadTasks();

    } catch (error) {
        console.error('Error agregando tarea:', error);
        showError(error.message || 'Error agregando tarea');
    }
}

async function completeTask(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: {
                'x-api-key': API_KEY          // ← header de autenticación
            }
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error || 'Error al completar tarea');
        }

        loadTasks();

    } catch (error) {
        showError(error.message || 'Error completando tarea');
    }
}

async function deleteTask(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE',
            headers: {
                'x-api-key': API_KEY          // ← header de autenticación
            }
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error || 'Error al eliminar tarea');
        }

        loadTasks();

    } catch (error) {
        showError(error.message || 'Error eliminando tarea');
    }
}

addTaskBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});

loadTasks();
