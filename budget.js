let budgets = [];

function showStatus(message, isError = false) {
    const statusBox = document.getElementById("status");
    if (statusBox) {
        statusBox.textContent = message;
        statusBox.style.color = isError ? "red" : "green";
    }
}

async function loadBudgets() {
    budgets = await apiRequest("/budgets");
    return budgets;
}

function getCurrentMonthKey() {
    const now = new Date();
    return now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0");
}

function getBudgetSummary() {
    const monthKey = getCurrentMonthKey();
    const monthlyBudgets = budgets.filter(function (item) { return item.month === monthKey; });

    const categorySpend = {};
    transactions
        .filter(function (item) { return String(item.type || "").toLowerCase() === "expense"; })
        .forEach(function (item) {
            const category = String(item.category || "uncategorized").toLowerCase();
            categorySpend[category] = (categorySpend[category] || 0) + (Number(item.amount) || 0);
        });

    return { monthKey: monthKey, monthlyBudgets: monthlyBudgets, categorySpend: categorySpend };
}

function formatCurrency(value) {
    return "₹" + Number(value || 0).toFixed(2);
}

function renderBudgetOverview() {
    const overview = document.getElementById("budgetOverview");
    if (!overview) return;

    const summary = getBudgetSummary();
    const totalBudget = summary.monthlyBudgets.reduce(function (sum, item) { return sum + Number(item.amount || 0); }, 0);
    const totalSpent = Object.values(summary.categorySpend).reduce(function (sum, amount) { return sum + Number(amount || 0); }, 0);
    const remaining = Math.max(0, totalBudget - totalSpent);
    const percentUsed = totalBudget > 0 ? Math.min(100, Math.round((totalSpent / totalBudget) * 100)) : 0;

    overview.innerHTML = "";
    const title = document.createElement("h3");
    title.textContent = "Monthly Budget";
    overview.appendChild(title);

    const totalRow = document.createElement("p");
    totalRow.innerHTML = '<span class="label">Month:</span> ' + summary.monthKey + '<br>' +
        '<span class="label">Budget:</span> ' + formatCurrency(totalBudget) + '<br>' +
        '<span class="label">Spent:</span> ' + formatCurrency(totalSpent) + '<br>' +
        '<span class="label">Remaining:</span> ' + formatCurrency(remaining);
    overview.appendChild(totalRow);

    const progressTrack = document.createElement("div");
    progressTrack.className = "progress-track";
    const progressFill = document.createElement("div");
    progressFill.className = "progress-fill";
    progressFill.style.width = percentUsed + "%";
    progressTrack.appendChild(progressFill);
    overview.appendChild(progressTrack);

    const progressLabel = document.createElement("p");
    progressLabel.className = "progress-label";
    progressLabel.textContent = percentUsed + "% of monthly budget used";
    overview.appendChild(progressLabel);
}

function renderBudgetList() {
    const budgetList = document.getElementById("budgetList");
    if (!budgetList) return;

    const summary = getBudgetSummary();
    budgetList.innerHTML = "";

    if (!summary.monthlyBudgets.length) {
        budgetList.innerHTML = '<p class="empty-state">No category budgets set yet. Add one to start tracking.</p>';
        return;
    }

    summary.monthlyBudgets.forEach(function (item) {
        const category = String(item.category || "uncategorized");
        const spent = Number(summary.categorySpend[category.toLowerCase()] || 0);
        const budgetAmount = Number(item.amount || 0);
        const remaining = Math.max(0, budgetAmount - spent);
        const percentUsed = budgetAmount > 0 ? Math.min(100, Math.round((spent / budgetAmount) * 100)) : 0;
        const alertClass = percentUsed >= 100 ? "alert-danger" : percentUsed >= 80 ? "alert-warning" : "";

        const card = document.createElement("div");
        card.className = "budget-card " + alertClass;

        const title = document.createElement("h3");
        title.textContent = category.charAt(0).toUpperCase() + category.slice(1);
        card.appendChild(title);

        const amountRow = document.createElement("p");
        amountRow.innerHTML = '<span class="label">Budget:</span> ' + formatCurrency(budgetAmount) +
            '<br><span class="label">Spent:</span> ' + formatCurrency(spent) +
            '<br><span class="label">Remaining:</span> ' + formatCurrency(remaining);
        card.appendChild(amountRow);

        const progressTrack = document.createElement("div");
        progressTrack.className = "progress-track";
        const progressFill = document.createElement("div");
        progressFill.className = "progress-fill";
        progressFill.style.width = percentUsed + "%";
        progressTrack.appendChild(progressFill);
        card.appendChild(progressTrack);

        const progressLabel = document.createElement("p");
        progressLabel.className = "progress-label";
        progressLabel.textContent = percentUsed + "% used";
        card.appendChild(progressLabel);

        if (percentUsed >= 100) {
            const alertMessage = document.createElement("p");
            alertMessage.className = "budget-alert";
            alertMessage.textContent = "Budget limit reached.";
            card.appendChild(alertMessage);
        } else if (percentUsed >= 80) {
            const alertMessage = document.createElement("p");
            alertMessage.className = "budget-alert";
            alertMessage.textContent = "Budget almost exhausted.";
            card.appendChild(alertMessage);
        }

        budgetList.appendChild(card);
    });
}

async function addBudget() {
    const categoryInput = document.getElementById("budgetCategory");
    const amountInput = document.getElementById("budgetAmount");
    if (!categoryInput || !amountInput) return;

    const category = categoryInput.value.trim();
    const amount = parseFloat(amountInput.value);

    if (!category || isNaN(amount) || amount <= 0) {
        showStatus("Please enter a valid category and budget amount.", true);
        return;
    }

    try {
        await apiRequest("/budgets", {
            method: "POST",
            body: JSON.stringify({ month: getCurrentMonthKey(), category: category, amount: amount })
        });
        await loadBudgets();
        renderBudgetOverview();
        renderBudgetList();
        categoryInput.value = "";
        amountInput.value = "";
        showStatus("Budget saved successfully.");
    } catch (error) {
        showStatus(error.message, true);
    }
}

function bindBudgetEvents() {
    const form = document.getElementById("budgetForm");
    if (form) {
        form.addEventListener("submit", function (event) {
            event.preventDefault();
            addBudget();
        });
    }
}

window.addEventListener("DOMContentLoaded", async function () {
    bindBudgetEvents();
    await Promise.all([loadTransactions(), loadBudgets()]);
    renderBudgetOverview();
    renderBudgetList();
});
