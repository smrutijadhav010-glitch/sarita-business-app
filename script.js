// 🔐 Password Lock
let password = "1234";

window.onload = function () {
  let userPass = prompt("Enter Password");

  if (userPass !== password) {
    document.body.innerHTML = "<h2>Access Denied ❌</h2>";
  }
};

// 📦 Data Storage
let currentBusiness = "";

let data = JSON.parse(localStorage.getItem("businessData")) || {
  "Sarita Cold Drink": [],
  "Sarita General Store": [],
  "Sarita Kokani Mewa": []
};

let editIndex = -1;
let chart = null;

// 🏢 Open Business
function openBusiness(name) {
  currentBusiness = name;
  document.getElementById("app").classList.remove("hidden");
  document.getElementById("title").innerText = name;
  showRecords();
}

// ➕ Add / Edit Record
function addRecord() {
  if (!currentBusiness) {
    alert("Please select a business first!");
    return;
  }

  let date = document.getElementById("date").value;
  let income = document.getElementById("income").value;
  let expense = document.getElementById("expense").value;
  let note = document.getElementById("note").value;

  if (date === "" || income === "" || expense === "") {
    alert("Fill all fields correctly!");
    return;
  }

  income = Number(income);
  expense = Number(expense);

  let record = { date, income, expense, note };

  if (editIndex === -1) {
    data[currentBusiness].push(record);
  } else {
    data[currentBusiness][editIndex] = record;
    editIndex = -1;
  }

  localStorage.setItem("businessData", JSON.stringify(data));

  clearInputs();
  showRecords();
}

// 📋 Show Records
function showRecords() {
  let list = document.getElementById("list");
  let summary = document.getElementById("summary");

  list.innerHTML = "";

  let totalIncome = 0;
  let totalExpense = 0;

  let records = data[currentBusiness] || [];

  records.forEach((r, index) => {
    let income = Number(r.income);
    let expense = Number(r.expense);

    totalIncome += income;
    totalExpense += expense;

    let li = document.createElement("li");

    li.innerHTML = `
      📅 ${r.date} | 💰 ₹${income} | 💸 ₹${expense} | 📝 ${r.note}
      <br>
      <button onclick="editRecord(${index})">✏️ Edit</button>
      <button onclick="deleteRecord(${index})">❌ Delete</button>
    `;

    list.appendChild(li);
  });

  let profit = totalIncome - totalExpense;

  summary.innerText =
    `Total Income: ₹${totalIncome} | Expense: ₹${totalExpense} | Profit: ₹${profit}`;

  drawChart();
}

// ❌ Delete Record
function deleteRecord(index) {
  data[currentBusiness].splice(index, 1);
  localStorage.setItem("businessData", JSON.stringify(data));
  showRecords();
}

// ✏️ Edit Record
function editRecord(index) {
  let r = data[currentBusiness][index];

  document.getElementById("date").value = r.date;
  document.getElementById("income").value = r.income;
  document.getElementById("expense").value = r.expense;
  document.getElementById("note").value = r.note;

  editIndex = index;
}

// 🧹 Clear Inputs
function clearInputs() {
  document.getElementById("date").value = "";
  document.getElementById("income").value = "";
  document.getElementById("expense").value = "";
  document.getElementById("note").value = "";
}

// 📊 Profit vs Expense Chart
function drawChart() {
  let profits = [];
  let expenses = [];
  let labels = [];

  let records = data[currentBusiness] || [];

  records.forEach((r) => {
    let income = Number(r.income);
    let expense = Number(r.expense);
    let profit = income - expense;

    labels.push(r.date);
    profits.push(profit);
    expenses.push(expense);
  });

  let canvas = document.getElementById("chart");
  if (!canvas) return;

  let ctx = canvas.getContext("2d");

  if (chart) {
    chart.destroy();
  }

  chart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: labels,
      datasets: [
        {
          label: "Profit 💰",
          data: profits
        },
        {
          label: "Expense 💸",
          data: expenses
        }
      ]
    }
  });
}
// 📊 Monthly Report
function showMonthlyReport() {
  let records = data[currentBusiness] || [];
  let monthly = {};

  records.forEach(r => {
    let month = r.date.substring(0, 7);

    if (!monthly[month]) {
      monthly[month] = { income: 0, expense: 0 };
    }

    monthly[month].income += Number(r.income);
    monthly[month].expense += Number(r.expense);
  });

  let report = "📊 Monthly Report:\n\n";

  for (let m in monthly) {
    let profit = monthly[m].income - monthly[m].expense;
    report += `${m} ➜ Income: ₹${monthly[m].income}, Expense: ₹${monthly[m].expense}, Profit: ₹${profit}\n`;
  }

  alert(report);
}

// 📄 Download PDF
function downloadPDF() {
  const { jsPDF } = window.jspdf;
  let doc = new jsPDF();

  let y = 10;
  doc.text("Sarita Business Report", 10, y);
  y += 10;

  let records = data[currentBusiness] || [];

  records.forEach((r) => {
    doc.text(
      `${r.date} | Income: ₹${r.income} | Expense: ₹${r.expense}`,
      10,
      y
    );
    y += 10;
  });

  doc.save("report.pdf");
}

// ☁️ Backup Export
function exportData() {
  let dataStr = JSON.stringify(data);
  let blob = new Blob([dataStr], { type: "application/json" });

  let a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "backup.json";
  a.click();
}

// ☁️ Backup Import
function importData(event) {
  let file = event.target.files[0];
  let reader = new FileReader();

  reader.onload = function () {
    data = JSON.parse(reader.result);
    localStorage.setItem("businessData", JSON.stringify(data));
    alert("Data Restored!");
    showRecords();
  };

  reader.readAsText(file);
}
// Splash hide
setTimeout(() => {
  document.getElementById("splash").style.display = "none";
}, 2000);
// 🌙 Dark Mode Toggle
function toggleDark() {
  document.body.classList.toggle("dark");
}