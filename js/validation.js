/* COLDBEV — клієнтська валідація форми зворотного зв’язку (ЛР №9).
   Дані нікуди не надсилаються: це демонстрація перевірки в браузері. */
"use strict";

const $ = (id) => document.getElementById(id);

/* ---------- Регулярні вирази ---------- */
// Email: локальна частина, символ @, домен, крапка й домен верхнього рівня від 2 літер.
const EMAIL = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
// Телефон: початок рядка, "+380", рівно 9 цифр, кінець рядка (^ і $ не дають зайвих символів).
const PHONE = /^\+380\d{9}$/;

const IDS = ["username", "email", "phone", "type", "message", "agreement"];
const form = $("feedbackForm");
const modal = $("modal");
const touched = {}; // поле стає «торкнутим» після першого blur — тоді перевіряємо на кожен ввід
let lastFocus = null;

/* ---------- Стани поля: normal / error / success ---------- */
function mark(id, on) {
  const label = $(id).labels[0];
  const ok = label && label.querySelector(".ok");
  if (ok) ok.classList.toggle("hidden", !on);
}
function clearError(id) {
  const el = $(id), err = $(id + "Error");
  el.classList.remove("border-red-500", "border-green-500");
  el.classList.add("border-line");
  el.setAttribute("aria-invalid", "false");
  err.classList.add("hidden");
  err.textContent = "";
  mark(id, false);
}
function showError(id, msg) {
  const el = $(id), err = $(id + "Error");
  el.classList.remove("border-line", "border-green-500");
  el.classList.add("border-red-500");
  el.setAttribute("aria-invalid", "true");
  err.textContent = msg;
  err.classList.remove("hidden");
  mark(id, false);
}
function showSuccess(id) {
  const el = $(id), err = $(id + "Error");
  el.classList.remove("border-line", "border-red-500");
  el.classList.add("border-green-500");
  el.setAttribute("aria-invalid", "false");
  err.classList.add("hidden");
  err.textContent = "";
  mark(id, true);
}

/* ---------- Правила валідації ---------- */
// Єдине місце з правилами: перевірка + текст помилки
const RULES = {
  username: { ok: () => $("username").value.trim().length >= 2, msg: "Ім’я має містити щонайменше 2 символи." },
  email: { ok: () => EMAIL.test($("email").value.trim()), msg: "Введіть коректну адресу, наприклад user@mail.com." },
  phone: { ok: () => PHONE.test($("phone").value), msg: "Формат: +380 та 9 цифр, наприклад +380501234567." },
  type: { ok: () => !!$("type").value, msg: "Оберіть тип звернення." },
  message: { ok: () => $("message").value.trim().length >= 10, msg: "Повідомлення має містити щонайменше 10 символів." },
  agreement: { ok: () => $("agreement").checked, msg: "Потрібна згода з політикою конфіденційності." },
};
// Перевіряє поле й показує стан (помилка або успіх)
function run(id) {
  const ok = RULES[id].ok();
  ok ? showSuccess(id) : showError(id, RULES[id].msg);
  return ok;
}
const validateName = () => run("username");
const validateEmail = () => run("email");
const validatePhone = () => run("phone");
const validateType = () => run("type");
const validateMessage = () => run("message");
const validateAgreement = () => run("agreement");
const VALIDATORS = {
  username: validateName, email: validateEmail, phone: validatePhone,
  type: validateType, message: validateMessage, agreement: validateAgreement,
};
// Чи всі поля правильні (без зміни інтерфейсу)
const allValid = () => IDS.every((id) => RULES[id].ok());

/* Телефон: прибираємо пробіли, дужки, дефіси й літери; 0501234567 → +380501234567 */
function normPhone(v) {
  let d = v.replace(/[^\d+]/g, "").replace(/(?!^)\+/g, "");
  if (d.startsWith("0")) d = "+38" + d;
  else if (d.startsWith("380")) d = "+" + d;
  return d.slice(0, 13);
}

/* ---------- Панель «Стани форми» (з Figma) ---------- */
function setState(name, text) {
  ["Success", "Error", "Network"].forEach((n) => {
    $("state" + n).classList.toggle("ring-2", n === name);
    $("state" + n).classList.toggle("ring-primary", n === name);
  });
  $("formStatus").textContent = text || "";
}

// Якщо після невдалої спроби всі поля стали правильними — знімаємо підсвічення «Помилка валідації»
function syncPanel() {
  if ($("stateError").classList.contains("ring-2") && allValid()) {
    setState(null, "Усі поля заповнено правильно. Можна надсилати.");
  }
}

/* ---------- Динамічна валідація: input, change, blur ---------- */
IDS.forEach((id) => {
  const el = $(id);
  const instant = id === "agreement" || id === "type";
  el.addEventListener(instant ? "change" : "input", () => {
    if (id === "phone") el.value = normPhone(el.value);
    if (instant) touched[id] = true;
    if (touched[id]) VALIDATORS[id]();
    syncPanel();
  });
  el.addEventListener("blur", () => {
    touched[id] = true;
    VALIDATORS[id]();
    syncPanel();
  });
});

/* ---------- Відправлення ---------- */
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const bad = IDS.filter((id) => {
    touched[id] = true;
    return !VALIDATORS[id]();
  });
  if (bad.length) {
    setState("Error", "Помилка валідації: виправте поля, позначені червоним (" + bad.length + ").");
    $(bad[0]).focus();
    return;
  }
  form.reset();
  IDS.forEach((id) => {
    touched[id] = false;
    clearError(id);
  });
  setState("Success", "Форму успішно перевірено. Дякуємо!");
  openModal();
});

/* ---------- Модальне вікно успіху ---------- */
const page = () => document.querySelectorAll("header, main, footer");
function openModal() {
  lastFocus = document.activeElement;
  page().forEach((n) => (n.inert = true)); // фон недоступний для кліків і Tab
  document.body.classList.add("overflow-hidden");
  modal.classList.replace("hidden", "flex");
  $("closeBtn").focus();
}
function closeModal() {
  modal.classList.replace("flex", "hidden");
  page().forEach((n) => (n.inert = false));
  document.body.classList.remove("overflow-hidden");
  if (lastFocus) lastFocus.focus();
}
$("closeBtn").addEventListener("click", closeModal);
modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal(); // клік по затемненню, але не по картці
});
document.addEventListener("keydown", (e) => {
  if (modal.classList.contains("hidden")) return;
  if (e.key === "Escape") closeModal();
  if (e.key === "Tab") {
    e.preventDefault(); // фокус лишається в модальному вікні
    $("closeBtn").focus();
  }
});
