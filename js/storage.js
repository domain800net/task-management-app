const STORAGE_KEY = "task-manager-tasks";
function loadTasks() {
    try {
        const savedText = localStorage.getItem(STORAGE_KEY);
        if (!savedText) return [];
        const parsed = JSON.parse(savedText);
        if (!Array.isArray(parsed)) return [];
        return parsed.filter(task =>
            task &&
            typeof task.id === "string" &&
            typeof task.title === "string" &&
            ["Low", "Medium", "High"].includes(task.priority) &&
            typeof task.completed === "boolean"
        );
    } catch (error) {
        console.error("Could not load saved tasks:", error);
        return [];
    }
}
function saveTasks(tasks) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
        return true;
    } catch (error) {
        console.error("Could not save tasks:", error);
        return false;
    }
}
