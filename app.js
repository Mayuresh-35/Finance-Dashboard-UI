let trendChartInstance = null;
let categoryChartInstance = null;

const transactions = [
  { date: "2026-04-01", category: "Food", amount: 500, type: "expense" },
  { date: "2026-04-02", category: "Salary", amount: 25000, type: "income" },
  { date: "2026-04-03", category: "Shopping", amount: 1200, type: "expense" },
  { date: "2026-04-04", category: "Bills", amount: 800, type: "expense" }
];

let role = "viewer";

const balanceEl = document.getElementById("balance");
const incomeEl = document.getElementById("income");
const expenseEl = document.getElementById("expenses");
const table = document.getElementById("txnTable");
const searchInput = document.getElementById("search");
const roleSwitch = document.getElementById("roleSwitch");
const addBtn = document.getElementById("addBtn");
const insightsList = document.getElementById("insightsList");

function updateSummary() {
  let income = 0;
  let expense = 0;

  transactions.forEach(t => {
    if (t.type === "income") income += t.amount;
    else expense += t.amount;
  });

  balanceEl.textContent = `₹${income - expense}`;
  incomeEl.textContent = `₹${income}`;
  expenseEl.textContent = `₹${expense}`;
}

function renderTable(data) {
  table.innerHTML = "";

  if (data.length === 0) {
    table.innerHTML = `<tr><td colspan="5">No transactions found</td></tr>`;
    return;
  }

  data.forEach((t, index) => {
    const isAdmin = role === "admin";

    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${t.date}</td>
      <td>${t.category}</td>
      <td class="${t.type === "income" ? "income" : "expense"}">
  ₹${t.amount}
      <td>${t.type}</td>
      <td>
        ${isAdmin ? `
          <button onclick="editTxn(${index})">Edit</button>
          <button onclick="deleteTxn(${index})">Delete</button>
        ` : "-"}
      </td>
    `;

    table.appendChild(row);
  });
}

searchInput.addEventListener("input", () => {
  const val = searchInput.value.toLowerCase().trim();

  const filtered = transactions.filter(t => {
    return (
      t.category.toLowerCase().includes(val) ||
      t.type.toLowerCase().includes(val) ||
      t.date.includes(val) ||
      t.amount.toString().includes(val)
    );
  });

  renderTable(filtered);
});

roleSwitch.addEventListener("change", (e) => {
  role = e.target.value;
  addBtn.classList.toggle("hidden", role !== "admin");
});

function generateInsights() {
  let categories = {};

  transactions.forEach(t => {
    if (t.type === "expense") {
      categories[t.category] =
        (categories[t.category] || 0) + t.amount;
    }
  });

  let highest = Object.entries(categories).sort((a, b) => b[1] - a[1])[0];

  insightsList.innerHTML = `
    <li>Highest spending: ${highest[0]} (₹${highest[1]})</li>
    <li>Total transactions: ${transactions.length}</li>
  `;
}

function refreshUI() {
  updateSummary();
  renderTable(transactions);
  generateInsights();
  if (window.trendChart) window.trendChart.destroy();
  if (window.categoryChart) window.categoryChart.destroy();
  initCharts();
}

function deleteTxn(index) {
  if (!confirm("Delete this transaction?")) return;

  transactions.splice(index, 1);

  refreshUI();
}


function editTxn(index) {
  const txn = transactions[index];

  const newAmount = prompt("Edit amount:", txn.amount);
  if (newAmount === null) return;

  txn.amount = Number(newAmount);

  refreshUI();
}


function initCharts() {
  const trendCtx = document.getElementById("trendChart");

  new Chart(trendCtx, {
    type: "line",
    data: {
      labels: transactions.map(t => t.date),
      datasets: [{
        label: "Amount",
        data: transactions.map(t => t.amount),
        borderColor: "#4CAF50"
      }]
    }
  });

  const catCtx = document.getElementById("CategoryChart");

  const categories = {};
  transactions.forEach(t => {
    if (t.type === "expense") {
      categories[t.category] =
        (categories[t.category] || 0) + t.amount;
    }
  });

  new Chart(catCtx, {
    type: "pie",
    data: {
      labels: Object.keys(categories),
      datasets: [{
        data: Object.values(categories),
        backgroundColor: ["#ff6384", "#36a2eb", "#ffce56"]
      }]
    }
  });
}

const themeToggle = document.getElementById("themeToggle");

let darkMode = false;

themeToggle.addEventListener("click", () => {
  darkMode = !darkMode;

  document.body.classList.toggle("dark");

  themeToggle.textContent = darkMode ? "☀️" : "🌙";
});

updateSummary();
renderTable(transactions);
generateInsights();
initCharts();