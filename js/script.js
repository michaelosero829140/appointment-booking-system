// ===== STORAGE KEY =====
const STORAGE_KEY = "appointments_data";

// ===== UTILITY: GET DATA FROM LOCAL STORAGE =====
function getAppointments() {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : [];
}

// ===== UTILITY: SAVE DATA =====
function saveAppointments(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// ===== CLASS DEFINITION =====
class Appointment {
  constructor(name, email, service, date, time) {
    this.id = Date.now();
    this.name = name.trim();
    this.email = email.trim();
    this.service = service;
    this.date = date;
    this.time = time;
  }
}

// ===== FORM PAGE LOGIC (bookings.html) =====
document.addEventListener("DOMContentLoaded", function () {

  const form = document.getElementById("appointment-form");

  if (form) {

    const errorContainer = document.createElement("div");
    errorContainer.style.color = "red";
    errorContainer.style.marginBottom = "15px";
    form.prepend(errorContainer);

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      errorContainer.textContent = "";

      const name = document.getElementById("name").value;
      const email = document.getElementById("email").value;
      const service = document.getElementById("service").value;
      const date = document.getElementById("date").value;
      const time = document.getElementById("time").value;

      // ===== VALIDATION =====
      if (!name || name.length < 3) {
        errorContainer.textContent = "Name must be at least 3 characters.";
        return;
      }

      if (!email.includes("@") || !email.includes(".")) {
        errorContainer.textContent = "Please enter a valid email address.";
        return;
      }

      if (!service) {
        errorContainer.textContent = "Please select a service.";
        return;
      }

      const selectedDate = new Date(date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (selectedDate < today) {
        errorContainer.textContent = "Appointment date cannot be in the past.";
        return;
      }

      if (!time) {
        errorContainer.textContent = "Please select a time.";
        return;
      }

      // ===== CREATE & STORE =====
      const newAppointment = new Appointment(name, email, service, date, time);
      const existing = getAppointments();
      existing.push(newAppointment);
      saveAppointments(existing);

      form.reset();
      alert("Appointment successfully booked!");

      displayAppointments(); // refresh list immediately
    });

    displayAppointments();
  }

  // ===== DISPLAY ON ALL PAGES =====
  displayAppointments();
});


// ===== RENDER FUNCTION (USED BY ALL PAGES) =====
function displayAppointments() {

  const list = document.getElementById("appointment-list");
  const preview = document.getElementById("appointment-preview");

  const appointments = getAppointments();

  // ===== BOOKINGS PAGE LIST =====
  if (list) {
    list.innerHTML = "";

    if (appointments.length === 0) {
      list.innerHTML = "<p>No appointments scheduled yet.</p>";
      return;
    }

    appointments.forEach(app => {
      const li = document.createElement("li");
      li.innerHTML = `
        <strong>${app.name}</strong><br>
        ${app.service} <br>
        ${app.date} at ${app.time}
      `;

      li.addEventListener("click", function () {
        if (confirm("Do you want to delete this appointment?")) {
          deleteAppointment(app.id);
        }
      });

      list.appendChild(li);
    });
  }

  // ===== HOME PAGE PREVIEW =====
  if (preview) {
    preview.innerHTML = "";

    if (appointments.length === 0) {
      preview.innerHTML = "<p>No upcoming appointments.</p>";
      return;
    }

    const upcoming = appointments.slice(-3); // show last 3 bookings

    upcoming.forEach(app => {
      const div = document.createElement("div");
      div.innerHTML = `
        <strong>${app.name}</strong> - ${app.service} <br>
        ${app.date}
      `;
      preview.appendChild(div);
    });
  }
}


// ===== DELETE FUNCTION =====
function deleteAppointment(id) {
  let appointments = getAppointments();
  appointments = appointments.filter(app => app.id !== id);
  saveAppointments(appointments);
  displayAppointments();
}
