const expenses = JSON.parse(localStorage.getItem("expenses")) || [];
const addButton = document.getElementById("add");

const icons = {
    "Їжа": "🍔",
    "Транспорт": "🚌",
    "Розваги": "🎮",
    "Комунальні": "🏠",
    "Інше": "📦"
};

function formatMoney(value) {
    return value.toLocaleString("uk-UA", { maximumFractionDigits: 2 }) + " грн";
}

function formatDate(date) {
    return date.split("-").reverse().join(".");
}

function saveExpenses() {
    localStorage.setItem("expenses", JSON.stringify(expenses));
}

function showSummary() {
    const summary = document.getElementById("summary");

    let total = 0;
    for (const expense of expenses) {
        total += expense.amount;
    }

    let average = 0;
    if (expenses.length > 0) {
        average = total / expenses.length;
    }

    const byCategory = {};
    for (const expense of expenses) {
        if (byCategory[expense.category] === undefined) {
            byCategory[expense.category] = 0;
        }
        byCategory[expense.category] += expense.amount;
    }

    let html = '<div class="stats">';
    html += '<div class="stat stat-main"><span class="stat-label">Загальна сума</span><span class="stat-value">' + formatMoney(total) + '</span></div>';
    html += '<div class="stat"><span class="stat-label">Кількість витрат</span><span class="stat-value">' + expenses.length + '</span></div>';
    html += '<div class="stat"><span class="stat-label">Середня витрата</span><span class="stat-value">' + formatMoney(average) + '</span></div>';
    html += '</div>';

    if (expenses.length > 0) {
        html += '<h3>По категоріях</h3>';
        for (const category in byCategory) {
            const sum = byCategory[category];
            let percent = 0;
            if (total > 0) {
                percent = Math.round(sum / total * 100);
            }
            const icon = icons[category] || "💸";

            html += '<div class="bar-row">';
            html += '<div class="bar-top"><span>' + icon + ' ' + category + '</span><span>' + formatMoney(sum) + ' · ' + percent + '%</span></div>';
            html += '<div class="bar"><div class="bar-fill" style="width: ' + percent + '%"></div></div>';
            html += '</div>';
        }
    }

    summary.innerHTML = html;
}

function showExpenses() {
    const list = document.getElementById("expense-list");
    list.innerHTML = "";

    if (expenses.length === 0) {
        list.innerHTML = '<li class="empty">Витрат поки немає. Додай першу!</li>';
    }

    for (let i = 0; i < expenses.length; i++) {
        const expense = expenses[i];
        const icon = icons[expense.category] || "💸";
        const item = document.createElement("li");

        item.innerHTML =
            '<div class="expense-main">' +
                '<span class="badge" data-category="' + expense.category + '">' + icon + ' ' + expense.category + '</span>' +
                '<span class="expense-desc"></span>' +
                '<span class="expense-date">' + formatDate(expense.date) + '</span>' +
            '</div>' +
            '<span class="expense-amount">' + formatMoney(expense.amount) + '</span>';
        item.querySelector(".expense-desc").textContent = expense.description;

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "✕";
        deleteButton.title = "Видалити";
        deleteButton.addEventListener("click", function () {
            expenses.splice(i, 1);
            saveExpenses();
            showExpenses();
        });

        item.appendChild(deleteButton);
        list.appendChild(item);
    }
    showSummary();
}

addButton.addEventListener("click", function () {
    const amount = Number(document.getElementById("amount").value);
    const category = document.getElementById("category").value;
    const date = document.getElementById("date").value;
    const description = document.getElementById("description").value;

    if (amount <= 0 || date === "") {
        alert("Введіть суму більше нуля та оберіть дату");
        return;
    }

    const expense = {
        amount: amount,
        category: category,
        date: date,
        description: description
    };

    expenses.push(expense);
    saveExpenses();
    showExpenses();

    document.getElementById("amount").value = "";
    document.getElementById("description").value = "";
});

document.getElementById("date").value = new Date().toLocaleDateString("sv-SE");
showExpenses();