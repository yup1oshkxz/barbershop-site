/* =========================================================
   БРИТВА — JavaScript
   Здесь всё, что «оживляет» страницу.
   ========================================================= */

/* 1. Год в подвале */
document.getElementById("year").textContent = new Date().getFullYear();

/* 2. Меню на телефоне */
const burger = document.getElementById("burger");
const nav = document.getElementById("nav");

function closeMenu(options = {}) {
  // Возвращаем фокус на кнопку меню только если он был внутри меню
  const returnFocus = options.returnFocus === true && nav.contains(document.activeElement);
  nav.classList.remove("open");
  burger.setAttribute("aria-expanded", "false");
  burger.setAttribute("aria-label", "Открыть меню");
  if (returnFocus) burger.focus();
}

burger.addEventListener("click", (event) => {
  const isOpen = nav.classList.toggle("open");
  burger.setAttribute("aria-expanded", String(isOpen));
  burger.setAttribute("aria-label", isOpen ? "Закрыть меню" : "Открыть меню");
  // При открытии с клавиатуры (Enter/Пробел) сразу переводим фокус в меню
  if (isOpen && event.detail === 0) {
    const firstLink = nav.querySelector(".nav__link");
    if (firstLink) firstLink.focus();
  }
});

// Закрываем меню при клике вне меню и вне самой кнопки
document.addEventListener("click", (event) => {
  if (!nav.classList.contains("open")) return;
  if (nav.contains(event.target) || burger.contains(event.target)) return;
  closeMenu();
});

// При клике на ссылку меню закрываем его и плавно прокручиваем
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = document.querySelector(link.getAttribute("href"));
    if (!target) return;
    event.preventDefault();
    closeMenu();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

// Если развернули окно — меню больше не нужно
window.addEventListener("resize", () => {
  if (window.innerWidth > 720) closeMenu();
});

/* 3. Шапка меняет вид при прокрутке */
const header = document.getElementById("header");
window.addEventListener("scroll", () => {
  header.classList.toggle("scrolled", window.scrollY > 10);
});

/* 4. Подсветка текущего раздела в меню */
const sections = document.querySelectorAll("main section[id]");
const navLinks = document.querySelectorAll(".nav__link");

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id);
    });
  });
}, { rootMargin: "-40% 0px -55% 0px" });

sections.forEach((section) => sectionObserver.observe(section));

/* 5. Плавное появление блоков при прокрутке */
const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

/* 6. Окно записи */
const modal = document.getElementById("booking-modal");
const form = document.getElementById("booking-form");
const formView = document.getElementById("form-view");
const successView = document.getElementById("success-view");
const successText = document.getElementById("success-text");
const serviceSelect = document.getElementById("service-select");
const masterSelect = document.getElementById("master-select");
const dateInput = document.getElementById("date-input");
const timeSelect = form.elements.time;
const nameInput = form.elements.name;
const phoneInput = form.elements.phone;
let lastFocused = null;
const pageBackground = [
  document.querySelector("header"),
  document.querySelector("main"),
  document.querySelector("footer"),
];
let savedScrollY = 0;

// Фиксируем фон, чтобы его нельзя было прокрутить при открытом окне.
// position: fixed надёжно работает и на iOS, где overflow: hidden не всегда помогает.
function lockPageScroll() {
  savedScrollY = window.scrollY;
  document.body.classList.add("modal-open");
  document.body.style.position = "fixed";
  document.body.style.top = `-${savedScrollY}px`;
  document.body.style.width = "100%";
  pageBackground.forEach((el) => { if (el) el.inert = true; });
}

function unlockPageScroll() {
  document.body.classList.remove("modal-open");
  document.body.style.position = "";
  document.body.style.top = "";
  document.body.style.width = "";
  pageBackground.forEach((el) => { if (el) el.inert = false; });
  // Возвращаем позицию прокрутки без плавной анимации
  const html = document.documentElement;
  const previousBehavior = html.style.scrollBehavior;
  html.style.scrollBehavior = "auto";
  window.scrollTo(0, savedScrollY);
  html.style.scrollBehavior = previousBehavior;
}

// Если пользователь начал исправлять поле — убираем нашу собственную ошибку
[nameInput, phoneInput, dateInput, timeSelect].forEach((input) => {
  input.addEventListener("input", () => input.setCustomValidity(""));
  input.addEventListener("change", () => input.setCustomValidity(""));
});

// Минимальная дата в календаре — сегодня (обновляем при каждом открытии окна,
// чтобы страница, открытая вчера, не разрешала прошедшие даты)
let localDate = "";
function refreshMinDate() {
  const now = new Date();
  localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString().split("T")[0];
  dateInput.min = localDate;
  return localDate;
}
refreshMinDate();
dateInput.value = localDate;

function openModal(opener) {
  // Всегда возвращаемся именно к кнопке, которая открыла окно
  lastFocused = opener || document.activeElement;
  modal.setAttribute("aria-labelledby", "modal-title");
  formView.hidden = false;
  successView.hidden = true;
  modal.hidden = false;
  lockPageScroll();
  form.reset();
  nameInput.setCustomValidity("");
  phoneInput.setCustomValidity("");
  dateInput.setCustomValidity("");
  timeSelect.setCustomValidity("");
  refreshMinDate();
  dateInput.value = localDate;
  nameInput.focus();
}

function closeModal() {
  modal.hidden = true;
  modal.setAttribute("aria-labelledby", "modal-title");
  unlockPageScroll();
  if (lastFocused && document.contains(lastFocused)) lastFocused.focus();
}

// Все кнопки с классом js-book открывают окно записи
document.querySelectorAll(".js-book").forEach((button) => {
  button.addEventListener("click", () => {
    openModal(button);
    // Если кнопка относится к услуге или мастеру — подставляем выбор
    if (button.dataset.service) serviceSelect.value = button.dataset.service;
    if (button.dataset.master) masterSelect.value = button.dataset.master;
  });
});

document.querySelectorAll("[data-close]").forEach((button) => {
  button.addEventListener("click", closeModal);
});

document.addEventListener("keydown", (event) => {
  if (!modal.hidden) {
    // Держим фокус внутри окна записи: Tab и Shift+Tab циклически перебирают его элементы
    if (event.key === "Tab") {
      const focusable = Array.from(
        modal.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.getClientRects().length > 0 || el === document.activeElement);

      if (focusable.length > 0) {
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && (document.activeElement === first || !modal.contains(document.activeElement))) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (document.activeElement === last || !modal.contains(document.activeElement))) {
          event.preventDefault();
          first.focus();
        }
      }
    }
    if (event.key === "Escape") closeModal();
    return;
  }

  if (event.key === "Escape" && nav.classList.contains("open")) {
    closeMenu({ returnFocus: true });
  }
});

/* 7. Отправка формы (без сервера — демонстрация) */
form.addEventListener("submit", (event) => {
  event.preventDefault();

  // Имя: только русские/английские буквы, пробелы и дефисы, минимум 2 буквы
  const cleanName = nameInput.value.trim();
  const nameLetters = cleanName.match(/[A-Za-zА-Яа-яЁё]/g) || [];
  const nameIsValid =
    cleanName.length > 0 &&
    nameLetters.length >= 2 &&
    /^[A-Za-zА-Яа-яЁё \-]+$/.test(cleanName);

  if (!nameIsValid) {
    nameInput.setCustomValidity("Введите корректное имя (минимум 2 буквы)");
    nameInput.reportValidity();
    return;
  }
  nameInput.setCustomValidity("");

  // В номере должно быть достаточно цифр (обычно 10–15)
  const phoneDigits = phoneInput.value.replace(/\D/g, "");
  if (phoneDigits.length < 10 || phoneDigits.length > 15) {
    phoneInput.setCustomValidity("Введите номер телефона — не менее 10 цифр");
    phoneInput.reportValidity();
    return;
  }
  phoneInput.setCustomValidity("");

  const data = new FormData(form);
  const bookingDate = data.get("date") || "";
  const bookingTime = data.get("time") || "";

  // Собираем выбранные дату и время в обычную дату браузера (местное время)
  const [year, month, day] = bookingDate.split("-").map(Number);
  const [hours, minutes] = bookingTime.split(":").map(Number);
  const chosen = new Date(year, month - 1, day, hours, minutes, 0, 0);

  if (!bookingDate || !bookingTime || Number.isNaN(chosen.getTime())) {
    dateInput.setCustomValidity("Выберите корректные дату и время");
    dateInput.reportValidity();
    return;
  }
  dateInput.setCustomValidity("");
  timeSelect.setCustomValidity("");

  // Прошедшие дата и время запрещены (проверяем в момент отправки,
  // поэтому страница, открытая вчера, тоже не сможет создать старую запись)
  if (chosen <= new Date()) {
    timeSelect.setCustomValidity("Это время уже прошло. Выберите будущие дату и время.");
    timeSelect.reportValidity();
    return;
  }

  // Читаем сохранённые заявки безопасно: localStorage может быть недоступен
  let saved = [];
  let storageError = false;
  try {
    const parsed = JSON.parse(localStorage.getItem("britva-bookings") || "[]");
    saved = Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    storageError = true;
  }

  // Запрещаем повторную запись на ту же дату и то же время
  const alreadyBooked = saved.some(
    (item) => item && item.date === bookingDate && item.time === bookingTime
  );
  if (alreadyBooked) {
    timeSelect.setCustomValidity("На эту дату и время уже есть запись. Выберите другое время.");
    timeSelect.reportValidity();
    return;
  }

  const booking = {
    id: String(Date.now()).slice(-6),
    name: cleanName,
    phone: phoneInput.value.trim(),
    service: data.get("service"),
    master: data.get("master"),
    date: bookingDate,
    time: bookingTime,
  };

  // Сохраняем заявку. Если хранение недоступно — не «падаем»,
  // а честно сообщаем об этом в окне подтверждения.
  saved.push(booking);
  try {
    localStorage.setItem("britva-bookings", JSON.stringify(saved));
  } catch (error) {
    storageError = true;
  }

  const readableDate = new Date(booking.date + "T00:00:00").toLocaleDateString("ru-RU", {
    day: "numeric", month: "long",
  });

  successText.textContent =
    `${booking.name}, ваша демонстрационная заявка: ${readableDate} в ${booking.time}. ` +
    `Услуга: ${booking.service}. Мастер: ${booking.master}. ` +
    `Номер заявки: №${booking.id}. ` +
    (storageError
      ? "Не удалось сохранить заявку в браузере: хранение недоступно."
      : "Заявка сохранена только в вашем браузере.");

  formView.hidden = true;
  successView.hidden = false;
  modal.setAttribute("aria-labelledby", "success-title");
  successView.querySelector(".btn").focus();
});
