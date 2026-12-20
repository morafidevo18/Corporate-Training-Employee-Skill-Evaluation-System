// Corporate Training System - Frontend demonstration only

const loginView = document.getElementById("loginView");
const registerView = document.getElementById("registerView");
const dashboardView = document.getElementById("dashboardView");
const message = document.getElementById("message");

const STORAGE_KEY = "cts_approval_demo_accounts";

function getAccounts() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveAccounts(accounts) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
}

// Create a predefined Admin account once.
// Admin cannot be created from the public registration form.
function initializeAdmin() {
  const accounts = getAccounts();
  const adminExists = accounts.some(
    account => account.email === "admin@cts.com" && account.role === "Admin"
  );

  if (!adminExists) {
    accounts.push({
      name: "System Admin",
      email: "admin@cts.com",
      password: "Admin123",
      role: "Admin",
      status: "Approved"
    });
  }

  saveAccounts(accounts);
}

initializeAdmin();

function showView(view) {
  [loginView, registerView, dashboardView].forEach(section => {
    section.classList.add("hidden");
  });
  view.classList.remove("hidden");
  message.textContent = "";
  message.style.color = "#c04444";
}

document.getElementById("showRegister").addEventListener("click", () => {
  showView(registerView);
});

document.getElementById("showLogin").addEventListener("click", () => {
  showView(loginView);
});

// New Employee, HR Manager and Trainer accounts are created as Pending.
document.getElementById("registerForm").addEventListener("submit", event => {
  event.preventDefault();

  const name = document.getElementById("fullName").value.trim();
  const email = document.getElementById("registerEmail").value.trim().toLowerCase();
  const password = document.getElementById("registerPassword").value;
  const role = document.getElementById("registerRole").value;

  if (!["Employee", "HR Manager", "Trainer"].includes(role)) {
    message.textContent = "Please select a valid registration role.";
    return;
  }

  const accounts = getAccounts();

  if (accounts.some(account => account.email === email)) {
    message.textContent = "This email already has an account.";
    return;
  }

  accounts.push({
    name,
    email,
    password,
    role,
    status: "Pending",
    createdAt: new Date().toLocaleString()
  });

  saveAccounts(accounts);
  event.target.reset();
  showView(loginView);
  message.style.color = "#20965b";
  message.textContent = "Registration submitted. Please wait for Admin approval.";
});

// Login requires matching email, password, selected role and Approved status.
document.getElementById("loginForm").addEventListener("submit", event => {
  event.preventDefault();

  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const password = document.getElementById("loginPassword").value;
  const role = document.getElementById("loginRole").value;

  const account = getAccounts().find(item =>
    item.email === email &&
    item.password === password &&
    item.role === role
  );

  if (!account) {
    message.textContent = "Invalid email, password or selected role.";
    return;
  }

  if (account.status === "Pending") {
    message.textContent = "Your account is waiting for Admin approval.";
    return;
  }

  if (account.status === "Rejected") {
    message.textContent = "Your registration was rejected. Please contact Admin.";
    return;
  }

  if (account.status !== "Approved") {
    message.textContent = "This account is not active.";
    return;
  }

  openDashboard(account);
});

function openDashboard(account) {
  document.getElementById("welcomeTitle").textContent = `Welcome, ${account.name}!`;
  document.getElementById("welcomeMessage").textContent =
    account.email ? `Signed in as ${account.email}` : "You are using guest access.";

  const normalDashboard = document.getElementById("normalDashboard");
  const adminDashboard = document.getElementById("adminDashboard");

  if (account.role === "Admin") {
    normalDashboard.classList.add("hidden");
    adminDashboard.classList.remove("hidden");
    document.getElementById("dashboardEyebrow").textContent = "ADMIN CONTROL PANEL";
    showView(dashboardView);
    loadAdminDashboard();
    return;
  }

  adminDashboard.classList.add("hidden");
  normalDashboard.classList.remove("hidden");
  document.getElementById("dashboardEyebrow").textContent = "USER DASHBOARD";
  document.getElementById("roleChip").textContent = account.role.toUpperCase();
  document.getElementById("dashboardHeading").textContent = `${account.role} Dashboard`;

  const descriptions = {
    "Employee": "View your assigned training programs, learning progress and skill evaluation.",
    "HR Manager": "Manage employee information, review skill gaps and coordinate training programs.",
    "Trainer": "View training assignments, manage sessions and evaluate employee performance.",
    "Guest": "Explore the platform introduction. Guest access is limited."
  };

  document.getElementById("dashboardDescription").textContent =
    descriptions[account.role] || "Welcome to the system.";

  showView(dashboardView);
}

// Admin view: counts and approval/rejection request cards.
function loadAdminDashboard() {
  const accounts = getAccounts();
  const users = accounts.filter(account => account.role !== "Admin");
  const pending = users.filter(account => account.status === "Pending");
  const approved = users.filter(account => account.status === "Approved");
  const rejected = users.filter(account => account.status === "Rejected");

  document.getElementById("pendingCount").textContent = pending.length;
  document.getElementById("approvedCount").textContent = approved.length;
  document.getElementById("employeeCount").textContent =
    approved.filter(account => account.role === "Employee").length;
  document.getElementById("hrCount").textContent =
    approved.filter(account => account.role === "HR Manager").length;
  document.getElementById("trainerCount").textContent =
    approved.filter(account => account.role === "Trainer").length;
  document.getElementById("rejectedCount").textContent = rejected.length;

  const pendingList = document.getElementById("pendingList");
  pendingList.innerHTML = "";

  if (pending.length === 0) {
    pendingList.innerHTML = '<div class="no-requests">No pending approval requests.</div>';
  } else {
    pending.forEach(account => {
      const card = document.createElement("article");
      card.className = "request-card";

      const name = document.createElement("h4");
      name.textContent = account.name;

      const email = document.createElement("p");
      email.textContent = `Email: ${account.email}`;

      const role = document.createElement("p");
      role.textContent = `Role: ${account.role}`;

      const date = document.createElement("p");
      date.textContent = `Registered: ${account.createdAt || "Date not available"}`;

      const actions = document.createElement("div");
      actions.className = "request-actions";

      const approve = document.createElement("button");
      approve.className = "approve-btn";
      approve.textContent = "Approve";
      approve.addEventListener("click", () => updateAccountStatus(account.email, "Approved"));

      const reject = document.createElement("button");
      reject.className = "reject-btn";
      reject.textContent = "Reject";
      reject.addEventListener("click", () => updateAccountStatus(account.email, "Rejected"));

      actions.append(approve, reject);
      card.append(name, email, role, date, actions);
      pendingList.appendChild(card);
    });
  }

  const reviewedList = document.getElementById("reviewedList");
  reviewedList.innerHTML = "";

  const reviewed = users.filter(account =>
    account.status === "Approved" || account.status === "Rejected"
  );

  if (reviewed.length === 0) {
    reviewedList.innerHTML = '<div class="no-requests">No reviewed accounts yet.</div>';
  } else {
    reviewed.slice().reverse().forEach(account => {
      const card = document.createElement("article");
      card.className = "request-card";

      const name = document.createElement("h4");
      name.textContent = account.name;

      const details = document.createElement("p");
      details.textContent = `${account.email} · ${account.role}`;

      const status = document.createElement("span");
      status.className = account.status === "Rejected"
        ? "status-label rejected"
        : "status-label";
      status.textContent = account.status;

      card.append(name, details, status);
      reviewedList.appendChild(card);
    });
  }
}

function updateAccountStatus(email, newStatus) {
  const accounts = getAccounts();
  const account = accounts.find(item =>
    item.email === email && item.role !== "Admin"
  );

  if (!account) return;

  account.status = newStatus;
  account.reviewedAt = new Date().toLocaleString();
  saveAccounts(accounts);
  loadAdminDashboard();
}

// Guest can enter without registration or approval.
document.getElementById("guestButton").addEventListener("click", () => {
  openDashboard({
    name: "Guest User",
    email: "",
    role: "Guest",
    status: "Approved"
  });
});

// Log out returns to the login page.
document.getElementById("logoutButton").addEventListener("click", () => {
  document.getElementById("loginForm").reset();
  showView(loginView);
});
