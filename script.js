
const API_URL = "https://studyspace-backend-yvmr.onrender.com/tasks";

const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const addTaskBtn = document.getElementById("addTaskBtn");

let tasks = [];

// Update dashboard statistics and progress bar
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("progress").textContent = percentage + "%";

    document.getElementById("progressBar").style.width = percentage + "%";
}

// Display all tasks
function displayTasks() {
    taskList.innerHTML = "";

    tasks.forEach(task => {
        const li = document.createElement("li");

        const taskText = document.createElement("span");
        taskText.textContent = task.title;

        if (task.completed) {
            li.classList.add("completed");
        }

        // Mark task as completed or incomplete
        taskText.addEventListener("click", async function() {
            try {
                const response = await fetch(`${API_URL}/${task._id}`, {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        completed: !task.completed
                    })
                });

                if (!response.ok) {
                    throw new Error("Could not update task");
                }

                const updatedTask = await response.json();

                tasks = tasks.map(t =>
                    t._id === updatedTask._id ? updatedTask : t
                );

                displayTasks();

            } catch (error) {
                alert(error.message);
            }
        });

        // Delete task
        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.classList.add("delete-btn");

        deleteBtn.addEventListener("click", async function() {
            try {
                const response = await fetch(`${API_URL}/${task._id}`, {
                    method: "DELETE"
                });

                if (!response.ok) {
                    throw new Error("Could not delete task");
                }

                tasks = tasks.filter(t => t._id !== task._id);

                displayTasks();

            } catch (error) {
                alert(error.message);
            }
        });

        li.appendChild(taskText);
        li.appendChild(deleteBtn);

        taskList.appendChild(li);
    });

    updateStats();
}

// Load tasks from MongoDB
async function loadTasks() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Could not load tasks");
        }

        tasks = await response.json();

        displayTasks();

    } catch (error) {
        console.error(error);
        alert("Unable to connect to StudySpace backend!");
    }
}

// Add a new task
async function addTask() {
    const taskName = taskInput.value.trim();

    if (taskName === "") {
        alert("Please enter a task!");
        return;
    }

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title: taskName
            })
        });

        if (!response.ok) {
            throw new Error("Could not add task");
        }

        const data = await response.json();

        tasks.push(data.task);

        taskInput.value = "";

        displayTasks();

    } catch (error) {
        alert(error.message);
    }
}

addTaskBtn.addEventListener("click", addTask);

// Pomodoro timer
let timeLeft = 25 * 60;
let timer = null;

function displayTime() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    document.getElementById("timerDisplay").textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");
}

document.getElementById("startTimer").addEventListener("click", function() {
    if (timer !== null) return;

    timer = setInterval(function() {
        if (timeLeft > 0) {
            timeLeft--;
            displayTime();
        } else {
            clearInterval(timer);
            timer = null;
            alert("Focus session completed!");
        }
    }, 1000);
});

document.getElementById("resetTimer").addEventListener("click", function() {
    clearInterval(timer);
    timer = null;
    timeLeft = 25 * 60;
    displayTime();
});

// AI Study Assistant
document.getElementById("aiButton").addEventListener("click", function() {
    alert("AI Study Assistant coming soon!");
});

// Initial loading
loadTasks();
displayTime();
