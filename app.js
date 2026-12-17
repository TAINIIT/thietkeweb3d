"use strict";

const menuButton = document.querySelector(".menu-toggle");
const mobileMenu = document.querySelector("#menu-mobile");
const header = document.querySelector(".header");
const desktopMenu = document.querySelector(".nav-desktop");
const wideViewport = window.matchMedia("(min-width: 720px)");

function menuIsOpen() {
  return menuButton.getAttribute("aria-expanded") === "true";
}

function setMenu(open, returnFocus = false) {
  menuButton.setAttribute("aria-expanded", String(open));
  mobileMenu.hidden = !open;

  if (open) {
    mobileMenu.querySelector("a").focus();
  } else if (returnFocus) {
    menuButton.focus();
  }
}

menuButton.addEventListener("click", () => {
  const wasOpen = menuIsOpen();
  setMenu(!wasOpen, wasOpen);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuIsOpen() && !cartDialog.open) {
    event.preventDefault();
    setMenu(false, true);
  }
});

document.addEventListener("pointerdown", (event) => {
  if (menuIsOpen() && !header.contains(event.target)) {
    const focusInMenu = mobileMenu.contains(document.activeElement);
    setMenu(false, focusInMenu);
  }
});

mobileMenu.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link) return;

  const section = document.getElementById(link.hash.slice(1));
  setMenu(false);
  section?.focus({ preventScroll: true });
});

wideViewport.addEventListener("change", (event) => {
  if (event.matches) {
    const active = document.activeElement;
    const moveFocus = active === menuButton || mobileMenu.contains(active);
    setMenu(false);
    if (moveFocus) desktopMenu.querySelector("a").focus();
  }
});

const storageKey = "moc-rang-phat-tai-thuong-ca:cart:v1";
const maximumQuantity = 99;
const currency = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" });
const products = new Map();
const catalog = document.querySelector("#ca-phe");

for (const card of catalog.querySelectorAll("[data-product]")) {
  products.set(card.dataset.product, {
    name: card.querySelector("h3").textContent,
    price: Number(card.querySelector("data").value),
    notes: card.querySelector(".product__notes").textContent,
  });
}

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) return new Map();

    const validEntries = Object.entries(saved).filter(([id, quantity]) =>
      products.has(id) && Number.isInteger(quantity) && quantity > 0 && quantity <= maximumQuantity
    );
    return new Map(validEntries);
  } catch {
    return new Map();
  }
}

const cart = loadCart();

function saveCart() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(Object.fromEntries(cart)));
    return true;
  } catch {
    return false;
  }
}

const cartDialog = document.querySelector("#gio-hang");
const cartTrigger = document.querySelector("[data-open-cart]");
const cartCount = document.querySelector("[data-cart-count]");
const notice = cartDialog.querySelector(".cart__notice");
const emptyState = cartDialog.querySelector(".cart__empty");
const list = cartDialog.querySelector(".cart__items");
const summary = cartDialog.querySelector(".cart__summary");
const totalOutput = summary.querySelector("output");
const continueButton = cartDialog.querySelector("[data-continue]");
const rowTemplate = document.querySelector("#cart-item");
const rows = new Map();
let opener = cartTrigger;
let continueToCatalog = false;

function renderCart() {
  for (const [id, row] of rows) {
    if (!cart.has(id)) {
      row.remove();
      rows.delete(id);
    }
  }

  let itemCount = 0;
  let total = 0;

  for (const [id, quantity] of cart) {
    const { name, price } = products.get(id);
    let row = rows.get(id);
    if (!row) {
      row = rowTemplate.content.firstElementChild.cloneNode(true);
      row.dataset.item = id;
      row.querySelector("h3").textContent = name;
      row.querySelector(".cart-item__price").textContent = currency.format(price);
      row.querySelector("[data-action='decrease']").setAttribute("aria-label", "Giảm số lượng · " + name);
      row.querySelector("[data-action='increase']").setAttribute("aria-label", "Tăng số lượng · " + name);
      row.querySelector("[data-action='remove']").setAttribute("aria-label", "Xóa · " + name);
      rows.set(id, row);
      list.append(row);
    }
    row.querySelector(".quantity__value").textContent = quantity;
    itemCount += quantity;
    total += price * quantity;
  }

  cartCount.textContent = "(" + itemCount + ")";
  totalOutput.value = currency.format(total);
  emptyState.hidden = cart.size > 0;
  list.hidden = cart.size === 0;
  summary.hidden = cart.size === 0;
  continueButton.textContent = cart.size ? "Tiếp tục xem cà phê" : "Khám phá cà phê";
}

function announce(message, animate = false) {
  notice.classList.remove("is-updated");
  cartTrigger.classList.remove("is-updated");
  notice.textContent = message;
  if (animate) {
    requestAnimationFrame(() => {
      notice.classList.add("is-updated");
      cartTrigger.classList.add("is-updated");
    });
  }
}

function openCart(trigger) {
  if (menuIsOpen()) setMenu(false);
  if (cartDialog.open) return;

  opener = trigger;
  continueToCatalog = false;
  cartDialog.showModal();
}

cartTrigger.addEventListener("click", () => {
  announce("");
  openCart(cartTrigger);
});

function addProduct(id, addButton) {
  const { name } = products.get(id);
  const quantity = cart.get(id) || 0;
  announce("");
  openCart(addButton);

  if (quantity === maximumQuantity) {
    announce(name + " đã đạt giới hạn " + maximumQuantity + " gói.");
    return;
  }

  cart.set(id, quantity + 1);
  const saved = saveCart();
  renderCart();
  announce("Đã thêm " + name + " vào giỏ." + (saved ? "" : " Trình duyệt chưa cho phép lưu giỏ."), true);
}

catalog.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add]");
  if (!addButton) return;
  addProduct(addButton.closest("[data-product]").dataset.product, addButton);
});

list.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const row = button.closest("[data-item]");
  const id = row.dataset.item;
  const { name } = products.get(id);
  const current = cart.get(id);
  const action = button.dataset.action;
  const next = action === "remove" ? 0 : current + (action === "increase" ? 1 : -1);

  if (next > maximumQuantity) {
    announce(name + " đã đạt giới hạn " + maximumQuantity + " gói.");
    return;
  }

  const focusAfterRemoval = row.nextElementSibling || row.previousElementSibling;
  if (next) {
    cart.set(id, next);
  } else {
    cart.delete(id);
  }

  const saved = saveCart();
  renderCart();
  const message = next ? name + ": " + next + " gói." : "Đã xóa " + name + " khỏi giỏ.";
  announce(message + (saved ? "" : " Trình duyệt chưa cho phép lưu giỏ."));

  if (!next && row.contains(button)) {
    (focusAfterRemoval?.querySelector("[data-action='decrease']") || continueButton).focus();
  }
});

cartDialog.querySelector("[data-close-cart]").addEventListener("click", () => cartDialog.close());
continueButton.addEventListener("click", () => {
  continueToCatalog = opener === cartTrigger;
  cartDialog.close();
});

cartDialog.addEventListener("close", () => {
  if (continueToCatalog) {
    catalog.focus();
    catalog.scrollIntoView({ block: "start" });
  } else if (opener.isConnected) {
    opener.focus();
  }
});

window.addEventListener("storage", (event) => {
  if (event.key !== storageKey && event.key !== null) return;

  const currentItem = document.activeElement?.closest("[data-item]")?.dataset.item;
  const updated = loadCart();
  cart.clear();
  for (const [id, quantity] of updated) cart.set(id, quantity);
  renderCart();
  if (cartDialog.open && currentItem && !cart.has(currentItem)) continueButton.focus();
});

renderCart();
menuButton.hidden = false;
cartTrigger.hidden = false;
document.documentElement.classList.add("js");

