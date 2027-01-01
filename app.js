"use strict";

const products = [
    {
        id: 1,
        name: "Daily Notes Notebook",
        price: 150,
        category: "Stationery",
        imageText: "📓",
        tone: "teal"
    },
    {
        id: 2,
        name: "Smooth Ink Pen Set",
        price: 120,
        category: "Stationery",
        imageText: "🖊️",
        tone: "blue"
    },
    {
        id: 3,
        name: "Color Markers",
        price: 180,
        category: "Stationery",
        imageText: "🖍️",
        tone: "violet"
    },
    {
        id: 4,
        name: "Precision Ruler",
        price: 80,
        category: "Stationery",
        imageText: "📏",
        tone: "warm"
    },
    {
        id: 5,
        name: "Desk Paper Clips",
        price: 90,
        category: "Desk Accessories",
        imageText: "📎",
        tone: "violet"
    },
    {
        id: 6,
        name: "File Organizer",
        price: 260,
        category: "Desk Accessories",
        imageText: "🗂️",
        tone: "warm"
    },
    {
        id: 7,
        name: "Compact Desk Lamp",
        price: 450,
        category: "Desk Accessories",
        imageText: "💡",
        tone: "blue"
    },
    {
        id: 8,
        name: "Storage Box",
        price: 240,
        category: "Desk Accessories",
        imageText: "📦",
        tone: "teal"
    }
];

const soumyadipStorageKey = "soumyadip-shop-cart";

const soumyadipProducts = document.getElementById("soumyadip-products");
const soumyadipCategory = document.getElementById("soumyadip-category");
const soumyadipProductCount = document.getElementById("soumyadip-product-count");
const soumyadipCount = document.getElementById("soumyadip-count");
const soumyadipCartSummary = document.getElementById("soumyadip-cart-summary");
const soumyadipCartItems = document.getElementById("soumyadip-cart-items");
const soumyadipEmpty = document.getElementById("soumyadip-empty");
const soumyadipTableWrap = document.getElementById("soumyadip-table-wrap");
const soumyadipSubtotal = document.getElementById("soumyadip-subtotal");
const soumyadipDelivery = document.getElementById("soumyadip-delivery");
const soumyadipTotal = document.getElementById("soumyadip-total");
const soumyadipCheckout = document.getElementById("soumyadip-checkout");
const soumyadipClear = document.getElementById("soumyadip-clear");
const soumyadipStorage = document.getElementById("soumyadip-storage");
const soumyadipStatus = document.getElementById("soumyadip-status");
const soumyadipDialog = document.getElementById("soumyadip-dialog");
const soumyadipClose = document.getElementById("soumyadip-close");
const soumyadipContinue = document.getElementById("soumyadip-continue");
const soumyadipOrderList = document.getElementById("soumyadip-order-list");
const soumyadipOrderSubtotal = document.getElementById("soumyadip-order-subtotal");
const soumyadipOrderDelivery = document.getElementById("soumyadip-order-delivery");
const soumyadipOrderTotal = document.getElementById("soumyadip-order-total");

let cart = loadCart();

function formatMoney(amount) {
    return amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    });
}

function createElement(tag, className = "", text = "") {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    element.textContent = text;

    return element;
}

function loadCart() {
    const validCart = Object.create(null);

    try {
        const savedCart = JSON.parse(
            localStorage.getItem(soumyadipStorageKey) || "{}"
        );

        if (!savedCart ||
            typeof savedCart !== "object" ||
            Array.isArray(savedCart)) {
            return validCart;
        }

        products.forEach(product => {
            const quantity = savedCart[product.id];

            if (Number.isInteger(quantity) &&
                quantity > 0 &&
                quantity <= 99) {
                validCart[product.id] = quantity;
            }
        });

    } catch (error) {
        soumyadipStorage.textContent = "Unable to load saved cart.";
    }

    return validCart;
}

function saveCart() {
    try {
        localStorage.setItem(
            soumyadipStorageKey,
            JSON.stringify(cart)
        );

        soumyadipStorage.textContent =
            "Your cart is saved in this browser.";

    } catch (error) {
        soumyadipStorage.textContent =
            "Storage unavailable. Cart may not survive reload.";
    }
}

function getProduct(id) {
    return products.find(product => product.id === id);
}

function getCartItems() {
    return products
        .filter(product => cart[product.id] > 0)
        .map(product => ({
            product: product,
            quantity: cart[product.id]
        }));
}

function calculateTotals() {
    const items = getCartItems();

    const count = items.reduce((sum, item) => {
        return sum + item.quantity;
    }, 0);

    const subtotal = items.reduce((sum, item) => {
        return sum + item.product.price * item.quantity;
    }, 0);

    const delivery = subtotal > 0 && subtotal < 500 ? 40 : 0;

    return {
        count: count,
        subtotal: subtotal,
        delivery: delivery,
        total: subtotal + delivery
    };
}

function updateCart(message) {
    saveCart();
    renderCart();
    soumyadipStatus.textContent = message;
}

function addToCart(id) {
    const product = getProduct(id);

    if (!product) {
        return;
    }

    const quantity = cart[id] || 0;

    if (quantity >= 99) {
        soumyadipStatus.textContent =
            "Maximum quantity is 99 per product.";
        return;
    }

    cart[id] = quantity + 1;

    updateCart(product.name + " added to cart.");
}

function changeQuantity(id, delta) {
    const product = getProduct(id);

    if (!product || !cart[id] || ![-1, 1].includes(delta)) {
        return;
    }

    const quantity = cart[id] + delta;

    if (quantity <= 0) {
        removeItem(id);
        return;
    }

    if (quantity > 99) {
        return;
    }

    cart[id] = quantity;

    updateCart(product.name + " quantity updated.");
}

function removeItem(id) {
    const product = getProduct(id);

    if (!product || !cart[id]) {
        return;
    }

    delete cart[id];

    updateCart(product.name + " removed.");
}

function renderProducts() {
    soumyadipProducts.replaceChildren();

    const selectedCategory = soumyadipCategory.value;

    const filteredProducts = products.filter(product => {
        return selectedCategory === "all" ||
            product.category === selectedCategory;
    });

    soumyadipProductCount.textContent =
        filteredProducts.length + " Products";

    filteredProducts.forEach(product => {
        const card = createElement(
            "article",
            "soumyadip-product"
        );

        const image = createElement(
            "div",
            "soumyadip-art",
            product.imageText
        );

        image.dataset.tone = product.tone;
        image.setAttribute("aria-hidden", "true");

        const information = createElement(
            "div",
            "soumyadip-product-info"
        );

        const category = createElement(
            "p",
            "soumyadip-product-category",
            product.category
        );

        const name = createElement(
            "h3",
            "",
            product.name
        );

        const price = createElement(
            "p",
            "soumyadip-product-price",
            formatMoney(product.price)
        );

        const button = createElement(
            "button",
            "soumyadip-button",
            "Add to Cart"
        );

        button.type = "button";
        button.dataset.id = product.id;

        button.setAttribute(
            "aria-label",
            "Add " + product.name + " to cart"
        );

        information.append(category, name, price, button);

        card.append(image, information);

        soumyadipProducts.append(card);
    });
}

function createActionButton(text, action, product, className = "") {
    const button = createElement(
        "button",
        className,
        text
    );

    button.type = "button";
    button.dataset.action = action;
    button.dataset.id = product.id;

    const labels = {
        minus: "Decrease quantity of ",
        plus: "Increase quantity of ",
        remove: "Remove "
    };

    button.setAttribute(
        "aria-label",
        labels[action] + product.name
    );

    return button;
}

function renderCart() {
    soumyadipCartItems.replaceChildren();

    const items = getCartItems();
    const totals = calculateTotals();

    items.forEach(item => {
        const product = item.product;
        const quantity = item.quantity;

        const row = document.createElement("tr");

        const nameCell = document.createElement("td");

        const name = createElement(
            "span",
            "soumyadip-cart-name",
            product.name
        );

        const removeButton = createActionButton(
            "Remove",
            "remove",
            product,
            "soumyadip-remove"
        );

        nameCell.append(name, removeButton);

        const quantityCell = document.createElement("td");

        const quantityGroup = createElement(
            "div",
            "soumyadip-quantity"
        );

        const minusButton = createActionButton(
            "−",
            "minus",
            product
        );

        const quantityText = createElement(
            "span",
            "",
            quantity.toString()
        );

        const plusButton = createActionButton(
            "+",
            "plus",
            product
        );

        plusButton.disabled = quantity >= 99;

        quantityGroup.append(
            minusButton,
            quantityText,
            plusButton
        );

        quantityCell.append(quantityGroup);

        const totalCell = createElement(
            "td",
            "",
            formatMoney(product.price * quantity)
        );

        row.append(nameCell, quantityCell, totalCell);

        soumyadipCartItems.append(row);
    });

    soumyadipCount.textContent = totals.count;

    soumyadipCartSummary.textContent =
        totals.count + (totals.count === 1 ? " item" : " items");

    soumyadipSubtotal.textContent =
        formatMoney(totals.subtotal);

    soumyadipDelivery.textContent =
        totals.subtotal >= 500
            ? "Free"
            : formatMoney(totals.delivery);

    soumyadipTotal.textContent =
        formatMoney(totals.total);

    soumyadipEmpty.hidden = items.length > 0;

    soumyadipTableWrap.hidden = items.length === 0;

    soumyadipCheckout.disabled = items.length === 0;

    soumyadipClear.disabled = items.length === 0;
}

function openCheckout() {
    const items = getCartItems();

    if (items.length === 0) {
        return;
    }

    const totals = calculateTotals();

    soumyadipOrderList.replaceChildren();

    items.forEach(item => {
        const row = document.createElement("li");

        const name = createElement(
            "span",
            "",
            item.product.name + " × " + item.quantity
        );

        const price = createElement(
            "span",
            "",
            formatMoney(item.product.price * item.quantity)
        );

        row.append(name, price);

        soumyadipOrderList.append(row);
    });

    soumyadipOrderSubtotal.textContent =
        formatMoney(totals.subtotal);

    soumyadipOrderDelivery.textContent =
        totals.subtotal >= 500
            ? "Free"
            : formatMoney(totals.delivery);

    soumyadipOrderTotal.textContent =
        formatMoney(totals.total);

    soumyadipDialog.showModal();
}

soumyadipProducts.addEventListener("click", event => {
    const button = event.target.closest("button[data-id]");

    if (!button || !soumyadipProducts.contains(button)) {
        return;
    }

    addToCart(Number(button.dataset.id));
});

soumyadipCartItems.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");

    if (!button || !soumyadipCartItems.contains(button)) {
        return;
    }

    const id = Number(button.dataset.id);

    const action = button.dataset.action;

    if (action === "plus") {
        changeQuantity(id, 1);
    }

    if (action === "minus") {
        changeQuantity(id, -1);
    }

    if (action === "remove") {
        removeItem(id);
    }

    const restoredButton = soumyadipCartItems.querySelector(
        `button[data-id="${id}"][data-action="${action}"]`
    );

    if (restoredButton && !restoredButton.disabled) {
        restoredButton.focus();
    }
});

soumyadipCategory.addEventListener("change", renderProducts);

soumyadipClear.addEventListener("click", () => {
    cart = Object.create(null);

    updateCart("Cart cleared successfully.");
});

soumyadipCheckout.addEventListener("click", openCheckout);

soumyadipClose.addEventListener("click", () => {
    soumyadipDialog.close();
});

soumyadipContinue.addEventListener("click", () => {
    soumyadipDialog.close();
});

soumyadipDialog.addEventListener("close", () => {
    soumyadipCheckout.focus();
});

renderProducts();
renderCart();