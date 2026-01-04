// Constants
const SEAT_PRICE = 12;
const ROWS = 8;
const SEATS_PER_ROW = 8;
const ROW_LABELS = ["A", "B", "C", "D", "E", "F", "G", "H"];

// State
let selectedSeats = [];
let myBookings = []; // User's own bookings
let occupiedSeats = []; // Other users' bookings

// DOM Elements
const seatsContainer = document.getElementById("seatsContainer");
const selectedSeatsText = document.getElementById("selectedSeatsText");
const totalPriceEl = document.getElementById("totalPrice");
const bookBtn = document.getElementById("bookBtn");
const availableSeatsEl = document.getElementById("availableSeats");
const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");
const successMessage = document.getElementById("successMessage");

// Initialize theme from localStorage
function initTheme() {
  const savedTheme = localStorage.getItem("theme") || "light";
  document.documentElement.setAttribute("data-theme", savedTheme);
  updateThemeIcon(savedTheme);
}

// Toggle theme
function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute("data-theme");
  const newTheme = currentTheme === "light" ? "dark" : "light";

  document.documentElement.setAttribute("data-theme", newTheme);
  localStorage.setItem("theme", newTheme);
  updateThemeIcon(newTheme);
}

// Update theme icon
function updateThemeIcon(theme) {
  themeIcon.textContent = theme === "light" ? "🌙" : "☀️";
}

// Load my bookings from localStorage
function loadMyBookings() {
  const saved = localStorage.getItem("myBookings");
  if (saved) {
    myBookings = JSON.parse(saved);
    // Start with my bookings as selected
    selectedSeats = [...myBookings];
  }
}

// Save my bookings to localStorage
function saveMyBookings() {
  localStorage.setItem("myBookings", JSON.stringify(myBookings));
}

// Initialize occupied seats (random for demo - simulates other users)
function initOccupiedSeats() {
  const saved = localStorage.getItem("occupiedSeats");
  if (saved) {
    occupiedSeats = JSON.parse(saved);
  } else {
    // Generate random occupied seats
    const numOccupied = Math.floor(Math.random() * 12) + 8;
    for (let i = 0; i < numOccupied; i++) {
      const row = Math.floor(Math.random() * ROWS);
      const seat = Math.floor(Math.random() * SEATS_PER_ROW);
      const seatId = `${ROW_LABELS[row]}${seat + 1}`;
      if (!occupiedSeats.includes(seatId)) {
        occupiedSeats.push(seatId);
      }
    }
    localStorage.setItem("occupiedSeats", JSON.stringify(occupiedSeats));
  }
}

// Generate seats
function generateSeats() {
  seatsContainer.innerHTML = "";

  for (let row = 0; row < ROWS; row++) {
    const seatRow = document.createElement("div");
    seatRow.className = "seat-row";

    // Row label
    const label = document.createElement("span");
    label.className = "row-label";
    label.textContent = ROW_LABELS[row];
    seatRow.appendChild(label);

    // Seats
    for (let seat = 0; seat < SEATS_PER_ROW; seat++) {
      const seatEl = document.createElement("div");
      seatEl.className = "seat";
      const seatId = `${ROW_LABELS[row]}${seat + 1}`;
      seatEl.dataset.seatId = seatId;

      // Check seat status
      if (myBookings.includes(seatId)) {
        seatEl.classList.add("my-booking");
        if (selectedSeats.includes(seatId)) {
          seatEl.classList.add("selected");
        }
      } else if (occupiedSeats.includes(seatId)) {
        seatEl.classList.add("occupied");
      } else if (selectedSeats.includes(seatId)) {
        seatEl.classList.add("selected");
      }

      seatEl.addEventListener("click", handleSeatClick);
      seatRow.appendChild(seatEl);
    }

    seatsContainer.appendChild(seatRow);
  }

  updateAvailableSeats();
}

// Handle seat click
function handleSeatClick(e) {
  const seat = e.target;
  const seatId = seat.dataset.seatId;

  // Can't select seats occupied by others
  if (seat.classList.contains("occupied") && !myBookings.includes(seatId)) {
    return;
  }

  // Toggle selection
  if (selectedSeats.includes(seatId)) {
    // Deselect
    selectedSeats = selectedSeats.filter((id) => id !== seatId);
    seat.classList.remove("selected");
  } else {
    // Select
    selectedSeats.push(seatId);
    seat.classList.add("selected");
  }

  updateBookingSummary();
}

// Update booking summary
function updateBookingSummary() {
  const count = selectedSeats.length;
  const total = count * SEAT_PRICE;

  if (count === 0) {
    selectedSeatsText.textContent = "None";
    bookBtn.disabled = true;
  } else {
    selectedSeatsText.textContent = selectedSeats.sort().join(", ");
    bookBtn.disabled = false;
  }

  totalPriceEl.textContent = total;
}

// Update available seats count
function updateAvailableSeats() {
  const total = ROWS * SEATS_PER_ROW;
  const occupied = occupiedSeats.length + myBookings.length;
  const available = total - occupied;
  availableSeatsEl.textContent = available;
}

// Book seats
function bookSeats() {
  if (selectedSeats.length === 0) return;

  // Update my bookings to match current selection
  myBookings = [...selectedSeats];
  saveMyBookings();

  // Show success message
  successMessage.style.display = "block";

  // Regenerate seats to show updated state
  generateSeats();
  updateBookingSummary();

  // Hide success message after 3 seconds
  setTimeout(() => {
    successMessage.style.display = "none";
  }, 3000);
}

// Event listeners
themeToggle.addEventListener("click", toggleTheme);
bookBtn.addEventListener("click", bookSeats);

// Initialize app
initTheme();
loadMyBookings(); // Load user's bookings first
initOccupiedSeats(); // Then load other occupied seats
generateSeats();
updateBookingSummary();
