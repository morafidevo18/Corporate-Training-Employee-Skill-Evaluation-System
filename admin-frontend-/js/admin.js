document.addEventListener("DOMContentLoaded", () => {
  const date = document.getElementById("todayDate");
  if (date) date.textContent = new Date().toLocaleDateString("en-GB", {day:"2-digit", month:"short", year:"numeric"});

  const toggle = document.getElementById("menuToggle");
  const sidebar = document.getElementById("sidebar");
  if (toggle && sidebar) toggle.addEventListener("click", () => sidebar.classList.toggle("open"));

  document.querySelectorAll("[data-demo]").forEach(button => {
    button.addEventListener("click", event => {
      event.preventDefault();
      alert(button.dataset.demo + " page/action is part of the next development phase. This is frontend demo only.");
    });
  });

  const employeeSearch = document.getElementById("employeeSearch");
  const employeeStatus = document.getElementById("employeeStatus");
  const employeeRows = [...document.querySelectorAll("#employeeTable tbody tr")];
  function filterEmployees() {
    const term = (employeeSearch?.value || "").toLowerCase();
    const status = employeeStatus?.value || "all";
    employeeRows.forEach(row => {
      const matchesText = row.textContent.toLowerCase().includes(term);
      const matchesStatus = status === "all" || row.dataset.status === status;
      row.style.display = matchesText && matchesStatus ? "" : "none";
    });
  }
  employeeSearch?.addEventListener("input", filterEmployees);
  employeeStatus?.addEventListener("change", filterEmployees);

  document.querySelectorAll("[data-approve]").forEach(button => {
    button.addEventListener("click", () => {
      const name = button.dataset.approve;
      alert(name + " would be approved here. No backend is connected, so no data has been changed.");
    });
  });

  const trainerSearch = document.getElementById("trainerSearch");
  trainerSearch?.addEventListener("input", () => {
    const term = trainerSearch.value.toLowerCase();
    document.querySelectorAll("#trainerGrid .trainer-card").forEach(card => {
      card.style.display = card.dataset.search.includes(term) ? "" : "none";
    });
  });

  const programSearch = document.getElementById("programSearch");
  programSearch?.addEventListener("input", () => {
    const term = programSearch.value.toLowerCase();
    document.querySelectorAll("#programGrid .program-card").forEach(card => {
      card.style.display = card.dataset.search.includes(term) ? "" : "none";
    });
  });
});