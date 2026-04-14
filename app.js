const STORAGE_KEY = "finance-tracker-transactions";

const categories = [
  "Salary",
  "Freelance",
  "Food",
  "Travel",
  "Bills",
  "Shopping",
  "Health",
  "Entertainment",
  "Savings",
  "Other"
];

const elements = {
  transactionForm: document.getElementById("transactionForm"),
  filtersForm: document.getElementById("filtersForm"),
  type: document.getElementById("type"),
  amount: document.getElementById("amount"),
  category: document.getElementById("category"),
  date: document.getElementById("date"),
  note: document.getElementById("note"),
  filterType: document.getElementById("filterType"),
  filterCategory: document.getElementById("filterCategory"),
  startDate: document.getElementById("startDate"),
  endDate: document.getElementById("endDate"),
  clearFiltersBtn: document.getElementById("clearFiltersBtn"),
  resetFormBtn: document.getElementById("resetFormBtn"),
  formMessage: document.getElementById("formMessage"),
  transactionList: document.getElementById("transactionList"),
  breakdownList: document.getElementById("breakdownList"),
  totalIncome: document.getElementById("totalIncome"),
  totalExpenses: document.getElementById("totalExpenses"),
  remainingBalance: document.getElementById("remainingBalance"),
  entryCount: document.getElementById("entryCount"),
  filterCount: document.getElementById("filterCount")
};

const state = {
  transactions: loadTransactions(),
  filters: {
    type: "all",
    category: "all",
    startDate: "",
    endDate: ""
  }
};

initializeApp();

function initializeApp() {
  populateCategoryOptions();
  resetForm();
  bindEvents();
  render();
}

function bindEvents() {
  elements.transactionForm.addEventListener("submit", handleAddTransaction);
  elements.filtersForm.addEventListener("input", handleFilterChange);
  elements.clearFiltersBtn.addEventListener("click", clearFilters);
  elements.resetFormBtn.addEventListener("click", resetForm);
}

function loadTransactions() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? sortTransactions(parsed) : [];
  } catch (error) {
    console.error("Unable to load saved transactions:", error);
    return [];
  }
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.transactions));
}

function populateCategoryOptions() {
  elements.category.innerHTML = categories
    .map((category) => `<option value="${category}">${category}</option>`)
    .join("");

  elements.filterCategory.innerHTML = [
    '<option value="all">All categories</option>',
    ...categories.map((category) => `<option value="${category}">${category}</option>`)
  ].join("");
}

function handleAddTransaction(event) {
  event.preventDefault();

  const nextTransaction = {
    id: window.crypto?.randomUUID?.() || String(Date.now()),
    type: elements.type.value,
    amount: Number(elements.amount.value),
    category: elements.category.value,
    date: elements.date.value,
    note: elements.note.value.trim()
  };

  const validationError = validateTransaction(nextTransaction);
  if (validationError) {
    showFormMessage(validationError, true);
    return;
  }

  if (nextTransaction.type === "expense" && nextTransaction.amount > getCurrentBalance()) {
    showFormMessage("Expense exceeds the current balance. Add income first or lower the amount.", true);
    return;
  }

  state.transactions = sortTransactions([...state.transactions, nextTransaction]);
  saveTransactions();
  resetForm();
  showFormMessage("Transaction added successfully.");
  render();
}

function validateTransaction(transaction) {
  if (!["income", "expense"].includes(transaction.type)) {
    return "Choose a valid transaction type.";
  }

  if (!Number.isFinite(transaction.amount) || transaction.amount <= 0) {
    return "Amount must be a positive number.";
  }

  if (!transaction.category) {
    return "Choose a category.";
  }

  if (!transaction.date) {
    return "Choose a transaction date.";
  }

  return "";
}

function getCurrentBalance() {
  return state.transactions.reduce((balance, transaction) => {
    return transaction.type === "income"
      ? balance + Number(transaction.amount)
      : balance - Number(transaction.amount);
  }, 0);
}

function handleFilterChange() {
  state.filters = {
    type: elements.filterType.value,
    category: elements.filterCategory.value,
    startDate: elements.startDate.value,
    endDate: elements.endDate.value
  };

  render();
}

function clearFilters() {
  state.filters = {
    type: "all",
    category: "all",
    startDate: "",
    endDate: ""
  };

  elements.filtersForm.reset();
  elements.filterType.value = "all";
  elements.filterCategory.value = "all";
  render();
}

function resetForm() {
  elements.transactionForm.reset();
  elements.type.value = "income";
  elements.category.value = categories[0];
  elements.date.value = getToday();
}

function render() {
  const visibleTransactions = getFilteredTransactions();
  renderSummary();
  renderTransactions(visibleTransactions);
  renderBreakdown(visibleTransactions);
  renderMeta(visibleTransactions);
}

function getFilteredTransactions() {
  const { type, category, startDate, endDate } = state.filters;

  return state.transactions.filter((transaction) => {
    const matchesType = type === "all" || transaction.type === type;
    const matchesCategory = category === "all" || transaction.category === category;
    const matchesStartDate = !startDate || transaction.date >= startDate;
    const matchesEndDate = !endDate || transaction.date <= endDate;

    return matchesType && matchesCategory && matchesStartDate && matchesEndDate;
  });
}

function renderSummary() {
  const totals = state.transactions.reduce(
    (accumulator, transaction) => {
      if (transaction.type === "income") {
        accumulator.income += Number(transaction.amount);
      } else {
        accumulator.expenses += Number(transaction.amount);
      }

      return accumulator;
    },
    { income: 0, expenses: 0 }
  );

  const balance = totals.income - totals.expenses;
  elements.totalIncome.textContent = formatCurrency(totals.income);
  elements.totalExpenses.textContent = formatCurrency(totals.expenses);
  elements.remainingBalance.textContent = formatCurrency(balance);
}

function renderTransactions(transactions) {
  if (!transactions.length) {
    elements.transactionList.innerHTML = `
      <div class="empty-state">
        <h3>No transactions found</h3>
        <p>Try changing the filters or add your first transaction.</p>
      </div>
    `;
    return;
  }

  elements.transactionList.innerHTML = transactions
    .map(
      (transaction) => `
        <article class="transaction-item">
          <div class="transaction-main">
            <div class="pill ${transaction.type}">${capitalize(transaction.type)}</div>
            <div>
              <h3>${transaction.category}</h3>
              <p>${formatDate(transaction.date)}${transaction.note ? ` - ${escapeHtml(transaction.note)}` : ""}</p>
            </div>
          </div>
          <strong class="${transaction.type === "income" ? "amount-income" : "amount-expense"}">
            ${transaction.type === "income" ? "+" : "-"}${formatCurrency(Number(transaction.amount))}
          </strong>
        </article>
      `
    )
    .join("");
}

function renderBreakdown(transactions) {
  const expenseTotals = transactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((accumulator, transaction) => {
      accumulator[transaction.category] = (accumulator[transaction.category] || 0) + Number(transaction.amount);
      return accumulator;
    }, {});

  const entries = Object.entries(expenseTotals).sort((first, second) => second[1] - first[1]);
  const totalExpenses = entries.reduce((sum, [, amount]) => sum + amount, 0);

  if (!entries.length) {
    elements.breakdownList.innerHTML = `
      <div class="empty-state compact">
        <h3>No expense data yet</h3>
        <p>Expense categories will appear here once you log spending.</p>
      </div>
    `;
    return;
  }

  elements.breakdownList.innerHTML = entries
    .map(([category, amount]) => {
      const width = totalExpenses ? (amount / totalExpenses) * 100 : 0;
      return `
        <div class="breakdown-item">
          <div class="breakdown-row">
            <span>${category}</span>
            <strong>${formatCurrency(amount)}</strong>
          </div>
          <div class="breakdown-bar">
            <span style="width:${width}%"></span>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderMeta(filteredTransactions) {
  const activeFilterCount = Object.values(state.filters).filter((value) => value && value !== "all").length;
  elements.entryCount.textContent = String(state.transactions.length);
  elements.filterCount.textContent = String(activeFilterCount);

  if (!filteredTransactions.length && state.transactions.length) {
    showFormMessage("No transactions match the current filters.");
    return;
  }

  if (!state.transactions.length) {
    showFormMessage("Start by adding an income transaction to establish a balance.");
  }
}

function sortTransactions(transactions) {
  return [...transactions].sort((first, second) => {
    if (first.date === second.date) {
      return String(second.id).localeCompare(String(first.id));
    }

    return second.date.localeCompare(first.date);
  });
}

function showFormMessage(message, isError = false) {
  elements.formMessage.textContent = message;
  elements.formMessage.className = `message ${isError ? "error" : "success"}`;
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(value);
}

function formatDate(value) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(`${value}T00:00:00`));
}

function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function getToday() {
  const today = new Date();
  const offset = today.getTimezoneOffset() * 60000;
  return new Date(today.getTime() - offset).toISOString().slice(0, 10);
}

function escapeHtml(value) {
  const div = document.createElement("div");
  div.textContent = value;
  return div.innerHTML;
}
