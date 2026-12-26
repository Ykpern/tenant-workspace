"use strict";

function add(state, tenant, item) {
  if (!item.trim() || !tenant) throw new Error("Invalid item");
  return { ...state, [tenant]: [...(state[tenant] || []), item.trim()] };
}

function list(state, tenant) {
  return [...(state[tenant] || [])];
}

function remove(state, tenant, index) {
  return { ...state, [tenant]: list(state, tenant).filter((_, i) => i !== index) };
}

function initialize() {
  const $ = id => document.getElementById(id);
  const key = "tenant-demo";
  let state;
  try { state = JSON.parse(localStorage.getItem(key) || "{}"); }
  catch { state = {}; }
  if (!state || typeof state !== "object" || Array.isArray(state)) state = {};

  function render() {
    localStorage.setItem(key, JSON.stringify(state));
    $("items").replaceChildren();
    const tenant = $("tenant").value;
    list(state, tenant).forEach((item, index) => {
      const row = document.createElement("li");
      row.textContent = item + " ";
      const button = document.createElement("button");
      button.textContent = "Remove";
      button.className = "secondary";
      button.onclick = () => {
        state = remove(state, tenant, index);
        render();
      };
      row.append(button);
      $("items").append(row);
    });
    if (!$("items").children.length) $("items").textContent = "This workspace is empty.";
  }

  $("tenant").addEventListener("change", render);
  $("form").addEventListener("submit", event => {
    event.preventDefault();
    try {
      state = add(state, $("tenant").value, $("item").value);
      event.target.reset();
      render();
    } catch (error) { alert(error.message); }
  });
  render();
}

if (typeof module !== "undefined") module.exports = { add, list, remove };
if (typeof document !== "undefined") initialize();
