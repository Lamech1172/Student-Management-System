// Initial Data (uses localStorage so changes persist on refresh)
let students = JSON.parse(localStorage.getItem("ap_students")) || [
  { id: 1, roll: "101", name: "Aarav Sharma", className: "5-A", parentPhone: "+91 9876543210" },
  { id: 2, roll: "102", name: "Diya Patel", className: "5-A", parentPhone: "+91 9876543211" },
  { id: 3, roll: "103", name: "Karthik R", className: "5-B", parentPhone: "+91 9876543212" }
];

const todayStr = new Date().toISOString().split("T")[0];
document.getElementById("todayDate").textContent = todayStr;
document.getElementById("attDate").value = todayStr;

let attendance = JSON.parse(localStorage.getItem("ap_attendance")) || [
  { date: todayStr, studentId: 1, name: "Aarav Sharma", className: "5-A", status: "Present" },
  { date: todayStr, studentId: 2, name: "Diya Patel", className: "5-A", status: "Absent" },
  { date: todayStr, studentId: 3, name: "Karthik R", className: "5-B", status: "Present" }
];

let leaves = JSON.parse(localStorage.getItem("ap_leaves")) || [
  { id: 1, student: "Diya Patel", date: todayStr, reason: "Fever", status: "Pending" }
];

let lineChart, pieChart;

function saveData() {
  localStorage.setItem("ap_students", JSON.stringify(students));
  localStorage.setItem("ap_attendance", JSON.stringify(attendance));
  localStorage.setItem("ap_leaves", JSON.stringify(leaves));
}

// Navigation & Mobile Menu
const sidebar = document.getElementById("sidebar");
document.getElementById("menuBtn").addEventListener("click", () => {
  sidebar.classList.toggle("-translate-x-full");
});

document.querySelectorAll(".nav-link").forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    const target = link.getAttribute("href").substring(1);
    document.querySelectorAll(".nav-link").forEach((l) => l.classList.remove("active"));
    link.classList.add("active");
    document.querySelectorAll(".page-section").forEach((sec) => sec.classList.add("hidden"));
    document.getElementById(target).classList.remove("hidden");
    document.getElementById("pageTitle").textContent = link.textContent.trim();
    sidebar.classList.add("-translate-x-full");
    renderAll();
  });
});

// Student CRUD
document.getElementById("studentForm").addEventListener("submit", (e) => {
  e.preventDefault();
  students.push({
    id: Date.now(),
    name: document.getElementById("stuName").value.trim(),
    roll: document.getElementById("stuRoll").value.trim(),
    className: document.getElementById("stuClass").value,
    parentPhone: document.getElementById("stuParent").value.trim()
  });
  saveData();
  e.target.reset();
  renderAll();
});

function deleteStudent(id) {
  students = students.filter((s) => s.id !== id);
  saveData();
  renderAll();
}

document.getElementById("studentSearch").addEventListener("input", renderStudents);

function renderStudents() {
  const query = document.getElementById("studentSearch").value.toLowerCase();
  const tbody = document.getElementById("studentTableBody");
  tbody.innerHTML = students
    .filter((s) => s.name.toLowerCase().includes(query) || s.roll.toLowerCase().includes(query))
    .map(
      (s) => `
      <tr>
        <td class="p-3 font-medium">${s.roll}</td>
        <td class="p-3">${s.name}</td>
        <td class="p-3">${s.className}</td>
        <td class="p-3">${s.parentPhone}</td>
        <td class="p-3 text-right">
          <button onclick="deleteStudent(${s.id})" class="text-red-500 hover:text-red-700 text-xs font-semibold">
            <i class="fas fa-trash mr-1"></i>Delete
          </button>
        </td>
      </tr>`
    )
    .join("");
}

// Class Cards
function renderClasses() {
  const classes = ["5-A", "5-B", "6-A"];
  document.getElementById("classCards").innerHTML = classes
    .map((cls) => {
      const count = students.filter((s) => s.className === cls).length;
      return `
      <div class="stat-card">
        <div class="flex items-center justify-between">
          <h4 class="text-lg font-bold text-[#065F46]">Class ${cls}</h4>
          <span class="px-2.5 py-1 text-xs rounded-full bg-[#D1FAE5] text-[#065F46] font-semibold">${count} Students</span>
        </div>
        <p class="text-sm text-gray-500 mt-2">Active section for daily attendance tracking.</p>
      </div>`;
    })
    .join("");
}

// Daily Attendance
function renderAttendance() {
  const selectedDate = document.getElementById("attDate").value;
  document.getElementById("attendanceTableBody").innerHTML = students
    .map((s) => {
      const existing = attendance.find((a) => a.date === selectedDate && a.studentId === s.id);
      const status = existing ? existing.status : "Present";
      return `
      <tr>
        <td class="p-3">${s.roll}</td>
        <td class="p-3 font-medium">${s.name}</td>
        <td class="p-3">${s.className}</td>
        <td class="p-3">
          <select data-id="${s.id}" data-name="${s.name}" data-class="${s.className}" class="att-select input-field">
            <option ${status === "Present" ? "selected" : ""}>Present</option>
            <option ${status === "Absent" ? "selected" : ""}>Absent</option>
            <option ${status === "Late" ? "selected" : ""}>Late</option>
            <option ${status === "Leave" ? "selected" : ""}>Leave</option>
          </select>
        </td>
      </tr>`;
    })
    .join("");
}

document.getElementById("attDate").addEventListener("change", renderAttendance);

document.getElementById("saveAttendanceBtn").addEventListener("click", () => {
  const selectedDate = document.getElementById("attDate").value;
  attendance = attendance.filter((a) => a.date !== selectedDate);
  document.querySelectorAll(".att-select").forEach((sel) => {
    attendance.push({
      date: selectedDate,
      studentId: Number(sel.dataset.id),
      name: sel.dataset.name,
      className: sel.dataset.class,
      status: sel.value
    });
  });
  saveData();
  alert("Attendance saved for " + selectedDate);
  renderAll();
});

// Reports & CSV Export
function renderReports() {
  document.getElementById("reportTableBody").innerHTML = attendance
    .map(
      (a) => `
      <tr>
        <td class="p-3">${a.date}</td>
        <td class="p-3 font-medium">${a.name}</td>
        <td class="p-3">${a.className}</td>
        <td class="p-3"><span class="px-2 py-1 rounded text-xs font-semibold ${
          a.status === "Present"
            ? "bg-[#D1FAE5] text-[#065F46]"
            : a.status === "Absent"
            ? "bg-red-100 text-red-700"
            : "bg-amber-100 text-amber-700"
        }">${a.status}</span></td>
      </tr>`
    )
    .join("");
}

document.getElementById("exportCsvBtn").addEventListener("click", () => {
  const rows = [["Date", "Student", "Class", "Status"]];
  attendance.forEach((a) => rows.push([a.date, a.name, a.className, a.status]));
  const csv = rows.map((r) => r.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "attendance_report.csv";
  link.click();
});

// Student History
function renderHistory() {
  document.getElementById("historyList").innerHTML = students
    .map((s) => {
      const records = attendance.filter((a) => a.studentId === s.id);
      const present = records.filter((r) => r.status === "Present").length;
      const pct = records.length ? Math.round((present / records.length) * 100) : 0;
      return `
      <div class="p-4 border border-gray-100 rounded-lg flex items-center justify-between">
        <div>
          <p class="font-semibold">${s.name} (${s.roll})</p>
          <p class="text-xs text-gray-500">Class ${s.className} • ${records.length} recorded days</p>
        </div>
        <span class="px-3 py-1 rounded-full bg-[#D1FAE5] text-[#065F46] text-xs font-bold">${pct}% Present</span>
      </div>`;
    })
    .join("");
}

// Leave Management
document.getElementById("leaveForm").addEventListener("submit", (e) => {
  e.preventDefault();
  leaves.push({
    id: Date.now(),
    student: document.getElementById("leaveStudent").value.trim(),
    date: document.getElementById("leaveDate").value,
    reason: document.getElementById("leaveReason").value.trim(),
    status: "Pending"
  });
  saveData();
  e.target.reset();
  renderAll();
});

function updateLeave(id, status) {
  leaves = leaves.map((l) => (l.id === id ? { ...l, status } : l));
  saveData();
  renderAll();
}

function renderLeaves() {
  document.getElementById("leaveTableBody").innerHTML = leaves
    .map(
      (l) => `
      <tr>
        <td class="p-3 font-medium">${l.student}</td>
        <td class="p-3">${l.date}</td>
        <td class="p-3">${l.reason}</td>
        <td class="p-3 font-semibold">${l.status}</td>
        <td class="p-3 text-right space-x-2">
          <button onclick="updateLeave(${l.id}, 'Approved')" class="text-[#10B981] text-xs font-semibold">Approve</button>
          <button onclick="updateLeave(${l.id}, 'Rejected')" class="text-red-500 text-xs font-semibold">Reject</button>
        </td>
      </tr>`
    )
    .join("");
}

// Dashboard Stats & Chart.js
function renderStatsAndCharts() {
  const todayAtt = attendance.filter((a) => a.date === todayStr);
  document.getElementById("statTotal").textContent = students.length;
  document.getElementById("statPresent").textContent = todayAtt.filter((a) => a.status === "Present").length;
  document.getElementById("statAbsent").textContent = todayAtt.filter((a) => a.status === "Absent").length;
  document.getElementById("statLeaves").textContent = leaves.filter((l) => l.status === "Pending").length;

  const ctxLine = document.getElementById("dashboardChart");
  if (lineChart) lineChart.destroy();
  lineChart = new Chart(ctxLine, {
    type: "line",
    data: {
      labels: ["Mon", "Tue", "Wed", "Thu", "Fri"],
      datasets: [{
        label: "Attendance %",
        data: [92, 88, 95, 90, 94],
        borderColor: "#10B981",
        backgroundColor: "rgba(16, 185, 129, 0.15)",
        fill: true,
        tension: 0.35
      }]
    },
    options: { responsive: true, maintainAspectRatio: false }
  });

  const presentCount = attendance.filter((a) => a.status === "Present").length;
  const absentCount = attendance.filter((a) => a.status === "Absent").length;
  const lateCount = attendance.filter((a) => a.status === "Late").length;
  const leaveCount = attendance.filter((a) => a.status === "Leave").length;

  const ctxPie = document.getElementById("statusPieChart");
  if (pieChart) pieChart.destroy();
  pieChart = new Chart(ctxPie, {
    type: "doughnut",
    data: {
      labels: ["Present", "Absent", "Late", "Leave"],
      datasets: [{
        data: [presentCount || 1, absentCount, lateCount, leaveCount],
        backgroundColor: ["#10B981", "#EF4444", "#F59E0B", "#3B82F6"]
      }]
    },
    options: { responsive: true, maintainAspectRatio: false }
  });
}

function renderAll() {
  renderStudents();
  renderClasses();
  renderAttendance();
  renderReports();
  renderHistory();
  renderLeaves();
  renderStatsAndCharts();
}

renderAll();
