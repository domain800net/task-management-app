let tasks = loadTasks();
let currentFilter = "all";
let searchTerm = "";

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const searchInput = document.getElementById("search-input");

const totalTasks = document.getElementById("total-tasks");
const completedTasks = document.getElementById("completed-tasks");
const pendingTasks = document.getElementById("pending-tasks");

// Save changes and refresh the page
function updateApp() {
    const saved = saveTasks(tasks);

    if (!saved) {
        alert("Your changes could not be saved in browser storage.");
    }

    renderTasks();
    updateSummary();
}

// Update the task counters
function updateSummary() {
    const completed = tasks.filter(task => task.completed).length;
    const pending = tasks.length - completed;

    totalTasks.textContent = tasks.length;
    completedTasks.textContent = completed;
    pendingTasks.textContent = pending;
}

// Display tasks on the page
function renderTasks() {
    taskList.replaceChildren();

    const visibleTasks = tasks.filter(task => {
        const matchesSearch = task.text
            .toLowerCase()
            .includes(searchTerm);

        const matchesFilter =
            currentFilter === "all" ||
            (currentFilter === "completed" && task.completed) ||
            (currentFilter === "pending" && !task.completed);

        return matchesSearch && matchesFilter;
    });

    if (visibleTasks.length === 0) {
        const emptyMessage = document.createElement("li");
        emptyMessage.textContent = "No tasks found.";
        taskList.appendChild(emptyMessage);
        return;
    }

    visibleTasks.forEach(task => {
        const li = document.createElement("li");

        const taskText = document.createElement("span");
        taskText.textContent = task.text;

        if (task.completed) {
            taskText.style.textDecoration = "line-through";
            taskText.style.opacity = "0.5";
        }

        const actions = document.createElement("div");

        const editButton = createButton("Edit", "edit", task.id);
        const completeButton = createButton(
            task.completed ? "Undo" : "Complete",
            "complete",
            task.id
        );
        const deleteButton = createButton("Delete", "delete", task.id);

        actions.append(editButton, completeButton, deleteButton);
        li.append(taskText, actions);
        taskList.appendChild(li);
    });
}

// Create task action buttons
function createButton(label, action, id) {
    const button = document.createElement("button");

    button.type = "button";
    button.textContent = label;
    button.dataset.action = action;
    button.dataset.id = id;

    return button;
}

// Add a new task
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const text = taskInput.value.trim();

    if (!text) {
        return;
    }

    tasks.push({
        id: crypto.randomUUID(),
        text: text,
        completed: false,
        createdAt: new Date().toISOString()
    });

    taskInput.value = "";
    updateApp();
});

// Handle Edit, Complete and Delete
taskList.addEventListener("click", function(event) {
    const button = event.target.closest("button");

    if (!button) {
        return;
    }

    const { action, id } = button.dataset;
    const task = tasks.find(task => task.id === id);

    if (!task) {
        return;
    }

    if (action === "complete") {
        task.completed = !task.completed;
    }

    if (action === "edit") {
        const newText = prompt("Edit your task:", task.text);

        if (newText === null) {
            return;
        }

        const trimmedText = newText.trim();

        if (!trimmedText) {
            alert("Task name cannot be empty.");
            return;
        }

        task.text = trimmedText;
    }

    if (action === "delete") {
        const confirmed = confirm("Are you sure you want to delete this task?");

        if (!confirmed) {
            return;
        }

        tasks = tasks.filter(task => task.id !== id);
    }

    updateApp();
});

// Search tasks
searchInput.addEventListener("input", function() {
    searchTerm = searchInput.value.trim().toLowerCase();
    renderTasks();
});

// Filter tasks
document.querySelector(".filters").addEventListener("click", function(event) {
    const button = event.target.closest("button");

    if (!button) {
        return;
    }

    currentFilter = button.dataset.filter;
    renderTasks();
});

// Load and display saved tasks when the app opens
renderTasks();
updateSummary();