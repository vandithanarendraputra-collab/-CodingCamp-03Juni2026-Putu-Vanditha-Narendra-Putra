/* =============================================
   PRODUCTIVITY DASHBOARD — app.js
   Features: Greeting, Focus Timer, To-Do List,
             Quick Links, Dark Mode, Custom Name,
             Custom Timer Duration, No Duplicates,
             Sort Tasks
   ============================================= */

"use strict";

// =============================================
// STORAGE HELPERS
// =============================================
const Storage = {
    get(key, fallback = null) {
        try {
            const item = localStorage.getItem(key);
            return item !== null ? JSON.parse(item) : fallback;
        } catch {
            return fallback;
        }
    },
    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (e) {
            console.warn("localStorage write failed:", e);
        }
    }
};

// =============================================
// UNIQUE ID GENERATOR
// =============================================
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

// =============================================
// THEME MODULE
// =============================================
const Theme = {
    init() {
        const saved = Storage.get("theme", "light");
        this.apply(saved);
    },
    toggle() {
        const current = Storage.get("theme", "light");
        const next = current === "light" ? "dark" : "light";
        this.apply(next);
        Storage.set("theme", next);
    },
    apply(theme) {
        document.documentElement.setAttribute("data-theme", theme);
        const icon = document.querySelector(".theme-icon");
        if (icon) icon.textContent = theme === "dark" ? "☀️" : "🌙";
    }
};

// =============================================
// GREETING MODULE
// =============================================
const Greeting = {
    elements: {
        greeting: null,
        nameDisplay: null,
        currentTime: null,
        currentDate: null
    },
    interval: null,

    init() {
        this.elements.greeting    = document.getElementById("greeting");
        this.elements.nameDisplay = document.getElementById("nameDisplay");
        this.elements.currentTime = document.getElementById("currentTime");
        this.elements.currentDate = document.getElementById("currentDate");

        this.update();
        this.interval = setInterval(() => this.update(), 1000);

        const savedName = Storage.get("userName", "");
        this.renderName(savedName);
    },

    update() {
        const now = new Date();

        // Time (HH:MM:SS)
        this.elements.currentTime.textContent = now.toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false
        });

        // Date
        this.elements.currentDate.textContent = now.toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        });

        // Greeting
        const hour = now.getHours();
        let greet;
        if (hour >= 5 && hour < 12)       greet = "Good morning";
        else if (hour >= 12 && hour < 17) greet = "Good afternoon";
        else if (hour >= 17 && hour < 21) greet = "Good evening";
        else                              greet = "Good night";

        const name = Storage.get("userName", "");
        this.elements.greeting.textContent = name
            ? `${greet}, ${name}!`
            : `${greet}!`;
    },

    renderName(name) {
        if (this.elements.nameDisplay) {
            this.elements.nameDisplay.textContent = name ? name : "";
        }
    },

    setName(name) {
        Storage.set("userName", name.trim());
        this.renderName(name.trim());
        this.update();
    }
};

// =============================================
// TIMER MODULE
// =============================================
const Timer = {
    interval: null,
    isRunning: false,
    totalSeconds: 0,
    defaultMinutes: 25,

    elements: {
        display: null,
        startBtn: null,
        pauseBtn: null,
        resetBtn: null
    },

    init() {
        this.elements.display  = document.getElementById("timerDisplay");
        this.elements.startBtn = document.getElementById("startBtn");
        this.elements.pauseBtn = document.getElementById("pauseBtn");
        this.elements.resetBtn = document.getElementById("resetBtn");

        this.defaultMinutes = Storage.get("timerDuration", 25);

        const savedState = Storage.get("timerState", null);
        if (savedState && savedState.timeRemaining > 0) {
            this.totalSeconds = savedState.timeRemaining;
        } else {
            this.totalSeconds = this.defaultMinutes * 60;
        }

        this.renderDisplay();
    },

    start() {
        if (this.isRunning) return;
        if (this.totalSeconds <= 0) return;

        this.isRunning = true;
        this.elements.display.classList.add("running");
        this.elements.display.classList.remove("finished");
        this.elements.startBtn.disabled = true;
        this.elements.pauseBtn.disabled = false;

        this.interval = setInterval(() => {
            this.totalSeconds--;
            this.saveState();
            this.renderDisplay();

            if (this.totalSeconds <= 0) {
                this.finish();
            }
        }, 1000);
    },

    pause() {
        if (!this.isRunning) return;
        clearInterval(this.interval);
        this.isRunning = false;
        this.elements.display.classList.remove("running");
        this.elements.startBtn.disabled = false;
        this.elements.pauseBtn.disabled = true;
        this.saveState();
    },

    reset() {
        clearInterval(this.interval);
        this.isRunning = false;
        this.totalSeconds = this.defaultMinutes * 60;
        this.elements.display.classList.remove("running", "finished");
        this.elements.startBtn.disabled = false;
        this.elements.pauseBtn.disabled = true;
        this.renderDisplay();
        Storage.set("timerState", { timeRemaining: this.totalSeconds, isRunning: false });
    },

    finish() {
        clearInterval(this.interval);
        this.isRunning = false;
        this.totalSeconds = 0;
        this.elements.display.classList.remove("running");
        this.elements.display.classList.add("finished");
        this.elements.startBtn.disabled = false;
        this.elements.pauseBtn.disabled = true;
        this.renderDisplay();
        Storage.set("timerState", { timeRemaining: 0, isRunning: false });

        // Browser notification if permission granted
        if (Notification && Notification.permission === "granted") {
            new Notification("Focus Timer", { body: "Time's up! Great work." });
        }
    },

    setDuration(minutes) {
        const mins = parseInt(minutes, 10);
        if (isNaN(mins) || mins < 1 || mins > 120) return false;
        this.defaultMinutes = mins;
        Storage.set("timerDuration", mins);
        this.reset();
        return true;
    },

    saveState() {
        Storage.set("timerState", {
            timeRemaining: this.totalSeconds,
            isRunning: false // don't auto-resume across reloads
        });
    },

    renderDisplay() {
        const m = Math.floor(this.totalSeconds / 60);
        const s = this.totalSeconds % 60;
        this.elements.display.textContent =
            String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
    }
};

// =============================================
// TODO MODULE
// =============================================
const Todo = {
    tasks: [],
    sorted: false,

    elements: {
        list: null,
        input: null,
        form: null,
        warning: null,
        sortBtn: null
    },

    init() {
        this.elements.list    = document.getElementById("todoList");
        this.elements.input   = document.getElementById("todoInput");
        this.elements.form    = document.getElementById("todoForm");
        this.elements.warning = document.getElementById("duplicateWarning");
        this.elements.sortBtn = document.getElementById("sortTasksBtn");

        this.tasks  = Storage.get("tasks", []);
        this.sorted = Storage.get("tasksSorted", false);
        if (this.sorted) this.elements.sortBtn.classList.add("active");

        this.render();
    },

    add(text) {
        const trimmed = text.trim();
        if (!trimmed) return;

        // Duplicate check (case-insensitive)
        const isDuplicate = this.tasks.some(
            t => t.text.toLowerCase() === trimmed.toLowerCase()
        );

        if (isDuplicate) {
            this.showWarning();
            return;
        }

        this.hideWarning();
        this.tasks.push({
            id: generateId(),
            text: trimmed,
            completed: false,
            createdAt: Date.now()
        });
        this.save();
        this.render();
        this.elements.input.value = "";
    },

    toggle(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            this.save();
            this.render();
        }
    },

    delete(id) {
        this.tasks = this.tasks.filter(t => t.id !== id);
        this.save();
        this.render();
    },

    startEdit(id) {
        const item = document.querySelector(`[data-id="${id}"]`);
        if (!item) return;

        const textSpan = item.querySelector(".todo-text");
        const currentText = textSpan.textContent;

        // Replace text with input
        const input = document.createElement("input");
        input.type = "text";
        input.value = currentText;
        input.className = "todo-edit-input";
        input.setAttribute("aria-label", "Edit task");
        textSpan.replaceWith(input);
        input.focus();
        input.select();

        // Update action buttons
        const editBtn = item.querySelector(".edit");
        if (editBtn) {
            editBtn.textContent = "✔";
            editBtn.className = "btn-icon save";
            editBtn.setAttribute("aria-label", "Save task");
            editBtn.onclick = () => this.saveEdit(id);
        }

        input.addEventListener("keydown", (e) => {
            if (e.key === "Enter") this.saveEdit(id);
            if (e.key === "Escape") this.cancelEdit(id, currentText);
        });
    },

    saveEdit(id) {
        const item = document.querySelector(`[data-id="${id}"]`);
        if (!item) return;

        const input = item.querySelector(".todo-edit-input");
        if (!input) return;

        const newText = input.value.trim();
        if (!newText) return;

        // Check duplicate (excluding current task)
        const isDuplicate = this.tasks.some(
            t => t.id !== id && t.text.toLowerCase() === newText.toLowerCase()
        );

        if (isDuplicate) {
            this.showWarning();
            return;
        }

        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.text = newText;
            this.hideWarning();
            this.save();
            this.render();
        }
    },

    cancelEdit(id, originalText) {
        this.render();
    },

    toggleSort() {
        this.sorted = !this.sorted;
        Storage.set("tasksSorted", this.sorted);
        if (this.sorted) {
            this.elements.sortBtn.classList.add("active");
        } else {
            this.elements.sortBtn.classList.remove("active");
        }
        this.render();
    },

    getDisplayTasks() {
        const tasks = [...this.tasks];
        if (this.sorted) {
            tasks.sort((a, b) => {
                if (a.completed === b.completed) return 0;
                return a.completed ? 1 : -1;
            });
        }
        return tasks;
    },

    save() {
        Storage.set("tasks", this.tasks);
    },

    showWarning() {
        this.elements.warning.classList.remove("hidden");
        setTimeout(() => this.hideWarning(), 2500);
    },

    hideWarning() {
        this.elements.warning.classList.add("hidden");
    },

    render() {
        const displayTasks = this.getDisplayTasks();
        this.elements.list.innerHTML = "";

        if (displayTasks.length === 0) {
            this.elements.list.innerHTML =
                '<li class="todo-empty">No tasks yet. Add one above!</li>';
            return;
        }

        displayTasks.forEach(task => {
            const li = document.createElement("li");
            li.className = `todo-item${task.completed ? " completed" : ""}`;
            li.setAttribute("data-id", task.id);

            li.innerHTML = `
                <input 
                    type="checkbox" 
                    class="todo-checkbox" 
                    ${task.completed ? "checked" : ""}
                    aria-label="Mark task as ${task.completed ? "incomplete" : "complete"}"
                >
                <span class="todo-text">${escapeHtml(task.text)}</span>
                <div class="todo-actions">
                    <button class="btn-icon edit" aria-label="Edit task" title="Edit">✏️</button>
                    <button class="btn-icon delete" aria-label="Delete task" title="Delete">🗑️</button>
                </div>
            `;

            const checkbox = li.querySelector(".todo-checkbox");
            checkbox.addEventListener("change", () => this.toggle(task.id));

            const editBtn = li.querySelector(".edit");
            editBtn.addEventListener("click", () => this.startEdit(task.id));

            const deleteBtn = li.querySelector(".delete");
            deleteBtn.addEventListener("click", () => this.delete(task.id));

            this.elements.list.appendChild(li);
        });
    }
};

// =============================================
// QUICK LINKS MODULE
// =============================================
const QuickLinks = {
    links: [],

    elements: {
        list: null
    },

    init() {
        this.elements.list = document.getElementById("linksList");
        this.links = Storage.get("quickLinks", [
            { id: generateId(), label: "Gmail",   url: "https://gmail.com" },
            { id: generateId(), label: "GitHub",  url: "https://github.com" },
            { id: generateId(), label: "YouTube", url: "https://youtube.com" }
        ]);
        this.save();
        this.render();
    },

    add(label, url) {
        const trimLabel = label.trim();
        let trimUrl = url.trim();

        if (!trimLabel || !trimUrl) return false;

        // Ensure URL has protocol
        if (!trimUrl.startsWith("http://") && !trimUrl.startsWith("https://")) {
            trimUrl = "https://" + trimUrl;
        }

        this.links.push({ id: generateId(), label: trimLabel, url: trimUrl });
        this.save();
        this.render();
        return true;
    },

    delete(id) {
        this.links = this.links.filter(l => l.id !== id);
        this.save();
        this.render();
    },

    save() {
        Storage.set("quickLinks", this.links);
    },

    render() {
        this.elements.list.innerHTML = "";

        if (this.links.length === 0) {
            this.elements.list.innerHTML =
                '<span class="links-empty">No links yet. Add one below!</span>';
            return;
        }

        this.links.forEach(link => {
            const div = document.createElement("div");
            div.className = "link-item";
            div.setAttribute("data-id", link.id);

            // Anchor for opening link
            const a = document.createElement("a");
            a.href = link.url;
            a.target = "_blank";
            a.rel = "noopener noreferrer";
            a.className = "link-btn";
            a.textContent = escapeHtml(link.label);

            const delBtn = document.createElement("button");
            delBtn.className = "link-delete";
            delBtn.setAttribute("aria-label", `Remove ${link.label}`);
            delBtn.textContent = "✕";
            delBtn.addEventListener("click", () => this.delete(link.id));

            div.appendChild(a);
            div.appendChild(delBtn);
            this.elements.list.appendChild(div);
        });
    }
};

// =============================================
// MODAL HELPER
// =============================================
const Modal = {
    open(id) {
        const modal = document.getElementById(id);
        if (modal) {
            modal.classList.remove("hidden");
            // Focus first input
            const input = modal.querySelector("input");
            if (input) setTimeout(() => input.focus(), 50);
        }
    },
    close(id) {
        const modal = document.getElementById(id);
        if (modal) modal.classList.add("hidden");
    },
    closeOnBackdrop(e, id) {
        if (e.target.id === id) this.close(id);
    }
};

// =============================================
// UTILITY
// =============================================
function escapeHtml(str) {
    const div = document.createElement("div");
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
}

// =============================================
// EVENT BINDINGS
// =============================================
function bindEvents() {
    // --- Theme ---
    document.getElementById("themeToggle")
        .addEventListener("click", () => Theme.toggle());

    // --- Name Modal ---
    document.getElementById("editNameBtn")
        .addEventListener("click", () => {
            document.getElementById("nameInput").value = Storage.get("userName", "");
            Modal.open("nameModal");
        });
    document.getElementById("settingsBtn")
        .addEventListener("click", () => {
            document.getElementById("nameInput").value = Storage.get("userName", "");
            Modal.open("nameModal");
        });
    document.getElementById("saveNameBtn")
        .addEventListener("click", () => {
            const name = document.getElementById("nameInput").value;
            Greeting.setName(name);
            Modal.close("nameModal");
        });
    document.getElementById("cancelNameBtn")
        .addEventListener("click", () => Modal.close("nameModal"));
    document.getElementById("nameModal")
        .addEventListener("click", e => Modal.closeOnBackdrop(e, "nameModal"));
    document.getElementById("nameInput")
        .addEventListener("keydown", e => {
            if (e.key === "Enter") {
                Greeting.setName(e.target.value);
                Modal.close("nameModal");
            }
        });

    // --- Timer Controls ---
    document.getElementById("startBtn")
        .addEventListener("click", () => Timer.start());
    document.getElementById("pauseBtn")
        .addEventListener("click", () => Timer.pause());
    document.getElementById("resetBtn")
        .addEventListener("click", () => Timer.reset());

    // --- Timer Duration Modal ---
    document.getElementById("editTimerBtn")
        .addEventListener("click", () => {
            document.getElementById("timerMinutesInput").value = Timer.defaultMinutes;
            Modal.open("timerModal");
        });
    document.getElementById("saveTimerBtn")
        .addEventListener("click", () => {
            const val = document.getElementById("timerMinutesInput").value;
            if (Timer.setDuration(val)) {
                Modal.close("timerModal");
            }
        });
    document.getElementById("cancelTimerBtn")
        .addEventListener("click", () => Modal.close("timerModal"));
    document.getElementById("timerModal")
        .addEventListener("click", e => Modal.closeOnBackdrop(e, "timerModal"));
    document.getElementById("timerMinutesInput")
        .addEventListener("keydown", e => {
            if (e.key === "Enter") {
                const val = document.getElementById("timerMinutesInput").value;
                if (Timer.setDuration(val)) Modal.close("timerModal");
            }
        });

    // --- To-Do Form ---
    document.getElementById("todoForm")
        .addEventListener("submit", e => {
            e.preventDefault();
            Todo.add(document.getElementById("todoInput").value);
        });

    // --- Sort Tasks ---
    document.getElementById("sortTasksBtn")
        .addEventListener("click", () => Todo.toggleSort());

    // --- Quick Links Modal ---
    document.getElementById("addLinkBtn")
        .addEventListener("click", () => {
            document.getElementById("linkLabelInput").value = "";
            document.getElementById("linkUrlInput").value = "";
            Modal.open("linkModal");
        });
    document.getElementById("saveLinkBtn")
        .addEventListener("click", () => {
            const label = document.getElementById("linkLabelInput").value;
            const url   = document.getElementById("linkUrlInput").value;
            if (QuickLinks.add(label, url)) {
                Modal.close("linkModal");
            }
        });
    document.getElementById("cancelLinkBtn")
        .addEventListener("click", () => Modal.close("linkModal"));
    document.getElementById("linkModal")
        .addEventListener("click", e => Modal.closeOnBackdrop(e, "linkModal"));
    document.getElementById("linkUrlInput")
        .addEventListener("keydown", e => {
            if (e.key === "Enter") {
                const label = document.getElementById("linkLabelInput").value;
                const url   = document.getElementById("linkUrlInput").value;
                if (QuickLinks.add(label, url)) Modal.close("linkModal");
            }
        });

    // --- Close modals on Escape ---
    document.addEventListener("keydown", e => {
        if (e.key === "Escape") {
            ["nameModal", "timerModal", "linkModal"].forEach(id => Modal.close(id));
        }
    });

    // --- Request notification permission for timer ---
    if (Notification && Notification.permission === "default") {
        Notification.requestPermission();
    }
}

// =============================================
// INIT
// =============================================
document.addEventListener("DOMContentLoaded", () => {
    Theme.init();
    Greeting.init();
    Timer.init();
    Todo.init();
    QuickLinks.init();
    bindEvents();
});
