/*
  Kidern Café | js/order-builder.js - menu display and Interactive Order Builder (needs main.js first)
  Developer: Nasolo Babirye Rebecca | Reg. No: 2600503389 | TechSphere Systems
  AI-ASSISTED CODE: this file was written or edited with an AI tool (Claude, by Anthropic). Source disclosed as required by the exam rules.
*/
"use strict";

const MAX_QUANTITY = 20;
const order = {}; // item id -> quantity, for example { m1: 2, d1: 1 }

const menuList = document.getElementById("menu-list");
const filters = document.getElementById("filters");
const itemList = document.getElementById("order-items");
const emptyText = document.getElementById("order-empty");
const totalText = document.getElementById("order-total");
const countText = document.getElementById("order-count");
const orderForm = document.getElementById("order-form");
const errorText = document.getElementById("order-error");
const output = document.getElementById("order-output");
const messageBox = document.getElementById("order-message");
const whatsappLink = document.getElementById("whatsapp-order");
const channelNote = document.getElementById("channel-note");

function findItem(id) {
  return MENU.find((item) => item.id === id);
}

// Total = sum of (price x quantity) for every ordered item
function getTotal() {
  return Object.keys(order).reduce((sum, id) => sum + findItem(id).price * order[id], 0);
}

/* ----- Menu ----- */
function showMenu(category) {
  menuList.textContent = "";
  MENU.filter((item) => category === "All" || item.category === category).forEach((item) => {
    const card = createMealCard(item);
    const button = makeElement("button", "btn btn-green", "Add to order");
    button.type = "button";
    button.setAttribute("aria-label", "Add " + item.name + " to order");
    button.addEventListener("click", () => changeQuantity(item.id, 1));
    card.querySelector(".card-body").append(button);
    menuList.append(card);
  });
}

function showFilters() {
  const categories = ["All", ...new Set(MENU.map((item) => item.category))];
  categories.forEach((category) => {
    const button = makeElement("button", "chip", category);
    button.type = "button";
    button.setAttribute("aria-pressed", String(category === "All"));
    button.addEventListener("click", () => {
      filters.querySelectorAll("button").forEach((other) => other.setAttribute("aria-pressed", "false"));
      button.setAttribute("aria-pressed", "true");
      showMenu(category);
    });
    filters.append(button);
  });
}

/* ----- Order ----- */
function changeQuantity(id, amount) {
  const next = (order[id] || 0) + amount;
  if (next <= 0) {
    delete order[id];
  } else if (next <= MAX_QUANTITY) {
    order[id] = next;
  }
  showOrder();
}

function removeItem(id) {
  delete order[id];
  showOrder();
}

// A small button used inside the order slip
function makeControl(text, label, key, action) {
  const button = makeElement("button", "control", text);
  button.type = "button";
  button.setAttribute("aria-label", label);
  button.dataset.key = key;
  button.addEventListener("click", action);
  return button;
}

// Redraws the whole slip from the "order" object
function showOrder() {
  // Remember which slip button had keyboard focus, because it is about to be rebuilt
  const focusedKey = document.activeElement.dataset.key;
  itemList.textContent = "";
  const ids = Object.keys(order);

  ids.forEach((id) => {
    const item = findItem(id);
    const row = makeElement("li");
    const controls = makeElement("div", "controls");
    controls.append(
      makeControl("−", "Decrease " + item.name, "minus-" + id, () => changeQuantity(id, -1)),
      makeElement("span", "quantity", String(order[id])),
      makeControl("+", "Increase " + item.name, "plus-" + id, () => changeQuantity(id, 1)),
      makeControl("Remove", "Remove " + item.name, "remove-" + id, () => removeItem(id))
    );
    row.append(
      makeElement("strong", "", item.name),
      makeElement("span", "line-total", formatPrice(item.price * order[id])),
      controls
    );
    itemList.append(row);
  });

  if (focusedKey) {
    const again = itemList.querySelector("[data-key='" + focusedKey + "']");
    if (again) { again.focus(); }
    else { document.getElementById("order-title").focus(); }
  }

  emptyText.hidden = ids.length > 0;
  totalText.textContent = formatPrice(getTotal());
  countText.textContent = String(ids.reduce((sum, id) => sum + order[id], 0));
  errorText.textContent = "";
  output.hidden = true; // an old message would now be out of date
}

/* ----- Message ----- */
function buildMessage(name, note) {
  const lines = ["Hello Kidern Café, I would like to request this order:", ""];
  Object.keys(order).forEach((id) => {
    const item = findItem(id);
    lines.push(order[id] + " x " + item.name + " - " + formatPrice(item.price * order[id]));
  });
  lines.push("", "Estimated subtotal: " + formatPrice(getTotal()), "Name: " + name);
  if (note) { lines.push("Note: " + note); }
  if (IS_DEMO_MENU) { lines.push("", "TEST ONLY: demonstration menu and prices."); }
  lines.push("", "Please confirm availability and the final price.");
  return lines.join("\n");
}

function prepareOrder(event) {
  event.preventDefault();
  const name = orderForm.elements.namedItem("name").value.trim();
  const note = orderForm.elements.namedItem("note").value.trim();

  if (Object.keys(order).length === 0) {
    errorText.textContent = "Your order is empty. Add at least one item first.";
    output.hidden = true;
    return;
  } else if (name === "") {
    errorText.textContent = "Please enter your name.";
    document.getElementById("order-name").focus();
    return;
  }

  errorText.textContent = "";
  messageBox.value = buildMessage(name, note);
  output.hidden = false;

  // WhatsApp is offered only for an approved number AND a verified menu
  if (BUSINESS.whatsapp && !IS_DEMO_MENU) {
    whatsappLink.href = "https://wa.me/" + BUSINESS.whatsapp + "?text=" + encodeURIComponent(messageBox.value);
    whatsappLink.hidden = false;
    channelNote.textContent = "WhatsApp will open. You must press Send there, then wait for the café to confirm.";
  } else {
    whatsappLink.hidden = true;
    channelNote.textContent = "Direct ordering is awaiting the client's approved channel and verified menu.";
  }
}

async function copyMessage() {
  try {
    await navigator.clipboard.writeText(messageBox.value);
    channelNote.textContent = "Copied. Nothing has been sent to the café.";
  } catch (error) {
    messageBox.select();
    channelNote.textContent = "Copying was blocked. The text is selected: copy it manually.";
  }
}

showFilters();
showMenu("All");
showOrder();
orderForm.addEventListener("submit", prepareOrder);
// If the details change, the prepared message must be made again
orderForm.addEventListener("input", () => { output.hidden = true; });
document.getElementById("copy-order").addEventListener("click", copyMessage);
document.getElementById("order-title").tabIndex = -1;

// Arriving from the Meal Finder: scroll to the chosen item once it exists
if (location.hash) {
  const target = document.getElementById(location.hash.slice(1));
  if (target) { target.scrollIntoView(); }
}
