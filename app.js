const STORAGE_KEY = "relai_slots";
let viewMode = "month"; // "week" ou "month"
let currentDate = new Date();
let currentMonth = currentDate.getMonth();
let currentYear = currentDate.getFullYear();
let currentViewDate = new Date();
let slots = load();
let lastDeleted = null;
let editingIndex = null;
/*
=========================
   STORAGE
========================= */
function detectMobile() {
  return window.innerWidth <= 768;
}function initViewMode() {
  if (detectMobile()) {
    viewMode = "week";
  } else {
    viewMode = "month";
  }
}
function load() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : [];
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(slots));
}
function toggleView() {
  viewMode = viewMode === "month" ? "week" : "month";
  render();
}
/* =========================
   AJOUT CRENEAU (formulaire)
========================= */


/* =========================
   QUICK ADD (clic calendrier)
========================= */

let selectedDate = null;

function quickAdd(date) {

  editingIndex = null;

  selectedDate = date;

  document.getElementById("modal").classList.remove("hidden");

  document.getElementById("modal-time").value = "";
  document.getElementById("modal-task").value = "";
  document.getElementById("modal-level").value = "medium";
}function editSlot(index) {

  editingIndex = index;

  const slot = slots[index];

  selectedDate = slot.date;

  document.getElementById("modal").classList.remove("hidden");

  document.getElementById("modal-time").value =
    slot.time;

  document.getElementById("modal-task").value =
    slot.task;

  document.getElementById("modal-level").value =
    slot.level;
}
function saveQuickAdd() {

  const time =
    document.getElementById("modal-time").value;

  const task =
    document.getElementById("modal-task").value;

  const level =
    document.getElementById("modal-level").value;

  if (!time || !task) {
    alert("Remplis les champs");
    return;
  }

  // MODE EDITION
  if (editingIndex !== null) {

    slots[editingIndex].time = time;
    slots[editingIndex].task = task;
    slots[editingIndex].level = level;

  }

  // MODE CREATION
  else {

    slots.push({
      date: selectedDate,
      time,
      task,
      level,
      status: "libre",
      proposedBy: null
    });

  }

  save();

  closeModal();

  render();
}
function closeModal() {
  document.getElementById("modal").classList.add("hidden");
}
/* =========================
   PROPOSITION
========================= */

function propose(index) {
  const name = prompt("Ton prénom ?");
  if (!name) return;

  slots[index].status = "proposé";
  slots[index].proposedBy = name;

  save();
  render();
}

/* =========================
   CONFIRMATION
========================= */

function confirmSlot(index) {
  if (slots[index].status !== "proposé") {
    alert("Rien à confirmer");
    return;
  }

  slots[index].status = "confirmé";

  save();
  render();
}

/* =========================
   RESET
========================= */

function resetSlot(index) {
  slots[index].status = "libre";
  slots[index].proposedBy = null;

  save();
  render();
}

/* =========================
   SUPPRESSION + UNDO
========================= */

function deleteSlot(index) {

  if (index < 0 || index >= slots.length) return;

  const confirmed = confirm("Supprimer ce créneau ?");
  if (!confirmed) return;

  lastDeleted = slots[index];

  slots.splice(index, 1);

  save();
  render();
}

function undoDelete() {

  if (!lastDeleted) {
    alert("Rien à restaurer");
    return;
  }

  slots.push(lastDeleted);

  lastDeleted = null;

  save();
  render();
}

/* =========================
   NAVIGATION MOIS
========================= */

function nextPeriod() {

  if (viewMode === "month") {

    currentViewDate.setMonth(
      currentViewDate.getMonth() + 1
    );

  } else {

    currentViewDate.setDate(
      currentViewDate.getDate() + 7
    );
  }

  render();
}

function previousPeriod() {

  if (viewMode === "month") {

    currentViewDate.setMonth(
      currentViewDate.getMonth() - 1
    );

  } else {

    currentViewDate.setDate(
      currentViewDate.getDate() - 7
    );
  }

  render();
}

/* =========================
   RENDER
========================= */

function render() {

  const calendar = document.getElementById("calendar");
  const title = document.getElementById("month-title");

  calendar.innerHTML = "";

  const monthNames = [
    "Janvier","Février","Mars","Avril","Mai","Juin",
    "Juillet","Août","Septembre","Octobre","Novembre","Décembre"
  ];

 const currentMonth =
  currentViewDate.getMonth();

const currentYear =
  currentViewDate.getFullYear();

title.textContent =
  `${monthNames[currentMonth]} ${currentYear}`;

  
  /* =========================
     MODE MOIS
  ========================= */

  if (viewMode === "month") {

    const firstDay =
      new Date(currentYear, currentMonth, 1);

    let startWeekDay = firstDay.getDay();

    // JS : dimanche = 0
    if (startWeekDay === 0) {
      startWeekDay = 7;
    }

    const daysInMonth =
      new Date(currentYear, currentMonth + 1, 0)
      .getDate();

    /* cases vides avant le 1 */
    for (let i = 1; i < startWeekDay; i++) {

      const empty = document.createElement("div");

      empty.className = "cell empty";

      calendar.appendChild(empty);
    }

    /* jours du mois */
    for (let d = 1; d <= daysInMonth; d++) {

      createDayCell(d);
    }
  }

  /* =========================
     MODE SEMAINE
  ========================= */

  else {

  const today = new Date(currentViewDate);

  // lundi de la semaine courante
  const currentDay =
    today.getDay() === 0 ? 7 : today.getDay();

  const monday = new Date(today);

  monday.setDate(
    today.getDate() - currentDay + 1
  );

  for (let i = 0; i < 7; i++) {

    const current = new Date(monday);

    current.setDate(monday.getDate() + i);

    createDayCell(
      current.getDate(),
      current.getMonth(),
      current.getFullYear()
    );
  }
}
}

/* ========================= */

initViewMode();
render();function createDayCell(
  d,
  customMonth = currentMonth,
  customYear = currentYear
) {

  const calendar =
    document.getElementById("calendar");

  const dateStr =
    `${customYear}-${String(customMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

  const cellSlots =
    slots.filter(s => s.date === dateStr);

  const cell = document.createElement("div");

  cell.className = "cell";

  cell.onclick = function(e) {

    if (
      e.target.tagName === "BUTTON" ||
      e.target.closest(".slot")
    ) {
      return;
    }

    quickAdd(dateStr);
  };

  let html = `<div class="date">${d}</div>`;

  cellSlots.forEach(s => {

    const index = slots.findIndex(
      slot =>
        slot.date === s.date &&
        slot.time === s.time &&
        slot.task === s.task
    );

    let statusText = "Libre";

    if (s.status === "proposé") {
      statusText =
        `Proposé par ${s.proposedBy}`;
    }

    if (s.status === "confirmé") {
      statusText =
        `Confirmé (${s.proposedBy})`;
    }

    html += `
      <div
        class="slot ${s.level} ${s.status}"
        onclick="editSlot(${index})"
      >

        <strong>${s.time}</strong><br>

        ${s.task}<br>

        <div class="status">
          ${statusText}
        </div>

        ${s.status === "libre" ? `
          <button onclick="propose(${index})">
            Aider
          </button>
        ` : ""}

        ${s.status === "proposé" ? `
          <button onclick="confirmSlot(${index})">
            Confirmer
          </button>
        ` : ""}

        ${s.status !== "libre" ? `
          <button onclick="resetSlot(${index})">
            Reset
          </button>
        ` : ""}

        <button onclick="deleteSlot(${index})">
          Supprimer
        </button>

      </div>
    `;
  });

  cell.innerHTML = html;

  calendar.appendChild(cell);
}