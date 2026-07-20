let goals = [];
let editingGoalId = null;

async function loadGoals() {
    goals = await apiRequest("/goals");
    return goals;
}

function normalizeCategoryValue(value) {
    return String(value || "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
}

function formatCategoryLabel(value) {
    if (!value) return "General";
    return String(value)
        .split(/[-_\s]+/)
        .filter(Boolean)
        .map(function (word) { return word.charAt(0).toUpperCase() + word.slice(1); })
        .join(" ");
}

function showGoalStatus(message, isError = false) {
    const statusBox = document.getElementById("goalStatus");
    if (!statusBox) return;
    statusBox.textContent = message;
    statusBox.style.color = isError ? "#b02a37" : "#276749";
}

function clearGoalForm() {
    const nameInput = document.getElementById("goalName");
    const targetInput = document.getElementById("goalTarget");
    const categoryInput = document.getElementById("goalCategory");

    if (nameInput) nameInput.value = "";
    if (targetInput) targetInput.value = "";
    if (categoryInput) categoryInput.value = "";
    editingGoalId = null;

    const submitButton = document.querySelector("#goalForm button[type='submit']");
    if (submitButton) submitButton.textContent = "Add Goal";
}

function openGoalModal() {
    const modal = document.getElementById("goalModal");
    if (modal) {
        modal.classList.add("active");
        modal.setAttribute("aria-hidden", "false");
    }
}

function closeGoalModal() {
    const modal = document.getElementById("goalModal");
    if (modal) {
        modal.classList.remove("active");
        modal.setAttribute("aria-hidden", "true");
    }
}

async function deleteGoal(id) {
    try {
        await apiRequest(`/goals/${id}`, { method: "DELETE" });
        await loadGoals();
        renderGoals();
    } catch (error) {
        showGoalStatus(error.message, true);
    }
}

function startEditingGoal(id) {
    const targetGoal = goals.find(function (goal) { return goal.id === id; });
    if (!targetGoal) return;

    const nameInput = document.getElementById("goalName");
    const targetInput = document.getElementById("goalTarget");
    const categoryInput = document.getElementById("goalCategory");
    const submitButton = document.querySelector("#goalForm button[type='submit']");

    if (nameInput) nameInput.value = targetGoal.name || "";
    if (targetInput) targetInput.value = targetGoal.target_amount || "";
    if (categoryInput) categoryInput.value = targetGoal.category || "";
    editingGoalId = id;

    openGoalModal();
    if (submitButton) submitButton.textContent = "Update Goal";
    showGoalStatus("Editing goal. Update the details and save.");
}

function openCelebrationModal(goal) {
    const modal = document.getElementById("celebrationModal");
    const messageBox = document.getElementById("celebrationMessage");
    if (!modal || !messageBox) return;

    messageBox.textContent = `${goal.name} is now fully funded. You achieved your goal!`;
    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
}

function closeCelebrationModal() {
    const modal = document.getElementById("celebrationModal");
    if (!modal) return;
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
}

function renderGoals() {
    const goalsList = document.getElementById("goalsList");
    if (!goalsList) return;

    goalsList.innerHTML = "";
    if (!goals.length) {
        goalsList.innerHTML = '<p class="empty-state">No goals yet. Add one to start building your future.</p>';
        return;
    }

    goals.forEach(function (goal) {
        const card = document.createElement("div");
        card.className = "goal-card";

        const title = document.createElement("h3");
        title.textContent = goal.name;
        card.appendChild(title);

        const category = document.createElement("p");
        category.className = "goal-category";
        category.textContent = "Category: " + formatCategoryLabel(goal.category);
        card.appendChild(category);

        const target = document.createElement("p");
        target.innerHTML = '<span class="goal-label">Target:</span> ₹' + Number(goal.target_amount || 0).toFixed(2);
        card.appendChild(target);

        const saved = document.createElement("p");
        saved.innerHTML = '<span class="goal-label">Saved:</span> ₹' + Number(goal.saved_amount || 0).toFixed(2);
        card.appendChild(saved);

        const remaining = Math.max(0, Number(goal.target_amount || 0) - Number(goal.saved_amount || 0));
        const remainingText = document.createElement("p");
        remainingText.innerHTML = '<span class="goal-label">Remaining:</span> ₹' + remaining.toFixed(2);
        card.appendChild(remainingText);

        const progressTrack = document.createElement("div");
        progressTrack.className = "progress-track";
        const progressFill = document.createElement("div");
        progressFill.className = "progress-fill";
        const progressPercent = goal.target_amount > 0
            ? Math.min(100, Math.round((Number(goal.saved_amount || 0) / Number(goal.target_amount)) * 100))
            : 0;
        progressFill.style.width = progressPercent + "%";
        progressTrack.appendChild(progressFill);
        card.appendChild(progressTrack);

        const progressLabel = document.createElement("p");
        progressLabel.className = "progress-label";
        progressLabel.textContent = progressPercent + "% funded";
        card.appendChild(progressLabel);

        const statusBadge = document.createElement("span");
        statusBadge.className = "goal-status-badge" + (goal.completed ? " completed" : " active");
        statusBadge.textContent = goal.completed ? "Completed" : "In Progress";
        card.appendChild(statusBadge);

        const actions = document.createElement("div");
        actions.className = "goal-actions";

        const editButton = document.createElement("button");
        editButton.className = "button";
        editButton.textContent = "Edit";
        editButton.addEventListener("click", function () { startEditingGoal(goal.id); });

        const deleteButton = document.createElement("button");
        deleteButton.className = "button delete-button";
        deleteButton.textContent = "Remove";
        deleteButton.addEventListener("click", function () { deleteGoal(goal.id); });

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);
        card.appendChild(actions);

        goalsList.appendChild(card);
    });
}

async function addGoalFromForm() {
    const nameInput = document.getElementById("goalName");
    const targetInput = document.getElementById("goalTarget");
    const categoryInput = document.getElementById("goalCategory");
    if (!nameInput || !targetInput || !categoryInput) return;

    const name = nameInput.value.trim();
    const targetAmount = parseFloat(targetInput.value);
    const category = categoryInput.value.trim();

    if (!name || isNaN(targetAmount) || targetAmount <= 0 || !category) {
        showGoalStatus("Please enter a goal name, target amount, and category.", true);
        return;
    }

    const duplicateGoal = goals.find(function (goal) {
        return goal.id !== editingGoalId && normalizeCategoryValue(goal.category) === normalizeCategoryValue(category);
    });
    if (duplicateGoal) {
        showGoalStatus("A goal for that category already exists. Try a new category name.", true);
        return;
    }

    try {
        if (editingGoalId !== null) {
            await apiRequest(`/goals/${editingGoalId}`, {
                method: "PUT",
                body: JSON.stringify({ name, category, target_amount: targetAmount })
            });
            showGoalStatus("Goal updated successfully.");
        } else {
            await apiRequest("/goals", {
                method: "POST",
                body: JSON.stringify({ name, category, target_amount: targetAmount })
            });
            showGoalStatus("Goal added! It is now available as a saving category.");
        }

        await loadGoals();
        renderGoals();
        clearGoalForm();
        closeGoalModal();
    } catch (error) {
        showGoalStatus(error.message, true);
    }
}

// Recalculates each goal's saved amount from "saving" transactions and
// persists any changes, then celebrates newly completed goals.
async function syncSavingsToGoals() {
    const previouslyCompleted = new Set(goals.filter(function (g) { return g.completed; }).map(function (g) { return g.id; }));

    const savedByCategory = {};
    transactions
        .filter(function (item) { return String(item.type || "").toLowerCase() === "saving"; })
        .forEach(function (item) {
            const category = normalizeCategoryValue(item.category);
            if (!category) return;
            savedByCategory[category] = (savedByCategory[category] || 0) + (Number(item.amount) || 0);
        });

    const updates = goals.map(async function (goal) {
        const savedAmount = savedByCategory[normalizeCategoryValue(goal.category)] || 0;
        const completed = savedAmount >= Number(goal.target_amount || 0);

        if (savedAmount !== Number(goal.saved_amount) || completed !== goal.completed) {
            const updated = await apiRequest(`/goals/${goal.id}/progress`, {
                method: "PATCH",
                body: JSON.stringify({ saved_amount: savedAmount, completed: completed })
            });
            Object.assign(goal, updated);
        }
    });
    await Promise.all(updates);

    renderGoals();

    const newlyCompletedGoal = goals.find(function (goal) {
        return goal.completed && !previouslyCompleted.has(goal.id);
    });
    if (newlyCompletedGoal) openCelebrationModal(newlyCompletedGoal);
}

function bindGoalEvents() {
    const form = document.getElementById("goalForm");
    if (form) {
        form.addEventListener("submit", function (event) {
            event.preventDefault();
            addGoalFromForm();
        });
    }

    const showGoalFormButton = document.getElementById("showGoalFormButton");
    if (showGoalFormButton) showGoalFormButton.addEventListener("click", openGoalModal);

    const closeGoalButton = document.getElementById("closeGoalModal");
    if (closeGoalButton) closeGoalButton.addEventListener("click", closeGoalModal);

    const goalModal = document.getElementById("goalModal");
    if (goalModal) {
        goalModal.addEventListener("click", function (event) {
            if (event.target === goalModal) closeGoalModal();
        });
    }

    const closeButton = document.getElementById("closeCelebration");
    if (closeButton) closeButton.addEventListener("click", closeCelebrationModal);

    const modal = document.getElementById("celebrationModal");
    if (modal) {
        modal.addEventListener("click", function (event) {
            if (event.target === modal) closeCelebrationModal();
        });
    }
}

window.addEventListener("DOMContentLoaded", async function () {
    bindGoalEvents();
    await Promise.all([loadTransactions(), loadGoals()]);
    await syncSavingsToGoals();
});
