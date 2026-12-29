
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const Task = require("./models/Task");

const app = express();

app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
    res.send("Welcome to StudySpace Backend!");
});

// Get all tasks
app.get("/tasks", async (req, res) => {
    try {
        const tasks = await Task.find();
        res.json(tasks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Add a new task
app.post("/tasks", async (req, res) => {
    try {
        const newTask = new Task({
            title: req.body.title
        });

        await newTask.save();

        res.status(201).json({
            message: "Task added successfully!",
            task: newTask
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update task completion status
app.patch("/tasks/:id", async (req, res) => {
    try {
        const updatedTask = await Task.findByIdAndUpdate(
            req.params.id,
            { completed: req.body.completed },
            { returnDocument: "after", runValidators: true }
        );

        if (!updatedTask) {
            return res.status(404).json({ message: "Task not found" });
        }

        res.json(updatedTask);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Delete a task
app.delete("/tasks/:id", async (req, res) => {
    try {
        const deletedTask = await Task.findByIdAndDelete(req.params.id);

        if (!deletedTask) {
            return res.status(404).json({ message: "Task not found" });
        }

        res.json({ message: "Task deleted successfully!" });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Connect to MongoDB and start server
mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully!");

        app.listen(process.env.PORT || 5000, "0.0.0.0", () => {
            console.log("StudySpace backend running!");
        });
    })
    .catch((error) => {
        console.log("MongoDB Connection Error:", error);
    });
