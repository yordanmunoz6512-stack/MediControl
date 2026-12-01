
let medicines = JSON.parse(localStorage.getItem("medicines")) || [
  { name: "Paracetamol", dose: "500 mg", frequency: "Cada 8 horas", time: "20:00", stock: 6 },
  { name: "Ibuprofeno", dose: "400 mg", frequency: "Cada 12 horas", time: "14:00", stock: 2 },
  { name: "Omeprazol", dose: "20 mg", frequency: "Una vez al día", time: "08:00", stock: 15 }
];

let history = JSON.parse(localStorage.getItem("history")) || [];
let editingIndex = -1;

function saveData() {
  localStorage.setItem("medicines", JSON.stringify(medicines));
  localStorage.setItem("history", JSON.stringify(history));
}

function navigate(page, button) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.getElementById(page).classList.add("active");

  document.querySelectorAll(".nav-item").forEach(b => b.classList.remove("selected"));
  button.classList.add("selected");
}

function renderMedicines() {
  const list = document.getElementById("medicineList");

  if (!medicines.length) {
    list.innerHTML = '<p class="empty">No tienes medicamentos registrados.</p>';
    return;
  }

  list.innerHTML = medicines.map((med, index) => `
    <article class="medicine-card">
      <h3>${escapeHTML(med.name)} ${escapeHTML(med.dose)}</h3>
      <p>Frecuencia: ${escapeHTML(med.frequency)}</p>
      <p>Horario: ${escapeHTML(med.time)}</p>
      <p>Stock: ${med.stock} pastillas</p>
      ${med.stock <= 3 ? '<span class="low-stock">⚠ Stock bajo</span>' : ''}
      <div class="card-actions">
        <button onclick="editMedicine(${index})">Editar</button>
        <button onclick="deleteMedicine(${index})">Eliminar</button>
      </div>
    </article>
  `).join("");
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;",
    '"': "&quot;", "'": "&#39;"
  })[char]);
}

function openForm() {
  editingIndex = -1;
  document.getElementById("medicineForm").reset();
  document.getElementById("medicineDialog").showModal();
}

function closeForm() {
  document.getElementById("medicineDialog").close();
}

document.getElementById("medicineForm").addEventListener("submit", event => {
  event.preventDefault();

  const medicine = {
    name: document.getElementById("medName").value.trim(),
    dose: document.getElementById("medDose").value.trim(),
    frequency: document.getElementById("medFrequency").value,
    time: document.getElementById("medTime").value,
    stock: Number(document.getElementById("medStock").value)
  };

  if (!medicine.name || !medicine.dose || medicine.stock < 0) return;

  if (editingIndex >= 0) {
    medicines[editingIndex] = medicine;
  } else {
    medicines.push(medicine);
  }

  saveData();
  renderMedicines();
  updateDashboard();
  closeForm();
});

function editMedicine(index) {
  editingIndex = index;
  const med = medicines[index];

  document.getElementById("medName").value = med.name;
  document.getElementById("medDose").value = med.dose;
  document.getElementById("medFrequency").value = med.frequency;
  document.getElementById("medTime").value = med.time;
  document.getElementById("medStock").value = med.stock;

  document.getElementById("medicineDialog").showModal();
}

function deleteMedicine(index) {
  if (confirm("¿Deseas eliminar este medicamento?")) {
    medicines.splice(index, 1);
    saveData();
    renderMedicines();
    updateDashboard();
  }
}

function takeDose() {
  const med = medicines.find(m => m.name === "Paracetamol");

  if (!med) {
    alert("No tienes Paracetamol registrado.");
    return;
  }

  if (med.stock <= 0) {
    alert("No hay existencias. Revisa el inventario.");
    return;
  }

  med.stock--;

  history.unshift({
    name: med.name,
    dose: med.dose,
    time: new Date().toLocaleTimeString("es-MX"),
    date: new Date().toLocaleDateString("es-MX"),
    status: "Tomada"
  });

  saveData();
  renderHistory();
  renderMedicines();
  updateDashboard();

  alert("¡Toma registrada correctamente!");
}

function postponeDose() {
  alert("Recordatorio pospuesto. Recuerda consultar tu horario de medicación.");
}

function renderHistory() {
  const list = document.getElementById("historyList");

  if (!history.length) {
    list.innerHTML = '<p class="empty">No hay tomas registradas todavía.</p>';
    return;
  }

  list.innerHTML = history.map(item => `
    <div style="padding:12px 0;border-bottom:1px solid #eee">
      <strong>✓ ${escapeHTML(item.name)} ${escapeHTML(item.dose)}</strong>
      <p style="color:#71808b;font-size:13px;margin-top:6px">
        ${escapeHTML(item.date)} · ${escapeHTML(item.time)} · ${escapeHTML(item.status)}
      </p>
    </div>
  `).join("");
}

function updateDashboard() {
  document.getElementById("takenCount").textContent = history.length;
  document.getElementById("pendingCount").textContent = "1";

  const activity = document.getElementById("recentActivity");

  activity.innerHTML = history.length
    ? `<p>✓ Última toma: ${escapeHTML(history[0].name)} · ${escapeHTML(history[0].time)}</p>`
    : '<p class="empty">Todavía no hay registros.</p>';

  const next = medicines.find(m => m.name === "Paracetamol");

  document.getElementById("nextMedicine").textContent = next
    ? `${next.name} ${next.dose}`
    : "No hay próxima toma registrada";

  document.querySelector(".stock").innerHTML = next
    ? `📦 Stock restante: <strong>${next.stock} pastillas</strong>`
    : "Agrega un medicamento para comenzar.";
}

function showNotifications() {
  const low = medicines.filter(m => m.stock <= 3);

  alert(low.length
    ? "Medicamentos con stock bajo: " + low.map(m => m.name).join(", ")
    : "No tienes alertas de stock bajo.");
}

function saveProfile() {
  const name = document.getElementById("profileName").value.trim();

  if (!name) {
    alert("Escribe tu nombre.");
    return;
  }

  document.querySelector("#inicio h1").textContent = `Hola, ${name} 👋`;
  document.querySelector(".avatar").textContent = name[0].toUpperCase();
  localStorage.setItem("profileName", name);
  alert("Perfil actualizado correctamente.");
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("today").textContent =
    new Date().toLocaleDateString("es-MX", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });

  const savedName = localStorage.getItem("profileName");

  if (savedName) {
    document.getElementById("profileName").value = savedName;
    document.querySelector("#inicio h1").textContent = `Hola, ${savedName} 👋`;
    document.querySelector(".avatar").textContent = savedName[0].toUpperCase();
  }

  renderMedicines();
  renderHistory();
  updateDashboard();
});
