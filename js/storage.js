const STORAGE_KEY = "taskManagerTasks";

// Save tasks in the browser
function saveTasks(tasks) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
        return true;
    } catch (error) {
        console.error("Unable to save tasks:", error);
        return false;
    }
}

// Load tasks from the browser
function loadTasks() {
    try {
        const savedTasks = localStorage.getItem(STORAGE_KEY);

        if (!savedTasks) {
            return [];
        }

        const tasks = JSON.parse(savedTasks);

        return Array.isArray(tasks) ? tasks : [];
    } catch (error) {
        console.error("Unable to load tasks:", error);
        return [];
    }
}