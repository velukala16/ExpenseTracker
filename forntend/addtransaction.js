async function add() {
    const selectedType = document.querySelector('input[name="transactionType"]:checked');
    const amountInput = document.getElementById("amount");
    const categoriesInput = document.getElementById("categories");
    const dateInput = document.getElementById("date");
    const paymentInput = document.getElementById("payment");
    const notesInput = document.getElementById("notes");

    if (!selectedType) {
        showStatus("Please select a transaction type.", true);
        return;
    }

    const amountValue = parseFloat(amountInput ? amountInput.value : "");
    if (!amountInput || isNaN(amountValue) || amountValue <= 0) {
        showStatus("Please enter a valid amount greater than 0.", true);
        return;
    }

    const payload = {
        type: selectedType.value,
        amount: amountValue,
        category: categoriesInput ? categoriesInput.value : "",
        date: dateInput ? dateInput.value : null,
        payment_method: paymentInput ? paymentInput.value : "",
        notes: notesInput ? notesInput.value.trim() : ""
    };

    try {
        if (editingTransactionId !== null) {
            await apiRequest(`/transactions/${editingTransactionId}`, {
                method: "PUT",
                body: JSON.stringify(payload)
            });
            showStatus("Transaction updated successfully!");
            editingTransactionId = null;
            setEditMode(false);
        } else {
            const created = await apiRequest("/transactions", {
                method: "POST",
                body: JSON.stringify(payload)
            });
            showStatus("Transaction added successfully!");
            if (typeof syncSavingsToGoals === "function") {
                await syncSavingsToGoals(created);
            }
        }
    } catch (error) {
        showStatus(error.message, true);
        return;
    }

    if (amountInput) amountInput.value = "";
    if (dateInput) dateInput.value = "";
    if (notesInput) notesInput.value = "";

    const savingRadio = document.querySelector('input[name="transactionType"][value="Saving"]');
    if (savingRadio) savingRadio.checked = true;

    setTypeDefaults("Saving");
}

function resetForm() {
    const savingRadio = document.querySelector('input[name="transactionType"][value="Saving"]');
    if (savingRadio) savingRadio.checked = true;

    setTypeDefaults("Saving");
    const amountInput = document.getElementById("amount");
    const dateInput = document.getElementById("date");
    const notesInput = document.getElementById("notes");

    if (amountInput) amountInput.value = "";
    if (dateInput) dateInput.value = "";
    if (notesInput) notesInput.value = "";
    showStatus("");
}

async function applyEditFromUrl() {
    const editId = getQueryParam("editId");
    if (!editId) return;

    await loadTransactions();
    const targetId = parseInt(editId, 10);
    const transaction = transactions.find(function (item) { return item.id === targetId; });
    if (!transaction) return;

    editingTransactionId = transaction.id;
    const selectedType = document.querySelector(`input[name="transactionType"][value="${transaction.type}"]`);
    if (selectedType) selectedType.checked = true;

    const amountInput = document.getElementById("amount");
    const categoriesInput = document.getElementById("categories");
    const dateInput = document.getElementById("date");
    const paymentInput = document.getElementById("payment");
    const notesInput = document.getElementById("notes");

    if (amountInput) amountInput.value = transaction.amount || "";
    populateCategoryDropdown(transaction.type);
    populatePaymentDropdown(transaction.type);
    if (categoriesInput) {
        categoriesInput.value = (transaction.category || "").toLowerCase() ||
            (transaction.type.toLowerCase() === "income" ? "salary" : "education");
    }
    if (dateInput) dateInput.value = transaction.date || "";
    if (paymentInput) paymentInput.value = transaction.payment_method || getPaymentOptions(transaction.type)[0].value;
    if (notesInput) notesInput.value = transaction.notes || "";
    setEditMode(true);
}

function openCategoryModal() {
    const modal = document.getElementById("categoryModal");
    if (modal) {
        modal.classList.add("active");
        modal.setAttribute("aria-hidden", "false");
    }
}

function closeCategoryModal() {
    const modal = document.getElementById("categoryModal");
    if (modal) {
        modal.classList.remove("active");
        modal.setAttribute("aria-hidden", "true");
    }
}

window.addEventListener("DOMContentLoaded", async function () {
    await loadCategorySources();
    updateCategoryOptions();
    await applyEditFromUrl();

    document.querySelectorAll('input[name="transactionType"]').forEach(function (radio) {
        radio.addEventListener("change", updateCategoryOptions);
    });

    const manageButton = document.getElementById("manageCategoriesBtn");
    if (manageButton) {
        manageButton.addEventListener("click", function () {
            const selectedType = document.querySelector('input[name="transactionType"]:checked');
            const title = document.getElementById("categoryModalTitle");
            const normalizedType = normalizeTransactionType(selectedType ? selectedType.value : "saving");
            if (title && selectedType) title.textContent = "Manage " + selectedType.value + " Categories";
            openCategoryModal();
            renderCategoryManagerList(normalizedType);
        });
    }

    const closeButton = document.getElementById("closeCategoryModal");
    if (closeButton) closeButton.addEventListener("click", closeCategoryModal);

    const modal = document.getElementById("categoryModal");
    if (modal) {
        modal.addEventListener("click", function (event) {
            if (event.target === modal) closeCategoryModal();
        });
    }

    const categoryForm = document.getElementById("categoryForm");
    if (categoryForm) {
        categoryForm.addEventListener("submit", function (event) {
            event.preventDefault();
            const selectedType = document.querySelector('input[name="transactionType"]:checked');
            const newCategoryInput = document.getElementById("newCategoryInput");
            if (!selectedType || !newCategoryInput) return;
            addCustomCategory(normalizeTransactionType(selectedType.value), newCategoryInput.value);
            newCategoryInput.value = "";
        });
    }

    const dateInput = document.getElementById("date");
    if (dateInput && !dateInput.value) {
        dateInput.value = new Date().toISOString().split("T")[0];
    }
});
