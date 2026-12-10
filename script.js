// Load saved tasks
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";


// Save tasks
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}


// Add a new task
function addTask() {

    const input = document.getElementById("taskInput");
    const dateInput = document.getElementById("taskDate");
    const timeInput = document.getElementById("taskTime");

    const taskName = input.value.trim();
    const taskDate = dateInput.value;
    const taskTime = timeInput.value;

    if (taskName === "") {
        alert("Please enter a task!");
        input.focus();
        return;
    }

    if (taskName.length > 100) {
        alert("Task cannot exceed 100 characters!");
        return;
    }

    if (taskDate === "") {
        alert("Please select a task date!");
        dateInput.focus();
        return;
    }

    if (taskTime === "") {
        alert("Please select a task time!");
        timeInput.focus();
        return;
    }

    tasks.push({
        name: taskName,
        date: taskDate,
        time: taskTime,
        completed: false
    });

    input.value = "";
    dateInput.value = "";
    timeInput.value = "";

    saveTasks();
    displayTasks();

    input.focus();
}


// Filter tasks
function filterTasks(status) {

    currentFilter = status;

    document.querySelectorAll(".task-filters button").forEach(button => {

        button.classList.remove("active");

        if (button.textContent.trim().toLowerCase() === status) {
            button.classList.add("active");
        }

    });

    displayTasks();
}


// Display tasks
function displayTasks() {

    const taskList = document.getElementById("taskList");

    taskList.innerHTML = "";

    // Sort tasks by date and time
    tasks.sort((a, b) => {

        const dateTimeA = `${a.date || "9999-12-31"} ${a.time || "23:59"}`;
        const dateTimeB = `${b.date || "9999-12-31"} ${b.time || "23:59"}`;

        return dateTimeA.localeCompare(dateTimeB);

    });

    // Apply selected filter
    const filteredTasks = tasks
        .map((task, index) => ({ task, index }))
        .filter(item => {

            if (currentFilter === "pending") {
                return !item.task.completed;
            }

            if (currentFilter === "completed") {
                return item.task.completed;
            }

            return true;

        });

    if (filteredTasks.length === 0) {

        taskList.innerHTML =
            "<p class='empty-message'>No tasks to display!</p>";

    }

    filteredTasks.forEach(({ task, index }) => {

        const li = document.createElement("li");

        // Keep original task index for editing
        li.dataset.taskIndex = index;

        const details = document.createElement("div");
        details.className = "task-details";

        const span = document.createElement("span");

        span.className = task.completed
            ? "task-text completed"
            : "task-text";

        span.textContent = task.name;

        const schedule = document.createElement("p");
        schedule.className = "task-schedule";

        schedule.textContent =
    (task.date || "No date") + " | " +
    (task.time || "No time");

// Check task status
if (task.date && task.time && !task.completed) {
    const taskDateTime = new Date(`${task.date}T${task.time}`);
    const currentDateTime = new Date();

    const today = new Date();
    const todayDate =
        today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0") + "-" +
        String(today.getDate()).padStart(2, "0");

    const statusLabel = document.createElement("span");

    if (taskDateTime < currentDateTime) {
        statusLabel.textContent = "Overdue";
        statusLabel.className = "overdue-label";
    } else if (task.date === todayDate) {
        statusLabel.textContent = "Today's Task";
        statusLabel.className = "today-label";
    }else if (task.date > todayDate) {
    statusLabel.textContent = "Upcoming";
    statusLabel.className = "upcoming-label";
}

    if (statusLabel.textContent !== "") {
        details.appendChild(statusLabel);
    }
}

details.appendChild(span);
details.appendChild(schedule);
        const actions = document.createElement("div");
        actions.className = "task-actions";

        // Complete button
        const completeBtn = document.createElement("button");

        completeBtn.textContent = task.completed ? "Undo" : "Done";
        completeBtn.className = "complete-btn";
        completeBtn.onclick = () => toggleTask(index);

        // Edit button
        const editBtn = document.createElement("button");

        editBtn.textContent = "Edit";
        editBtn.className = "edit-btn";
        editBtn.onclick = () => editTask(index);

        // Delete button
        const deleteBtn = document.createElement("button");

        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";
        deleteBtn.onclick = () => deleteTask(index);

        actions.appendChild(completeBtn);
        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);

        li.appendChild(details);
        li.appendChild(actions);

        taskList.appendChild(li);

    });

    updateSummary();
}


// Complete or undo a task
function toggleTask(index) {

    tasks[index].completed = !tasks[index].completed;

    saveTasks();
    displayTasks();
}


// Edit task name, date and time
function editTask(index) {

    const taskList = document.getElementById("taskList");

    const li = taskList.querySelector(
        `[data-task-index="${index}"]`
    );

    if (!li) return;

    const details = li.querySelector(".task-details");
    const actions = li.querySelector(".task-actions");

    // Name input
    const nameInput = document.createElement("input");

    nameInput.type = "text";
    nameInput.value = tasks[index].name;
    nameInput.className = "edit-input";

    // Date input
    const dateInput = document.createElement("input");

    dateInput.type = "date";
    dateInput.value = tasks[index].date || "";

    // Time input
    const timeInput = document.createElement("input");

    timeInput.type = "time";
    timeInput.value = tasks[index].time || "";

    // Show editing fields
    details.innerHTML = "";

    details.appendChild(nameInput);
    details.appendChild(dateInput);
    details.appendChild(timeInput);

    nameInput.focus();

    actions.innerHTML = "";

    // Save button
    const saveBtn = document.createElement("button");

    saveBtn.type = "button";
    saveBtn.textContent = "Save";
    saveBtn.className = "complete-btn";

    saveBtn.onclick = function() {

        const updatedName = nameInput.value.trim();

        if (updatedName === "") {
            alert("Task cannot be empty!");
            nameInput.focus();
            return;
        }

        if (updatedName.length > 100) {
            alert("Task cannot exceed 100 characters!");
            nameInput.focus();
            return;
        }

        if (dateInput.value === "") {
            alert("Please select a date!");
            dateInput.focus();
            return;
        }

        if (timeInput.value === "") {
            alert("Please select a time!");
            timeInput.focus();
            return;
        }

        tasks[index].name = updatedName;
        tasks[index].date = dateInput.value;
        tasks[index].time = timeInput.value;

        saveTasks();
        displayTasks();

    };

    // Cancel button
    const cancelBtn = document.createElement("button");

    cancelBtn.type = "button";
    cancelBtn.textContent = "Cancel";
    cancelBtn.className = "delete-btn";

    cancelBtn.onclick = function() {
        displayTasks();
    };

    actions.appendChild(saveBtn);
    actions.appendChild(cancelBtn);

    // Keyboard navigation while editing
    nameInput.addEventListener("keydown", function(event) {

        if (event.key === "Enter") {
            event.preventDefault();
            dateInput.focus();
        }

        if (event.key === "Escape") {
            displayTasks();
        }

    });

    dateInput.addEventListener("keydown", function(event) {

        if (event.key === "Enter") {
            event.preventDefault();
            timeInput.focus();
        }

        if (event.key === "Escape") {
            displayTasks();
        }

    });

    timeInput.addEventListener("keydown", function(event) {

        if (event.key === "Enter") {
            event.preventDefault();
            saveBtn.click();
        }

        if (event.key === "Escape") {
            displayTasks();
        }

    });

}


// Delete a task
function deleteTask(index) {

    if (confirm("Are you sure you want to delete this task?")) {

        tasks.splice(index, 1);

        saveTasks();
        displayTasks();

    }

}


// Clear completed tasks
function clearCompletedTasks() {

    const completedCount =
        tasks.filter(task => task.completed).length;

    if (completedCount === 0) {
        alert("No completed tasks to clear!");
        return;
    }

    if (confirm("Delete all completed tasks?")) {

        tasks = tasks.filter(task => !task.completed);

        saveTasks();
        displayTasks();

    }

}


// Update task statistics
function updateSummary() {

    const total = tasks.length;

    const completed =
        tasks.filter(task => task.completed).length;

    const pending = total - completed;

    document.getElementById("totalTasks").textContent = total;

    document.getElementById("completedTasks").textContent = completed;

    document.getElementById("pendingTasks").textContent = pending;

}


// Main form keyboard navigation
const taskInput = document.getElementById("taskInput");
const taskDate = document.getElementById("taskDate");
const taskTime = document.getElementById("taskTime");
const taskForm = document.getElementById("taskForm");


// Task name → Date
taskInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        event.preventDefault();
        taskDate.focus();
    }

});


// Date → Time
taskDate.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        event.preventDefault();
        taskTime.focus();
    }

});


// Time → Add task
taskTime.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        event.preventDefault();
        taskForm.requestSubmit();
    }

});


// Form submission
taskForm.addEventListener("submit", function(event) {

    event.preventDefault();
    addTask();

});


// Display saved tasks when page loads
displayTasks();