const display = document.getElementById("display");
const history = document.getElementById("history");
const keys = document.getElementById("keys");

let expression = "";
let justEvaluated = false;

function updateDisplay(value) {
  display.value = value || "0";
}

function updateHistory(value) {
  history.textContent = value || "0";
}

function resetAll() {
  expression = "";
  justEvaluated = false;
  updateDisplay("0");
  updateHistory("0");
}

function appendValue(value) {
  if (justEvaluated && /[0-9.]/.test(value)) {
    expression = "";
  }

  justEvaluated = false;

  if (/[+\-*/]/.test(value)) {
    if (!expression) {
      return;
    }
    expression = expression.replace(/[+\-*/]+$/, "");
  }

  if (value === ".") {
    const parts = expression.split(/[+\-*/]/);
    const last = parts[parts.length - 1];
    if (last.includes(".")) {
      return;
    }
  }

  expression += value;
  updateDisplay(expression);
}

function sanitizeExpression(value) {
  return value.replace(/[^0-9.+\-*/()]/g, "");
}

function evaluateExpression() {
  if (!expression) {
    return;
  }

  const sanitized = sanitizeExpression(expression);
  if (!sanitized) {
    return;
  }

  try {
    const result = Function(`"use strict"; return (${sanitized})`)();
    if (Number.isFinite(result)) {
      updateHistory(expression);
      expression = String(result);
      updateDisplay(expression);
      justEvaluated = true;
    } else {
      updateDisplay("Error");
    }
  } catch (error) {
    updateDisplay("Error");
  }
}

function toggleSign() {
  if (!expression) {
    return;
  }
  const match = expression.match(/(-?\d*\.?\d+)(?!.*\d)/);
  if (!match) {
    return;
  }
  const number = match[0];
  const toggled = number.startsWith("-") ? number.slice(1) : `-${number}`;
  expression = expression.slice(0, match.index) + toggled + expression.slice(match.index + number.length);
  updateDisplay(expression);
}

function applyPercent() {
  if (!expression) {
    return;
  }
  const match = expression.match(/(\d*\.?\d+)(?!.*\d)/);
  if (!match) {
    return;
  }
  const number = match[0];
  const value = Number(number) / 100;
  expression = expression.slice(0, match.index) + value + expression.slice(match.index + number.length);
  updateDisplay(expression);
}

keys.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) {
    return;
  }

  const value = button.dataset.value;
  const action = button.dataset.action;

  if (action === "clear") {
    resetAll();
    return;
  }

  if (action === "equals") {
    evaluateExpression();
    return;
  }

  if (action === "sign") {
    toggleSign();
    return;
  }

  if (action === "percent") {
    applyPercent();
    return;
  }

  if (value) {
    appendValue(value);
  }
});

window.addEventListener("keydown", (event) => {
  const key = event.key;

  if (key === "Enter" || key === "=") {
    event.preventDefault();
    evaluateExpression();
    return;
  }

  if (key === "Backspace") {
    event.preventDefault();
    expression = expression.slice(0, -1);
    updateDisplay(expression);
    return;
  }

  if (key === "Escape") {
    resetAll();
    return;
  }

  if (/[0-9]/.test(key) || ["+", "-", "*", "/", "."].includes(key)) {
    event.preventDefault();
    appendValue(key);
  }
});

resetAll();
