/*
  Kidern Café | js/meal-finder.js - featured meals and Smart Meal Finder (needs main.js first)
  Developer: Nasolo Babirye Rebecca | Reg. No: 2600503389 | TechSphere Systems
  AI-ASSISTED CODE: this file was written or edited with an AI tool (Claude, by Anthropic). Source disclosed as required by the exam rules.
*/
"use strict";

const finderForm = document.getElementById("finder-form");
const categorySelect = document.getElementById("finder-category");
const tasteSelect = document.getElementById("finder-taste");
const budgetSelect = document.getElementById("finder-budget");
const finderMessage = document.getElementById("finder-message");
const finderResults = document.getElementById("finder-results");

// A card plus a link to the same item on the menu page
function createLinkedCard(item) {
  const card = createMealCard(item);
  card.removeAttribute("id"); // the same meal can appear twice on this page
  const link = makeElement("a", "btn btn-green", "View on menu");
  link.href = "menu.html#item-" + item.id;
  link.setAttribute("aria-label", "View " + item.name + " on the menu");
  card.querySelector(".card-body").append(link);
  return card;
}

// Adds drop-down options taken from the menu itself, without duplicates
function fillSelect(select, key) {
  const values = [...new Set(MENU.map((item) => item[key]))];
  values.forEach((value) => {
    const option = makeElement("option", "", value);
    option.value = value;
    select.append(option);
  });
}

// Returns the items that satisfy all three choices, cheapest first
function findMeals(category, taste, budget) {
  const matches = MENU.filter((item) => {
    if (category !== "any" && item.category !== category) {
      return false;
    } else if (taste !== "any" && item.taste !== taste) {
      return false;
    } else if (budget !== "any" && item.price > Number(budget)) {
      return false;
    }
    return true;
  });
  return matches.sort((a, b) => a.price - b.price);
}

function showRecommendations(event) {
  event.preventDefault(); // do not reload the page
  const matches = findMeals(categorySelect.value, tasteSelect.value, budgetSelect.value);
  finderResults.textContent = ""; // clear old results

  if (matches.length === 0) {
    finderMessage.textContent = "No meal matches those choices. Try a higher budget or choose “No preference”.";
  } else {
    const word = matches.length === 1 ? "suggestion" : "suggestions";
    finderMessage.textContent = matches.length + " " + word + " for you.";
    matches.slice(0, 3).forEach((item) => finderResults.append(createLinkedCard(item)));
    if (matches.length > 3) { finderMessage.textContent += " Showing the 3 lowest priced."; }
  }
}

fillSelect(categorySelect, "category");
fillSelect(tasteSelect, "taste");
MENU.filter((item) => item.featured).forEach((item) => {
  document.getElementById("featured-list").append(createLinkedCard(item));
});
finderForm.addEventListener("submit", showRecommendations);
// Old results are cleared as soon as a choice changes
finderForm.addEventListener("change", () => {
  finderResults.textContent = "";
  finderMessage.textContent = "";
});
