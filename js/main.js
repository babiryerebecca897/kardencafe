/*
  Kidern Café | js/main.js - shared data and features used on every page
  Developer: Nasolo Babirye Rebecca | Reg. No: 2026-b221-31431| TechSphere Systems

*/
"use strict";

/* ===== 1. CLIENT INFORMATION - edit ONLY with details the client has verified ===== */
const BUSINESS = {
  phone: "0779860256",      // e.g. the number exactly as the client writes it
  email: "ivienroes0@gmail.com",      // approved public email address
  whatsapp: "256779860256",   // approved number, digits only, with country code 256, no "+"
  timeZone: "Africa/Kampala",
  // Opening hours. Keys: 0 = Sunday ... 6 = Saturday.
  // null            = not yet confirmed
  // { closed: true } = closed all day
  // { open: "HH:MM", close: "HH:MM" } = 24-hour clock; close may be after midnight
  hours: {
    0: { open: "07:00", close: "23:00" }, 1: { open: "07:00", close: "23:00" }, 2: { open: "07:00", close: "23:00" },
    3: { open: "07:00", close: "23:00" }, 4: { open: "07:00", close: "23:00" }, 5: { open: "07:00", close: "23:00" },
    6: { open: "07:00", close: "23:00" }
  }
};

/* ===== 2. MENU DATA - client's menu ===== */
const IS_DEMO_MENU = false; // the real menu has been entered
// An array of objects: one object per menu item. Prices are whole shillings.
const MENU = [
  { id: "m1", name: "Chicken and Chips", category: "Meals",  taste: "Savoury", price: 35000, featured: true,  image: "images/chicken-and-chips.jpg", description: "Crispy fried chicken served with golden chips and dipping sauces." },
  { id: "m2", name: "Beef and Chips",    category: "Meals",  taste: "Savoury", price: 30000, featured: false, image: "images/beef-and-chips.jpg",    description: "Grilled beef skewers served with chips and fresh salad." },
  { id: "m3", name: "Pizza",             category: "Meals",  taste: "Savoury", price: 25000, featured: true,  image: "images/pizza.jpg",             description: "Freshly baked pizza with melted cheese, tomato and mixed toppings." },
  { id: "m4", name: "Burger",            category: "Meals",  taste: "Savoury", price: 30000, featured: true,  image: "images/burger.jpg",            description: "Stacked beef burger with cheese, bacon, lettuce, tomato and sauce." },
  { id: "m5", name: "Rolex (Special)",   category: "Meals",  taste: "Savoury", price: 25000, featured: false, image: "images/rolex.jpg",             description: "A freshly rolled chapati wrap with a hearty filling." },
  { id: "s1", name: "Samosa",            category: "Snacks", taste: "Savoury", price: 5000,  featured: false, image: "images/samosa.jpg",            description: "Crispy golden samosas, fried fresh." },
  { id: "m6", name: "Rolex (Regular)",   category: "Meals",  taste: "Savoury", price: 10000, featured: false, image: "images/rolex.jpg",             description: "A freshly rolled chapati wrap, the everyday favourite." }
];

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/* ===== 3. HELPER FUNCTIONS ===== */

// Turns 12000 into "UGX 12,000"
function formatPrice(amount) {
  return "UGX " + amount.toLocaleString("en-UG");
}

// Creates an element with an optional class and text.
// textContent is used (not innerHTML) so text can never run as code.
function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) { element.className = className; }
  if (text) { element.textContent = text; }
  return element;
}

// Builds one meal card from a menu object
function createMealCard(item) {
  const card = makeElement("article", "card");
  card.id = "item-" + item.id;

  const image = makeElement("img");
  image.src = item.image;
  image.alt = IS_DEMO_MENU ? "Placeholder illustration for " + item.name + "; photograph awaiting client approval" : "Photo of " + item.name;
  image.width = 400;
  image.height = 280;
  image.loading = "lazy";

  const body = makeElement("div", "card-body");
  body.append(
    makeElement("p", "tag", item.category + " · " + item.taste),
    makeElement("h3", "", item.name),
    makeElement("p", "", item.description),
    makeElement("p", "price", formatPrice(item.price) + (IS_DEMO_MENU ? " (test price)" : ""))
  );

  card.append(image, body);
  return card;
}

/* ===== 4. LIVE BUSINESS STATUS ===== */

// "08:30" becomes 510 (minutes after midnight)
function toMinutes(time) {
  const parts = time.split(":");
  return Number(parts[0]) * 60 + Number(parts[1]);
}

// Reads the weekday and time in Kampala, whatever the visitor's own time zone is
function getBusinessTime(date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: BUSINESS.timeZone, weekday: "long",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23"
  }).formatToParts(date);

  const get = (type) => parts.find((part) => part.type === type).value;
  return {
    day: DAY_NAMES.indexOf(get("weekday")),
    minutes: toMinutes(get("hour") + ":" + get("minute")),
    clock: get("hour") + ":" + get("minute")
  };
}

// Returns "open", "closed" or "unknown"
function getStatus(hours, day, minutes) {
  const today = hours[day];
  const yesterday = hours[(day + 6) % 7];

  // First check whether yesterday's session runs past midnight
  if (yesterday && !yesterday.closed) {
    const start = toMinutes(yesterday.open);
    const end = toMinutes(yesterday.close);
    if (end < start && minutes < end) { return "open"; }
  }

  if (!today) { return "unknown"; }
  if (today.closed) { return "closed"; }

  const open = toMinutes(today.open);
  const close = toMinutes(today.close);
  if (close < open) {
    return minutes >= open ? "open" : "closed";
  }
  return minutes >= open && minutes < close ? "open" : "closed";
}

function showStatus() {
  const target = document.querySelector("[data-status]");
  const now = getBusinessTime(new Date());
  const status = getStatus(BUSINESS.hours, now.day, now.minutes);
  const when = DAY_NAMES[now.day] + " " + now.clock + " East Africa Time (Masaka)";

  if (status === "open") {
    target.textContent = "● Open now · " + when;
  } else if (status === "closed") {
    target.textContent = "○ Closed now · " + when;
  } else {
    target.textContent = "Opening hours awaiting client confirmation · " + when;
  }
  target.dataset.state = status; // used by CSS for colour
}

function showHoursTable() {
  const body = document.getElementById("hours-body");
  if (!body) { return; } // only the contact page has this table
  body.textContent = "";
  [1, 2, 3, 4, 5, 6, 0].forEach((day) => { // Monday first
    const entry = BUSINESS.hours[day];
    let text = "Awaiting confirmation";
    if (entry && entry.closed) { text = "Closed"; }
    else if (entry) { text = entry.open + " – " + entry.close; }

    const row = makeElement("tr");
    const heading = makeElement("th", "", DAY_NAMES[day]);
    heading.scope = "row";
    row.append(heading, makeElement("td", "", text));
    body.append(row);
  });
}

/* ===== 5. CONTACT DETAILS ===== */
function showBusinessDetails() {
  const prefixes = { phone: "tel:", email: "mailto:", whatsapp: "https://wa.me/" };
  document.querySelectorAll("[data-biz]").forEach((element) => {
    const key = element.dataset.biz;
    const value = BUSINESS[key];
    if (value) { // only replace the "awaiting" text when a real value exists
      const link = makeElement("a", "", key === "whatsapp" ? "Chat on WhatsApp (+" + value + ")" : value);
      link.href = prefixes[key] + (key === "phone" ? value.replace(/\s/g, "") : value);
      element.textContent = "";
      element.append(link);
    }
  });
}

/* ===== 6. MOBILE NAVIGATION ===== */
function setUpNavigation() {
  const button = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");

  function setOpen(isOpen) {
    nav.classList.toggle("is-open", isOpen);
    button.setAttribute("aria-expanded", String(isOpen));
  }

  button.addEventListener("click", () => {
    setOpen(button.getAttribute("aria-expanded") === "false");
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      setOpen(false);
      button.focus();
    }
  });
}

/* ===== 7. CONTACT FORM (Netlify Forms) ===== */

// Returns an error message for one field, or "" when it is valid
function getFieldError(field) {
  const value = field.value.trim();
  if (field.required && value === "") {
    return "Please fill in this field.";
  } else if (field.name === "email" && value !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return "Enter a valid email address, for example name@example.com.";
  } else if (field.name === "phone" && value !== "" && !/^\+?[0-9\s-]{9,20}$/.test(value)) {
    return "Use at least 9 digits. Spaces, hyphens and a leading + are allowed.";
  } else if (field.name === "message" && value.length < 10) {
    return "Please write at least 10 characters.";
  }
  return "";
}

// Shows or clears the message under a field. Returns true when valid.
function validateField(field) {
  const message = getFieldError(field);
  document.getElementById(field.id + "-error").textContent = message;
  field.setAttribute("aria-invalid", String(message !== ""));
  field.setAttribute("aria-describedby", field.id + "-error");
  return message === "";
}

function setUpContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) { return; }

  const fields = ["name", "email", "phone", "subject", "message"].map((id) => document.getElementById(id));
  const status = document.getElementById("form-status");
  const submit = form.querySelector("button[type='submit']");
  form.noValidate = true; // our messages replace the browser's pop-ups

  fields.forEach((field) => {
    field.addEventListener("input", () => {
      if (field.getAttribute("aria-invalid") === "true") { validateField(field); }
    });
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault(); // stay on the page
    const invalid = fields.filter((field) => !validateField(field));
    if (invalid.length > 0) {
      status.textContent = "Please correct the highlighted fields.";
      status.dataset.state = "error";
      invalid[0].focus();
      return;
    }

    submit.disabled = true; // prevents double sending
    status.textContent = "Sending…";
    status.dataset.state = "";

    try {
      // Formspree receives the form data and emails it to the café; it replies with JSON
      const response = await fetch(form.action, {
        method: "POST",
        headers: { "Accept": "application/json" },
        body: new FormData(form)
      });
      if (!response.ok) { throw new Error("Server replied " + response.status); }

      form.reset();
      fields.forEach((field) => field.removeAttribute("aria-invalid"));
      status.textContent = "Thank you. Your message has been submitted. This is not an order confirmation.";
      status.dataset.state = "success";
    } catch (error) {
      // The typed text is kept so the customer can try again
      status.textContent = "Sorry, your message was not sent. Please check your connection and try again, or contact the café directly.";
      status.dataset.state = "error";
    } finally {
      submit.disabled = false;
    }
  });
}

/* ===== 8. START (runs on every page; "defer" means the HTML is already loaded) ===== */
document.documentElement.classList.add("js");
setUpNavigation();
showStatus();
setInterval(showStatus, 60000); // refresh every minute
showHoursTable();
showBusinessDetails();
setUpContactForm();
document.querySelector("[data-year]").textContent = new Date().getFullYear();
if (!IS_DEMO_MENU) {
  document.querySelectorAll("[data-demo]").forEach((note) => { note.hidden = true; });
}
