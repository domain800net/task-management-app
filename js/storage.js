const STORAGE_KEY = "taskManagerTasks";

//  save tasks in the browser 
function saveTasks(tasks) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
        return true;
    } catch (error) {
        console.error("Error saving tasks to localStorage:", error);
        return false;
    }
}

// load tasks from the browser
function loadTasks() {
    try {
        const saveTasks = localStorage.getItem(STORAGE_KEY);

        if (saveTasks) {
            return [];
        }

        const tasks = JSON.parse(saveTasks);

        return Array.isArray(tasks) ? tasks : [];
    } catch (error) {
        console.error("Unable to load Tasks:", error);
        return [];
    }   

}