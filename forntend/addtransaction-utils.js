let goalCategories = [];
let customCategories = [];

function showStatus(message, isError = false) {
    const statusBox = document.getElementById("status");
    if (statusBox) {
        statusBox.textContent = message;
        statusBox.style.color = isError ? "red" : "green";
    }
}

function normalizeTransactionType(type) {
    return String(type || "default").trim().toLowerCase();
}

// Loads goals (for saving-category suggestions) and this user's custom
// categories once, so the dropdowns below can be built synchronously.
async function loadCategorySources() {
    const [fetchedGoals, fetchedCategories] = await Promise.all([
        apiRequest("/goals"),
        apiRequest("/categories")
    ]);
    goalCategories = fetchedGoals.map(function (goal) { return goal.category; }).filter(Boolean);
    customCategories = fetchedCategories;
}

function getStoredCategories(type) {
    const normalizedType = normalizeTransactionType(type);
    return customCategories
        .filter(function (item) { return item.type === normalizedType; })
        .map(function (item) { return item.name; });
}

function getCategoryOptions(type) {
    const normalizedType = normalizeTransactionType(type);
    const customNames = getStoredCategories(normalizedType);

    switch (normalizedType) {
        case "saving":
            return Array.from(new Set([].concat(goalCategories, customNames, ["Education", "Future", "Investment", "Other"])));
        case "income":
            return Array.from(new Set([].concat(customNames, ["Salary", "Rent", "Other"])));
        case "expense":
            return Array.from(new Set([].concat(customNames, ["Bills", "Daily Expanse", "Rent", "Education", "Shopping", "Other"])));
        default:
            return Array.from(new Set([].concat(customNames, ["Salary", "Rent", "Other"])));
    }
}

function populateCategoryDropdown(type) {
    const categoriesInput = document.getElementById("categories");
    if (!categoriesInput) return;

    categoriesInput.innerHTML = "";
    getCategoryOptions(type).forEach(function (label) {
        const option = document.createElement("option");
        option.value = label.toLowerCase();
        option.textContent = label;
        categoriesInput.appendChild(option);
    });
}

function refreshCategoryUi(type) {
    const normalizedType = normalizeTransactionType(type);
    populateCategoryDropdown(normalizedType);
    populatePaymentDropdown(normalizedType);
    renderCategoryManagerList(normalizedType);
}

function renderCategoryManagerList(type) {
    const list = document.getElementById("customCategoryList");
    const hint = document.getElementById("categoryModalHint");
    if (!list) return;

    const categories = customCategories.filter(function (item) { return item.type === normalizeTransactionType(type); });
    list.innerHTML = "";

    if (!categories.length) {
        list.innerHTML = '<p class="empty-state">No custom categories yet.</p>';
        return;
    }

    categories.forEach(function (category) {
        const row = document.createElement("div");
        row.className = "custom-category-row";

        const label = document.createElement("span");
        label.textContent = category.name;
        row.appendChild(label);

        const deleteButton = document.createElement("button");
        deleteButton.className = "button delete-button";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", function () {
            deleteCustomCategory(category.id, type);
        });

        row.appendChild(deleteButton);
        list.appendChild(row);
    });

    if (hint) hint.textContent = "Add or remove categories for the selected transaction type.";
}

async function deleteCustomCategory(categoryId, type) {
    try {
        await apiRequest(`/categories/${categoryId}`, { method: "DELETE" });
        customCategories = customCategories.filter(function (item) { return item.id !== categoryId; });
        renderCategoryManagerList(type);
        updateCategoryOptions();
    } catch (error) {
        showStatus(error.message, true);
    }
}

async function addCustomCategory(type, categoryName) {
    const normalizedType = normalizeTransactionType(type);
    const cleanedName = String(categoryName || "").trim();
    if (!cleanedName) {
        showStatus("Please enter a category name.", true);
        return;
    }

    try {
        const created = await apiRequest("/categories", {
            method: "POST",
            body: JSON.stringify({ type: normalizedType, name: cleanedName })
        });
        customCategories.push(created);
        refreshCategoryUi(normalizedType);
        if (typeof closeCategoryModal === "function") closeCategoryModal();
        showStatus("Category added successfully.");
    } catch (error) {
        showStatus(error.message, true);
    }
}

function getPaymentOptions(type) {
    switch ((type || "").toLowerCase()) {
        case "saving":
            return [
                { value: "account", label: "Saving Account" },
                { value: "cash", label: "Cash" }
            ];
        case "expense":
            return [
                { value: "cash", label: "Cash" },
                { value: "upi", label: "UPI" },
                { value: "debitcard", label: "Debit Card" },
                { value: "creditcard", label: "Credit Card" },
                { value: "netbanking", label: "Net Banking" }
            ];
        case "income":
            return [
                { value: "salary", label: "Salary Account" },
                { value: "cash", label: "Cash" }
            ];
        default:
            return [
                { value: "upi", label: "UPI" },
                { value: "cash", label: "Cash" },
                { value: "debitcard", label: "Debit Card" },
                { value: "creditcard", label: "Credit Card" },
                { value: "netbanking", label: "Net Banking" }
            ];
    }
}

function populatePaymentDropdown(type) {
    const paymentInput = document.getElementById("payment");
    if (!paymentInput) return;

    const options = getPaymentOptions(type);
    paymentInput.innerHTML = "";

    options.forEach(function (item) {
        const option = document.createElement("option");
        option.value = item.value;
        option.textContent = item.label;
        paymentInput.appendChild(option);
    });

    if (options.length) paymentInput.value = options[0].value;
}

function updateCategoryOptions() {
    const selectedType = document.querySelector('input[name="transactionType"]:checked');
    if (selectedType) refreshCategoryUi(normalizeTransactionType(selectedType.value));
}

function setTypeDefaults(type) {
    populateCategoryDropdown(type);
    populatePaymentDropdown(type);
}

function getQueryParam(name) {
    return new URLSearchParams(window.location.search).get(name);
}

function setEditMode(isEdit) {
    const addButton = document.querySelector('button[onclick="add()"]');
    if (addButton) addButton.textContent = isEdit ? "Update Transaction" : "Add";
}
