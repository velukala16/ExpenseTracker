let selectedAnalyticsType = "all";
let selectedAnalyticsRange = {
    startDate: "",
    endDate: ""
};

const rainbowColors = ["#ff003c", "#ff7f00", "#ffef00", "#00b248", "#007fff", "#8f00ff", "#ff00c8", "#ff8f00", "#00ffd6"];

function parseAnalyticsDateValue(value) {
    if (!value) return null;

    const trimmedValue = String(value).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmedValue)) {
        const [year, month, day] = trimmedValue.split("-").map(function (part) {
            return Number(part);
        });
        return new Date(year, month - 1, day);
    }

    const parsed = new Date(trimmedValue);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function getAnalyticsTransactions() {
    const startDate = selectedAnalyticsRange.startDate;
    const endDate = selectedAnalyticsRange.endDate;

    if (!startDate && !endDate) {
        return transactions;
    }

    const start = parseAnalyticsDateValue(startDate);
    const end = parseAnalyticsDateValue(endDate);

    return transactions.filter(function (item) {
        const itemDate = parseAnalyticsDateValue(item.date);
        if (!itemDate) return true;

        if (start && itemDate < start) {
            return false;
        }

        if (end) {
            const endBoundary = new Date(end.getFullYear(), end.getMonth(), end.getDate() + 1);
            if (itemDate >= endBoundary) {
                return false;
            }
        }

        return true;
    });
}

function updateAnalyticsRangeStatus() {
    const statusText = document.getElementById("rangeStatusText");
    if (!statusText) return;

    if (!selectedAnalyticsRange.startDate && !selectedAnalyticsRange.endDate) {
        statusText.textContent = "Showing all transactions";
        return;
    }

    const startText = selectedAnalyticsRange.startDate || "start";
    const endText = selectedAnalyticsRange.endDate || "today";
    statusText.textContent = `Showing transactions from ${startText} to ${endText}`;
}

function applyAnalyticsRange() {
    const startInput = document.getElementById("rangeStartDate");
    const endInput = document.getElementById("rangeEndDate");
    const statusText = document.getElementById("rangeStatusText");

    if (!startInput || !endInput || !statusText) return;

    const startDate = startInput.value;
    const endDate = endInput.value;

    if (startDate && endDate) {
        const start = parseAnalyticsDateValue(startDate);
        const end = parseAnalyticsDateValue(endDate);
        if (start && end && start > end) {
            statusText.textContent = "Start date cannot be after end date.";
            return;
        }
    }

    selectedAnalyticsRange = {
        startDate: startDate,
        endDate: endDate
    };

    updateAnalyticsRangeStatus();
    renderAnalyticsPage();
}

function initAnalyticsRangeControls() {
    const customRangeButton = document.getElementById("customRangeButton");
    const rangePanel = document.getElementById("rangePickerPanel");
    const applyButton = document.getElementById("applyRangeButton");
    const clearButton = document.getElementById("clearRangeButton");
    const startInput = document.getElementById("rangeStartDate");
    const endInput = document.getElementById("rangeEndDate");

    if (!customRangeButton || !rangePanel || !applyButton || !clearButton || !startInput || !endInput) return;

    customRangeButton.addEventListener("click", function () {
        const isHidden = rangePanel.classList.contains("hidden");
        rangePanel.classList.toggle("hidden", !isHidden);
        customRangeButton.classList.toggle("active", isHidden);

        if (isHidden) {
            startInput.value = selectedAnalyticsRange.startDate;
            endInput.value = selectedAnalyticsRange.endDate;
        }
    });

    applyButton.addEventListener("click", applyAnalyticsRange);

    clearButton.addEventListener("click", function () {
        selectedAnalyticsRange = {
            startDate: "",
            endDate: ""
        };
        startInput.value = "";
        endInput.value = "";
        updateAnalyticsRangeStatus();
        renderAnalyticsPage();
    });

    updateAnalyticsRangeStatus();
}

function getAnalyticsData() {
    const analyticsTransactions = getAnalyticsTransactions();
    const types = {
        all: {},
        saving: {},
        expense: {},
        income: {}
    };

    analyticsTransactions.forEach(function (item) {
        const type = (item.type || "").toLowerCase();
        const category = (item.category || "other").toLowerCase();
        const amount = Number(item.amount) || 0;

        if (!types[type] && type !== "all") return;

        if (!types[type]) {
            types[type] = {};
        }

        if (!types[type][category]) {
            types[type][category] = 0;
        }
        types[type][category] += amount;

        if (!types.all[category]) {
            types.all[category] = 0;
        }
        types.all[category] += amount;
    });

    return types;
}

function createPieChartSVG(data) {
    const total = Object.values(data).reduce(function (sum, value) {
        return sum + value;
    }, 0);

    const svgSize = 220;
    const radius = 80;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", svgSize);
    svg.setAttribute("height", svgSize);
    svg.classList.add("pie-chart");

    const bgCircle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    bgCircle.setAttribute("cx", svgSize / 2);
    bgCircle.setAttribute("cy", svgSize / 2);
    bgCircle.setAttribute("r", radius);
    bgCircle.setAttribute("fill", "none");
    bgCircle.setAttribute("stroke", "#f5f0ed");
    bgCircle.setAttribute("stroke-width", "24");
    svg.appendChild(bgCircle);

    Object.keys(data)
        .sort()
        .forEach(function (category, index) {
        const value = data[category];
        if (!value) return;

        const slice = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        const portion = value / total;
        const dash = portion * circumference;
        slice.setAttribute("cx", svgSize / 2);
        slice.setAttribute("cy", svgSize / 2);
        slice.setAttribute("r", radius);
        slice.setAttribute("fill", "none");
        slice.setAttribute("stroke", rainbowColors[index % rainbowColors.length]);
        slice.setAttribute("stroke-width", "24");
        slice.setAttribute("stroke-dasharray", `${dash} ${circumference - dash}`);
        slice.setAttribute("stroke-dashoffset", offset);
        slice.setAttribute("transform", `rotate(-90 ${svgSize / 2} ${svgSize / 2})`);
        slice.setAttribute("stroke-linecap", "butt");
        svg.appendChild(slice);

        offset -= dash;
    });

    return svg;
}

function setAnalyticsType(type) {
    if (selectedAnalyticsType === type) return;
    selectedAnalyticsType = type;
    const buttons = document.querySelectorAll(".analytics-type-button[data-type]");
    buttons.forEach(function (button) {
        button.classList.toggle("active", button.dataset.type === type);
    });
    renderAnalyticsPage();
}

function initAnalyticsTypeButtons() {
    const buttons = document.querySelectorAll(".analytics-type-button[data-type]");
    buttons.forEach(function (button) {
        button.addEventListener("click", function () {
            setAnalyticsType(button.dataset.type);
        });
    });
}

function renderAnalyticsPage() {
    const analyticsGrid = document.getElementById("analyticsGrid");
    if (!analyticsGrid) return;

    const dataByType = getAnalyticsData();
    analyticsGrid.innerHTML = "";

    const typeLabels = {
        all: "All",
        saving: "Saving",
        expense: "Expense",
        income: "Income"
    };

    const categories = dataByType[selectedAnalyticsType] || {};
    const total = Object.values(categories).reduce(function (sum, value) {
        return sum + value;
    }, 0);

    const chartCard = document.createElement("div");
    chartCard.className = "transaction-card analytics-card analytics-chart-card";

    const chartHeader = document.createElement("h3");
    chartHeader.textContent = `${typeLabels[selectedAnalyticsType]} Breakdown`;
    chartCard.appendChild(chartHeader);

    if (!total) {
        const empty = document.createElement("p");
        empty.textContent = `No ${typeLabels[selectedAnalyticsType].toLowerCase()} transactions yet.`;
        chartCard.appendChild(empty);
        analyticsGrid.appendChild(chartCard);
        return;
    }

    const chart = createPieChartSVG(categories);
    chartCard.appendChild(chart);

    const legend = document.createElement("div");
    legend.className = "pie-legend";

    Object.keys(categories)
        .sort()
        .forEach(function (category, index) {
            const amount = categories[category];
            if (!amount) return;

            const row = document.createElement("div");
            row.className = "pie-legend-row";

            const colorDot = document.createElement("span");
            colorDot.className = "pie-color-dot";
            colorDot.style.backgroundColor = rainbowColors[index % rainbowColors.length];

            const label = document.createElement("span");
            label.textContent = `${formatCategoryLabel(category)}: ₹${amount.toFixed(2)}`;

            row.appendChild(colorDot);
            row.appendChild(label);
            legend.appendChild(row);
        });

    const totalLine = document.createElement("p");
    totalLine.className = "analytics-total";
    totalLine.textContent = `Total ${typeLabels[selectedAnalyticsType]}: ₹${total.toFixed(2)}`;

    chartCard.appendChild(legend);
    chartCard.appendChild(totalLine);

    const historyCard = document.createElement("div");
    historyCard.className = "transaction-card analytics-card analytics-history-card";

    const historySection = renderAnalyticsHistory(selectedAnalyticsType);
    historyCard.appendChild(historySection);

    analyticsGrid.appendChild(chartCard);
    analyticsGrid.appendChild(historyCard);
}

function renderAnalyticsHistory(type) {
    const historyWrapper = document.createElement("div");
    historyWrapper.className = "analytics-summary";

    const header = document.createElement("h4");
    header.textContent = "Transaction History";
    historyWrapper.appendChild(header);


    const sorted = getAnalyticsTransactions()
        .filter(function (item) {
            if (type === "all") return true;
            return (item.type || "").toLowerCase() === type;
        })
        .sort(function (a, b) {
            return new Date(b.date || 0) - new Date(a.date || 0);
        });

    if (!sorted.length) {
        const empty = document.createElement("p");
        empty.textContent = "No transactions available for this type.";
        historyWrapper.appendChild(empty);
        return historyWrapper;
    }

    const list = document.createElement("div");
    list.className = "analytics-summary-list";

    sorted.forEach(function (item) {
        const row = document.createElement("div");
        row.className = "analytics-summary-row";

        const date = document.createElement("span");
        date.className = "summary-text summary-date";
        date.textContent = item.date || "-";

        const category = document.createElement("span");
        category.className = "summary-text summary-category";
        category.textContent = formatCategoryLabel(item.category || "-");

        const amount = document.createElement("span");
        amount.className = "summary-text summary-amount";
        amount.textContent = `₹${Number(item.amount || 0).toFixed(2)}`;

        row.appendChild(date);
        row.appendChild(category);
        row.appendChild(amount);
        list.appendChild(row);
    });

    historyWrapper.appendChild(list);
    return historyWrapper;
}

document.addEventListener("DOMContentLoaded", async function () {
    await loadTransactions();
    renderAnalyticsPage();
    initAnalyticsTypeButtons();
    initAnalyticsRangeControls();
});
