let transactions = [];
let editingTransactionId = null;

// Fetches the signed-in user's transactions from the backend.
async function loadTransactions() {
    transactions = await apiRequest("/transactions");
    return transactions;
}

function calculateHomeTotals() {
    let saving = 0;
    let expense = 0;
    let income = 0;

    transactions.forEach(function (item) {
        const amount = Number(item.amount) || 0;
        const type = (item.type || "").toLowerCase();

        if (type === "saving") {
            saving += amount;
        } else if (type === "expense") {
            expense += amount;
        } else if (type === "income") {
            income += amount;
        }
    });

    return {
        saving: saving,
        expense: expense,
        currentBalance: income - saving - expense,
        totalIncome: income
    };
}

function renderHomeTotals() {
    const balanceElement = document.getElementById("currentbalance");
    const savingElement = document.getElementById("saving");
    const expenseElement = document.getElementById("expense");
    const incomeElement = document.getElementById("income");

    if (!balanceElement && !savingElement && !expenseElement && !incomeElement) {
        return;
    }

    const totals = calculateHomeTotals();
    if (balanceElement) balanceElement.textContent = "₹" + totals.currentBalance.toFixed(2);
    if (savingElement) savingElement.textContent = "₹" + totals.saving.toFixed(2);
    if (expenseElement) expenseElement.textContent = "₹" + totals.expense.toFixed(2);
    if (incomeElement) incomeElement.textContent = "₹" + totals.totalIncome.toFixed(2);
}

function getSortedTransactions() {
    return [...transactions].sort(function (a, b) {
        return new Date(b.date || 0) - new Date(a.date || 0);
    });
}

function formatCategoryLabel(value) {
    if (!value) return "-";
    return value
        .split(" ")
        .map(function (word) {
            return word.charAt(0).toUpperCase() + word.slice(1);
        })
        .join(" ");
}

function createTransactionCard(item, includeActions) {
    const card = document.createElement("div");
    card.className = "transaction-card";

    const title = document.createElement("h3");
    title.textContent = item.type || "Transaction";
    card.appendChild(title);

    const fields = [
        ["Category", formatCategoryLabel(item.category)],
        ["Date", item.date || "-"],
        ["Amount", "₹" + Number(item.amount || 0).toFixed(2)],
        ["Payment", item.payment_method || "-"],
        ["Note", item.notes || "-"]
    ];

    fields.forEach(function (field) {
        const paragraph = document.createElement("p");
        const labelSpan = document.createElement("span");
        labelSpan.className = "label";
        labelSpan.textContent = field[0] + ": ";

        const valueSpan = document.createElement("span");
        valueSpan.className = "value";
        valueSpan.textContent = field[1];

        paragraph.appendChild(labelSpan);
        paragraph.appendChild(valueSpan);
        card.appendChild(paragraph);
    });

    if (includeActions) {
        const actions = document.createElement("div");
        actions.className = "card-actions";

        const editButton = document.createElement("button");
        editButton.className = "action-button";
        editButton.textContent = "Edit";
        editButton.addEventListener("click", function () {
            startEditTransaction(item.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "action-button delete-button";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", function () {
            deleteTransaction(item.id);
        });

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);
        card.appendChild(actions);
    }

    return card;
}

function renderRecentTransactions() {
    const recentContainer = document.getElementById("recentTransactions");
    if (!recentContainer) return;

    const recentItems = getSortedTransactions().slice(0, 3);
    recentContainer.innerHTML = "";

    if (!recentItems.length) {
        recentContainer.innerHTML = "<p>No recent transactions yet.</p>";
        return;
    }

    recentItems.forEach(function (item) {
        recentContainer.appendChild(createTransactionCard(item, false));
    });
}

function startEditTransaction(id) {
    window.location.href = `addTransaction.html?editId=${id}`;
}

async function deleteTransaction(id) {
    try {
        await apiRequest(`/transactions/${id}`, { method: "DELETE" });
        await loadTransactions();
        renderTransactions();
        renderHomeTotals();
        renderCategoriesPage();
    } catch (error) {
        if (typeof showStatus === "function") showStatus(error.message, true);
        else alert(error.message);
    }
}

function renderTransactions() {
    const transactionList = document.getElementById("transactionList");
    const transactionNotice = document.getElementById("transactionNotice");
    if (!transactionList) return;

    const sortedTransactions = getSortedTransactions();
    transactionList.innerHTML = "";
    if (transactionNotice) transactionNotice.textContent = "";

    if (!sortedTransactions.length) {
        transactionList.innerHTML = "<p>No transactions saved yet.</p>";
        return;
    }

    const displayTransactions = sortedTransactions.slice(0, 15);
    if (transactionNotice) {
        transactionNotice.textContent = `Showing ${displayTransactions.length} of ${sortedTransactions.length} transactions`;
    }

    displayTransactions.forEach(function (item) {
        transactionList.appendChild(createTransactionCard(item, true));
    });
}

let selectedCategory = null;

function groupTransactionsByCategory() {
    const groups = {};
    transactions.forEach(function (item) {
        const category = (item.category || "uncategorized").toLowerCase();
        if (!groups[category]) groups[category] = [];
        groups[category].push(item);
    });
    return groups;
}

function getCategoryKeys() {
    return Object.keys(groupTransactionsByCategory()).sort();
}

function renderCategoryButtons(categoryKeys) {
    const buttonContainer = document.getElementById("categoryButtons");
    if (!buttonContainer) return;

    buttonContainer.innerHTML = "";
    categoryKeys.forEach(function (categoryKey) {
        const button = document.createElement("button");
        button.className = "category-button";
        button.textContent = formatCategoryLabel(categoryKey);
        if (categoryKey === selectedCategory) button.classList.add("active");

        button.addEventListener("click", function () {
            if (selectedCategory === categoryKey) return;
            selectedCategory = categoryKey;
            renderCategoryButtons(categoryKeys);
            renderCategoryDetails(categoryKey);
        });
        buttonContainer.appendChild(button);
    });
}

function renderCategoryDetails(categoryKey) {
    const categoryDetails = document.getElementById("categoryDetails");
    if (!categoryDetails) return;

    const items = (groupTransactionsByCategory()[categoryKey] || [])
        .sort(function (a, b) { return new Date(b.date || 0) - new Date(a.date || 0); });

    categoryDetails.innerHTML = "";

    if (!items.length) {
        categoryDetails.innerHTML = "<p>No transactions in this category.</p>";
        return;
    }

    items.forEach(function (item) {
        categoryDetails.appendChild(createTransactionCard(item, false));
    });

    const totalAmount = items.reduce(function (sum, item) {
        return sum + (Number(item.amount) || 0);
    }, 0);

    const totalRow = document.createElement("div");
    totalRow.className = "category-total";
    totalRow.textContent = `Total for ${formatCategoryLabel(categoryKey)}: ₹${totalAmount.toFixed(2)}`;
    categoryDetails.appendChild(totalRow);
}

function renderCategoriesPage() {
    const buttonContainer = document.getElementById("categoryButtons");
    const categoryDetails = document.getElementById("categoryDetails");
    if (!buttonContainer || !categoryDetails) return;

    const categoryKeys = getCategoryKeys();
    if (!categoryKeys.length) {
        buttonContainer.innerHTML = "";
        categoryDetails.innerHTML = "<p>No transactions available to categorize yet.</p>";
        return;
    }

    if (!selectedCategory || !categoryKeys.includes(selectedCategory)) {
        selectedCategory = categoryKeys[0];
    }

    renderCategoryButtons(categoryKeys);
    renderCategoryDetails(selectedCategory);
}

document.addEventListener("DOMContentLoaded", async function () {
    await loadTransactions();
    renderTransactions();
    renderRecentTransactions();
    renderHomeTotals();
    renderCategoriesPage();
});
