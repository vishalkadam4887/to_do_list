import React, { useEffect, useState, useRef } from "react";

export default function TodoApp() {
    const [tasks, setTasks] = useState(() => {
        try {
            const stored = localStorage.getItem("todos_v1");
            return stored ? JSON.parse(stored) : [];
        } catch (e) {
            return [];
        }
    });

    const [input, setInput] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [filter, setFilter] = useState("all");
    const inputRef = useRef(null);

    useEffect(() => {
        localStorage.setItem("todos_v1", JSON.stringify(tasks));
    }, [tasks]);

    useEffect(() => {
        if (editingId !== null) inputRef.current?.focus();
    }, [editingId]);

    function addTask(e) {
        e?.preventDefault();
        const text = input.trim();
        if (!text) return;
        const newTask = {
            id: Date.now(),
            text,
            completed: false,
            createdAt: new Date().toISOString(),
        };
        setTasks((t) => [newTask, ...t]);
        setInput("");
    }

    function deleteTask(id) {
        setTasks((t) => t.filter((task) => task.id !== id));
        if (editingId === id) setEditingId(null);
    }

    function toggleComplete(id) {
        setTasks((t) => t.map((task) => (task.id === id ? { ...task, completed: !task.completed } : task)));
    }

    function startEditing(id) {
        const task = tasks.find((t) => t.id === id);
        if (!task) return;
        setEditingId(id);
        setInput(task.text);
    }

    function cancelEditing() {
        setEditingId(null);
        setInput("");
    }

    function saveEdit(e) {
        e?.preventDefault();
        const text = input.trim();
        if (!text) return;
        setTasks((t) => t.map((task) => (task.id === editingId ? { ...task, text } : task)));
        setEditingId(null);
        setInput("");
    }

    function clearCompleted() {
        setTasks((t) => t.filter((task) => !task.completed));
    }

    const visibleTasks = tasks.filter((task) => {
        if (filter === "active") return !task.completed;
        if (filter === "completed") return task.completed;
        return true;
    });

    return (

        <div className="container py-5">
            <div className="card shadow-sm card-body">
                    <header className="d-flex justify-content-between align-items-center mb-4">
                        {/* <h1 className="h3 bg outline-danger rounded">To Do List</h1> */}
                        <h1 className="h3 border border-primary rounded p-2 text-primary ">To Do List</h1>
                        <div className="text-muted small">{tasks.length} tasks</div>
                    </header>

                    <form onSubmit={editingId ? saveEdit : addTask} className="d-flex mb-3 gap-2">
                        <input
                            ref={inputRef}
                            type="text"
                            aria-label={editingId ? "Edit task" : "Add task"}
                            placeholder={editingId ? "Edit task..." : "Add a new task..."}
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            className="form-control"
                        />

                        {editingId ? (
                            <>
                                <button type="submit" className="btn btn-primary">Save</button>
                                <button type="button" onClick={cancelEditing} className="btn btn-secondary">Cancel</button>
                            </>
                        ) : (
                            <button type="submit" className="btn btn-primary">Add</button>
                        )}
                    </form>

                    <nav className="d-flex justify-content-between mb-3">
                        <div className="btn-group btn-group-sm" role="group">
                            <button onClick={() => setFilter("all")} className={`btn ${filter === "all" ? "btn-info" : "btn-outline-secondary"}`}>All</button>
                            <button onClick={() => setFilter("active")} className={`btn ${filter === "active" ? "btn-info" : "btn-outline-secondary"}`}>Active</button>
                            <button onClick={() => setFilter("completed")} className={`btn ${filter === "completed" ? "btn-info" : "btn-outline-secondary"}`}>Completed</button>
                        </div>

                        <div>
                            <button onClick={() => setTasks([])} className="btn btn-link btn-sm">Clear all</button>
                            <button onClick={clearCompleted} className="btn btn-link btn-sm">Clear completed</button>
                        </div>
                    </nav>

                    <ul className="list-group">
                        {visibleTasks.length === 0 ? (
                            <li className="list-group-item text-center text-muted">No task — add one ✨</li>
                        ) : (
                            visibleTasks.map((task) => (
                                <li key={task.id} className="list-group-item d-flex justify-content-between align-items-center">
                                    <div className="d-flex align-items-center gap-2">
                                        <input
                                            type="checkbox"
                                            checked={task.completed}
                                            onChange={() => toggleComplete(task.id)}
                                            className="form-check-input"
                                        />
                                        <div>
                                            <div className={task.completed ? "text-decoration-line-through text-muted" : ""}>{task.text}</div>
                                            <small className="text-muted">{new Date(task.createdAt).toLocaleString()}</small>
                                        </div>
                                    </div>

                                    <div className="btn-group btn-group-sm">
                                        <button onClick={() => startEditing(task.id)} className="btn btn-outline-secondary">Edit</button>
                                        <button onClick={() => deleteTask(task.id)} className="btn btn-outline-danger">Delete</button>
                                    </div>
                                </li>
                            ))
                        )}
                    </ul>

                    <footer className="mt-3 small text-muted">
                        Tip: Tick the checkbox to toggle complete. Use the Edit button to update task text.
                    </footer>
                </div>
            </div>
    );
}

