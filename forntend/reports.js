(async () => {
    const reportTypeButtons = Array.from(document.querySelectorAll('.report-type-btn'));
    const reportDateInput = document.getElementById('reportDate');
    const reportTitle = document.getElementById('reportTitle');
    const reportSummaryText = document.getElementById('reportSummaryText');
    const reportIncome = document.getElementById('reportIncome');
    const reportExpense = document.getElementById('reportExpense');
    const reportSaving = document.getElementById('reportSaving');
    const reportBalance = document.getElementById('reportBalance');
    const reportContent = document.getElementById('reportContent');
    const exportCsvBtn = document.getElementById('exportCsvBtn');
    const exportPdfBtn = document.getElementById('exportPdfBtn');

    let activeType = 'daily';

    function formatCurrency(value) {
        return '₹' + Number(value || 0).toFixed(2);
    }

    function getTodayValue() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        return year + '-' + month + '-' + day;
    }

    function getDateParts(value) {
        if (!value) return null;

        const dateText = String(value).slice(0, 10);
        if (/^\d{4}-\d{2}-\d{2}$/.test(dateText)) {
            const [year, month, day] = dateText.split('-').map(Number);
            return { year, month, day };
        }

        const parsed = new Date(value);
        if (isNaN(parsed.getTime())) return null;

        return {
            year: parsed.getFullYear(),
            month: parsed.getMonth() + 1,
            day: parsed.getDate()
        };
    }

    function getWeekRange(dateValue) {
        const parts = getDateParts(dateValue);
        if (!parts) return null;

        const date = new Date(parts.year, parts.month - 1, parts.day);
        const day = date.getDay();
        const diff = (day === 0 ? -6 : 1 - day);
        const start = new Date(date);
        start.setDate(date.getDate() + diff);
        const end = new Date(start);
        end.setDate(start.getDate() + 6);

        return {
            start: start,
            end: end
        };
    }

    function matchesReportType(transaction, dateValue) {
        const parts = getDateParts(dateValue);
        const transactionDate = getDateParts(transaction.date);
        if (!parts || !transactionDate) return false;

        switch (activeType) {
            case 'daily':
                return transactionDate.year === parts.year && transactionDate.month === parts.month && transactionDate.day === parts.day;
            case 'weekly': {
                const weekRange = getWeekRange(dateValue);
                if (!weekRange) return false;
                const transactionDateObj = new Date(transactionDate.year, transactionDate.month - 1, transactionDate.day);
                return transactionDateObj >= weekRange.start && transactionDateObj <= weekRange.end;
            }
            case 'monthly':
                return transactionDate.year === parts.year && transactionDate.month === parts.month;
            case 'yearly':
                return transactionDate.year === parts.year;
            default:
                return false;
        }
    }

    function getFilteredTransactions() {
        const selectedDate = reportDateInput.value || getTodayValue();
        return transactions.filter(function (item) {
            return matchesReportType(item, selectedDate);
        }).sort(function (a, b) {
            return new Date(b.date || 0) - new Date(a.date || 0);
        });
    }

    function buildSummary(transactions) {
        let income = 0;
        let expense = 0;
        let saving = 0;

        transactions.forEach(function (item) {
            const amount = Number(item.amount || 0);
            const type = String(item.type || '').toLowerCase();

            if (type === 'income') {
                income += amount;
            } else if (type === 'expense') {
                expense += amount;
            } else if (type === 'saving') {
                saving += amount;
            }
        });

        return {
            income: income,
            expense: expense,
            saving: saving,
            balance: income - expense - saving
        };
    }

    function getReportHeading() {
        const selectedDate = reportDateInput.value || getTodayValue();
        const label = activeType.charAt(0).toUpperCase() + activeType.slice(1);
        return label + ' Report - ' + selectedDate;
    }

    function getReportText(transactions) {
        if (!transactions.length) {
            return 'No transactions found for the selected period.';
        }

        return 'Showing ' + transactions.length + ' transaction(s) in this period.';
    }

    function renderReport() {
        const transactions = getFilteredTransactions();
        const summary = buildSummary(transactions);
        const selectedDate = reportDateInput.value || getTodayValue();

        reportTitle.textContent = getReportHeading();
        reportSummaryText.textContent = getReportText(transactions);
        reportIncome.textContent = formatCurrency(summary.income);
        reportExpense.textContent = formatCurrency(summary.expense);
        reportSaving.textContent = formatCurrency(summary.saving);
        reportBalance.textContent = formatCurrency(summary.balance);

        if (!transactions.length) {
            reportContent.innerHTML = '<p class="empty-state">No transactions found for this date range.</p>';
            return;
        }

        const rows = transactions.map(function (item) {
            const type = String(item.type || 'Transaction').toUpperCase();
            const amount = formatCurrency(item.amount || 0);
            const category = item.category || '-';
            const note = item.notes || '-';
            const dateValue = String(item.date || '-');
            return '<tr>' +
                '<td>' + dateValue + '</td>' +
                '<td>' + type + '</td>' +
                '<td>' + category + '</td>' +
                '<td>' + amount + '</td>' +
                '<td>' + note + '</td>' +
                '</tr>';
        }).join('');

        reportContent.innerHTML = '<table class="report-table">' +
            '<thead><tr><th>Date</th><th>Type</th><th>Category</th><th>Amount</th><th>Note</th></tr></thead>' +
            '<tbody>' + rows + '</tbody></table>';
    }

    function setActiveType(type) {
        activeType = type;
        reportTypeButtons.forEach(function (button) {
            button.classList.toggle('active', button.getAttribute('data-type') === type);
        });
        renderReport();
    }

    function exportCsv() {
        const transactions = getFilteredTransactions();
        const rows = [
            ['Date', 'Type', 'Category', 'Amount', 'Note']
        ];

        transactions.forEach(function (item) {
            rows.push([
                item.date || '',
                item.type || '',
                item.category || '',
                item.amount || '',
                item.notes || ''
            ]);
        });

        const csvContent = rows.map(function (row) {
            return row.map(function (value) {
                const escaped = String(value).replace(/"/g, '""');
                return '"' + escaped + '"';
            }).join(',');
        }).join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.href = url;
        link.download = activeType + '-report.csv';
        link.click();
        URL.revokeObjectURL(url);
    }

    function exportPdf() {
        window.print();
    }

    reportTypeButtons.forEach(function (button) {
        button.addEventListener('click', function () {
            setActiveType(button.getAttribute('data-type'));
        });
    });

    if (reportDateInput) {
        reportDateInput.addEventListener('change', renderReport);
        reportDateInput.value = getTodayValue();
    }

    if (exportCsvBtn) {
        exportCsvBtn.addEventListener('click', exportCsv);
    }

    if (exportPdfBtn) {
        exportPdfBtn.addEventListener('click', exportPdf);
    }

    await loadTransactions();
    renderReport();
})();
