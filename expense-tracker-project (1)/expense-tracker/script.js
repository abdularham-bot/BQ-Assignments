const STORAGE_KEY = "pocketTrackEntries";
const THEME_KEY = "pocketTrackTheme";

const form = document.getElementById("entryForm");
const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const entriesList = document.getElementById("entriesList");
const emptyState = document.getElementById("emptyState");
const categoryFilter = document.getElementById("categoryFilter");
const searchInput = document.getElementById("searchInput");
const submitButton = document.getElementById("submitButton");
const cancelEditButton = document.getElementById("cancelEdit");

let entries = loadEntries();
let editingId = null;

function loadEntries() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    console.error("Could not read saved entries:", error);
    return [];
  }
}

function saveEntries() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function formatMoney(value) {
  return "Rs. " + Number(value).toLocaleString("en-PK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function formatDate(dateString) {
  if (!dateString) return "";
  return new Date(dateString + "T00:00:00").toLocaleDateString("en-PK", {
    day: "numeric", month: "short", year: "numeric"
  });
}

function updateSummary() {
  const income = entries
    .filter(entry => entry.type === "income")
    .reduce((sum, entry) => sum + Number(entry.amount), 0);
  const expense = entries
    .filter(entry => entry.type === "expense")
    .reduce((sum, entry) => sum + Number(entry.amount), 0);

  document.getElementById("totalIncome").textContent = formatMoney(income);
  document.getElementById("totalExpense").textContent = formatMoney(expense);
  document.getElementById("balance").textContent = formatMoney(income - expense);
}

function renderEntries() {
  const selectedCategory = categoryFilter.value;
  const searchTerm = searchInput.value.trim().toLowerCase();

  const filteredEntries = entries
    .filter(entry => selectedCategory === "all" || entry.category === selectedCategory)
    .filter(entry => entry.title.toLowerCase().includes(searchTerm))
    .sort((a, b) => b.date.localeCompare(a.date));

  entriesList.innerHTML = "";
  emptyState.style.display = filteredEntries.length ? "none" : "block";
  document.getElementById("entryCount").textContent =
    `${filteredEntries.length} ${filteredEntries.length === 1 ? "entry" : "entries"}`;

  filteredEntries.forEach(entry => {
    const row = document.createElement("article");
    row.className = "entry-row";

    const main = document.createElement("div");
    main.className = "entry-main";
    const title = document.createElement("p");
    title.className = "entry-title";
    title.textContent = entry.title;
    const meta = document.createElement("p");
    meta.className = "entry-meta";
    meta.textContent = `${entry.category} · ${formatDate(entry.date)} · ${entry.type}`;
    main.append(title, meta);

    const amount = document.createElement("span");
    amount.className = `entry-amount ${entry.type}`;
    amount.textContent = `${entry.type === "income" ? "+" : "−"} ${formatMoney(entry.amount)}`;

    const actions = document.createElement("div");
    actions.className = "row-actions";
    const editButton = document.createElement("button");
    editButton.className = "icon-button";
    editButton.type = "button";
    editButton.textContent = "✎";
    editButton.title = "Edit entry";
    editButton.setAttribute("aria-label", `Edit ${entry.title}`);
    editButton.addEventListener("click", () => startEditing(entry.id));

    const deleteButton = document.createElement("button");
    deleteButton.className = "icon-button";
    deleteButton.type = "button";
    deleteButton.textContent = "×";
    deleteButton.title = "Delete entry";
    deleteButton.setAttribute("aria-label", `Delete ${entry.title}`);
    deleteButton.addEventListener("click", () => deleteEntry(entry.id));

    actions.append(editButton, deleteButton);
    row.append(main, amount, actions);
    entriesList.appendChild(row);
  });

  updateSummary();
  renderChart();
}

function renderChart() {
  const totals = {};
  entries.filter(entry => entry.type === "expense").forEach(entry => {
    totals[entry.category] = (totals[entry.category] || 0) + Number(entry.amount);
  });

  const chart = document.getElementById("categoryChart");
  chart.innerHTML = "";
  const categories = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  if (!categories.length) {
    const message = document.createElement("p");
    message.className = "chart-empty";
    message.textContent = "Your category chart will appear when you add expenses.";
    chart.appendChild(message);
    return;
  }

  const maxAmount = categories[0][1];
  categories.forEach(([category, total]) => {
    const row = document.createElement("div");
    row.className = "chart-row";
    const name = document.createElement("span");
    name.textContent = category;
    const track = document.createElement("div");
    track.className = "chart-track";
    const fill = document.createElement("div");
    fill.className = "chart-fill";
    fill.style.width = `${(total / maxAmount) * 100}%`;
    track.appendChild(fill);
    const value = document.createElement("span");
    value.className = "chart-value";
    value.textContent = formatMoney(total);
    row.append(name, track, value);
    chart.appendChild(row);
  });
}

function resetForm() {
  form.reset();
  dateInput.value = new Date().toISOString().slice(0, 10);
  typeInput.value = "expense";
  editingId = null;
  document.getElementById("formHeading").textContent = "Add an entry";
  submitButton.innerHTML = 'Add entry <span>＋</span>';
  cancelEditButton.classList.add("hidden");
}

function startEditing(id) {
  const entry = entries.find(item => item.id === id);
  if (!entry) return;
  editingId = id;
  titleInput.value = entry.title;
  amountInput.value = entry.amount;
  typeInput.value = entry.type;
  categoryInput.value = entry.category;
  dateInput.value = entry.date;
  document.getElementById("formHeading").textContent = "Edit entry";
  submitButton.textContent = "Save changes";
  cancelEditButton.classList.remove("hidden");
  titleInput.focus();
  document.querySelector(".form-panel").scrollIntoView({ behavior: "smooth", block: "start" });
}

function deleteEntry(id) {
  const entry = entries.find(item => item.id === id);
  if (!entry || !confirm(`Delete "${entry.title}"?`)) return;
  entries = entries.filter(item => item.id !== id);
  saveEntries();
  if (editingId === id) resetForm();
  renderEntries();
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const title = titleInput.value.trim();
  const amount = Number(amountInput.value);
  if (!title || !Number.isFinite(amount) || amount <= 0 || !dateInput.value) {
    alert("Please enter a title, a valid amount and a date.");
    return;
  }

  const entryData = {
    title,
    amount,
    type: typeInput.value,
    category: categoryInput.value,
    date: dateInput.value
  };

  if (editingId) {
    entries = entries.map(entry =>
      entry.id === editingId ? { ...entry, ...entryData } : entry
    );
  } else {
    entries.push({ id: (window.crypto && crypto.randomUUID)
      ? crypto.randomUUID() : String(Date.now()), ...entryData });
  }

  saveEntries();
  resetForm();
  renderEntries();
});

cancelEditButton.addEventListener("click", resetForm);
categoryFilter.addEventListener("change", renderEntries);
searchInput.addEventListener("input", renderEntries);

const themeToggle = document.getElementById("themeToggle");
function applyTheme(theme) {
  document.body.classList.toggle("dark", theme === "dark");
  themeToggle.innerHTML = theme === "dark" ? "☀ <span>Light mode</span>" : "☾ <span>Dark mode</span>";
}
themeToggle.addEventListener("click", () => {
  const nextTheme = document.body.classList.contains("dark") ? "light" : "dark";
  localStorage.setItem(THEME_KEY, nextTheme);
  applyTheme(nextTheme);
});

document.getElementById("todayLabel").textContent =
  new Date().toLocaleDateString("en-PK", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
dateInput.value = new Date().toISOString().slice(0, 10);
applyTheme(localStorage.getItem(THEME_KEY) || "light");
renderEntries();