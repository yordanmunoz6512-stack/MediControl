
/* =====================================
   MEDICONTROL - FUNCIONES PRINCIPALES
===================================== */

// DATOS

let medicines = JSON.parse(localStorage.getItem("medicines")) || [
  {
    name: "Paracetamol",
    dose: "500 mg",
    frequency: "Cada 8 horas",
    time: "20:00",
    stock: 6
  },
  {
    name: "Ibuprofeno",
    dose: "400 mg",
    frequency: "Cada 12 horas",
    time: "14:00",
    stock: 2
  },
  {
    name: "Omeprazol",
    dose: "20 mg",
    frequency: "Una vez al día",
    time: "08:00",
    stock: 15
  }
];

let history = JSON.parse(localStorage.getItem("history")) || [];

let editingIndex = -1;

// GUARDAR DATOS

function saveData() {
  localStorage.setItem("medicines", JSON.stringify(medicines));
  localStorage.setItem("history", JSON.stringify(history));
}

// PROTEGER TEXTO MOSTRADO

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// NAVEGACION

function navigate(page, button) {
  document.querySelectorAll(".page").forEach(p => {
    p.classList.remove("active");
  });

  document.getElementById(page).classList.add("active");

  document.querySelectorAll(".nav-item").forEach(b => {
    b.classList.remove("selected");
  });

  button.classList.add("selected");
}

// MEDICAMENTOS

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

      ${med.stock <= 3
        ? '<span class="low-stock">Stock bajo</span>'
        : ''
      }

      <div class="card-actions">
        <button onclick="editMedicine(${index})">Editar</button>
        <button onclick="deleteMedicine(${index})">Eliminar</button>
      </div>
    </article>
  `).join("");
}

// ABRIR FORMULARIO

function openForm() {
  editingIndex = -1;

  document.getElementById("medicineForm").reset();
  document.getElementById("formTitle").textContent = "Agregar medicamento";

  document.getElementById("medicineDialog").showModal();
}

function closeForm() {
  document.getElementById("medicineDialog").close();
}

// GUARDAR MEDICAMENTO

document.getElementById("medicineForm").addEventListener("submit", event => {
  event.preventDefault();

  const medicine = {
    name: document.getElementById("medName").value.trim(),
    dose: document.getElementById("medDose").value.trim(),
    frequency: document.getElementById("medFrequency").value,
    time: document.getElementById("medTime").value,
    stock: Number(document.getElementById("medStock").value)
  };

  if (!medicine.name || !medicine.dose || medicine.stock < 0) {
    alert("Revisa los datos del medicamento.");
    return;
  }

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

// EDITAR MEDICAMENTO

function editMedicine(index) {
  editingIndex = index;

  const med = medicines[index];

  document.getElementById("formTitle").textContent = "Editar medicamento";
  document.getElementById("medName").value = med.name;
  document.getElementById("medDose").value = med.dose;
  document.getElementById("medFrequency").value = med.frequency;
  document.getElementById("medTime").value = med.time;
  document.getElementById("medStock").value = med.stock;

  document.getElementById("medicineDialog").showModal();
}

// ELIMINAR MEDICAMENTO

function deleteMedicine(index) {
  if (confirm("¿Deseas eliminar este medicamento?")) {
    medicines.splice(index, 1);

    saveData();
    renderMedicines();
    updateDashboard();
  }
}

// REGISTRAR TOMA

function takeDose() {
  const med = medicines.find(m => m.name === "Paracetamol");

  if (!med) {
    alert("No tienes Paracetamol registrado.");
    return;
  }

  if (med.stock <= 0) {
    alert("No hay existencias disponibles.");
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

  alert("Toma registrada correctamente.");
}

// POSPONER

function postponeDose() {
  alert("Recordatorio pospuesto. Recuerda seguir el horario indicado por tu profesional de salud.");
}

// HISTORIAL

function renderHistory() {
  const list = document.getElementById("historyList");

  if (!history.length) {
    list.innerHTML = '<p class="empty">No hay tomas registradas todavía.</p>';
    return;
  }

  list.innerHTML = history.map(item => `
    <div style="padding:12px 0;border-bottom:1px solid var(--border)">
      <strong>${escapeHTML(item.name)} ${escapeHTML(item.dose)}</strong>

      <p style="color:var(--muted);font-size:13px;margin-top:6px">
        ${escapeHTML(item.date)} · ${escapeHTML(item.time)}
      </p>

      <p style="color:var(--secondary);font-size:12px;margin-top:5px">
        ${escapeHTML(item.status)}
      </p>
    </div>
  `).join("");
}

// ACTUALIZAR INICIO

function updateDashboard() {
  const takenToday = history.filter(item =>
    item.date === new Date().toLocaleDateString("es-MX")
  ).length;

  document.getElementById("takenCount").textContent = takenToday;
  document.getElementById("pendingCount").textContent =
    Math.max(0, medicines.length - takenToday);

  const activity = document.getElementById("recentActivity");

  activity.innerHTML = history.length
    ? `<p>Última toma: ${escapeHTML(history[0].name)} · ${escapeHTML(history[0].time)}</p>`
    : '<p class="empty">Todavía no hay registros.</p>';

  const next = medicines.find(m => m.name === "Paracetamol");

  document.getElementById("nextMedicine").textContent = next
    ? `${next.name} ${next.dose}`
    : "No hay próxima toma registrada";

  document.getElementById("nextDose").textContent = next
    ? `Horario: ${next.time} · ${next.frequency}`
    : "Agrega un medicamento para comenzar";

  document.getElementById("nextStock").textContent = next
    ? `${next.stock} pastillas`
    : "Sin existencias registradas";

  renderStockAlerts();
}

// ALERTAS DE STOCK

function renderStockAlerts() {
  const container = document.getElementById("stockAlerts");

  const lowStock = medicines.filter(m => m.stock <= 3);

  if (!lowStock.length) {
    container.innerHTML = `
      <div class="panel">
        <p class="empty">No hay alertas de inventario.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = lowStock.map(m => `
    <div class="alert panel">
      Stock bajo: ${escapeHTML(m.name)}. Quedan ${m.stock} pastillas.
    </div>
  `).join("");
}

// NOTIFICACIONES

function showNotifications() {
  const low = medicines.filter(m => m.stock <= 3);

  if (low.length) {
    alert(
      "Medicamentos con stock bajo:\n" +
      low.map(m => m.name).join("\n")
    );
  } else {
    alert("No tienes alertas de stock bajo.");
  }
}

// PERFIL

function saveProfile() {
  const name = document.getElementById("profileName").value.trim();
  const email = document.getElementById("profileEmail").value.trim();

  if (!name || !email) {
    alert("Completa los datos del perfil.");
    return;
  }

  document.getElementById("greeting").textContent = `Hola, ${name}`;
  document.getElementById("avatar").textContent = name[0].toUpperCase();

  localStorage.setItem("profileName", name);
  localStorage.setItem("profileEmail", email);

  alert("Perfil actualizado correctamente.");
}

// MODO OSCURO

const darkModeToggle = document.getElementById("darkModeToggle");

function applyTheme(isDark) {
  document.body.classList.toggle("dark-mode", isDark);

  darkModeToggle.checked = isDark;

  localStorage.setItem("mediControlDarkMode", String(isDark));
}

darkModeToggle.addEventListener("change", function() {
  applyTheme(this.checked);
});

// RECORDAR TEMA

function loadTheme() {
  const savedTheme = localStorage.getItem("mediControlDarkMode") === "true";

  applyTheme(savedTheme);
}

// INICIALIZACION

document.addEventListener("DOMContentLoaded", () => {

  // Fecha actual
  document.getElementById("today").textContent =
    new Date().toLocaleDateString("es-MX", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });

  // Perfil guardado
  const savedName = localStorage.getItem("profileName");
  const savedEmail = localStorage.getItem("profileEmail");

  if (savedName) {
    document.getElementById("profileName").value = savedName;
    document.getElementById("greeting").textContent = `Hola, ${savedName}`;
    document.getElementById("avatar").textContent = savedName[0].toUpperCase();
  }

  if (savedEmail) {
    document.getElementById("profileEmail").value = savedEmail;
  }

  loadTheme();
  renderMedicines();
  renderHistory();
  updateDashboard();

});
