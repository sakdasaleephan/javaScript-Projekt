testtest/*
 * Gröna Butiken
 * API-anrop, state, rendering och händelser hålls åtskilda.
 */

const API_URL = "https://dummyjson.com/products?limit=0";

// DOM-element
const elements = {
    productList: document.querySelector("#product-list"),
    loadingMessage: document.querySelector("#loading-message"),
    errorMessage: document.querySelector("#error-message"),
    emptyMessage: document.querySelector("#empty-message"),
    productCount: document.querySelector("#product-count"),
    categoryFilter: document.querySelector("#category-filter"),
    sortFilter: document.querySelector("#sort-filter"),
    resetFilters: document.querySelector("#reset-filters"),
    cartItems: document.querySelector("#cart-items"),
    emptyCartMessage: document.querySelector("#empty-cart-message"),
    cartTotal: document.querySelector("#cart-total"),
    cartCount: document.querySelector("#cart-count"),
    clearCart: document.querySelector("#clear-cart"),
    checkoutButton: document.querySelector("#checkout-button"),
    cartMessage: document.querySelector("#cart-message")
};

// Applikationens state: originalprodukter, filterval och varukorg.
const state = {
    products: [],
    selectedCategory: "all",
    sortOrder: "default",
    cart: []
};

/* =========================
   API
========================= */

async function fetchProducts() {
    showLoading(true);
    hideError();

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error(`API-förfrågan misslyckades (${response.status}).`);
        }

        const data = await response.json();

        if (!data.products || !Array.isArray(data.products)) {
            throw new Error("API-svaret innehöll ingen giltig produktlista.");
        }

        state.products = data.products;
        populateCategoryFilter(state.products);
        renderProducts();
    } catch (error) {
        console.error("Kunde inte hämta produkter:", error);
        showError("Det gick inte att hämta produkterna. Kontrollera din internetanslutning och försök igen.");
    } finally {
        showLoading(false);
    }
}

/* =========================
   State och produktbearbetning
========================= */

function getVisibleProducts() {
    // filter() skapar en ny array. Originalarrayen state.products ändras inte.
    let visibleProducts = state.products.filter(product => {
        return state.selectedCategory === "all" ||
            product.category === state.selectedCategory;
    });

    // sort() muterar arrayen, därför sorterar vi en kopia.
    visibleProducts = [...visibleProducts];

    switch (state.sortOrder) {
        case "price-asc":
            visibleProducts.sort((a, b) => a.price - b.price);
            break;
        case "price-desc":
            visibleProducts.sort((a, b) => b.price - a.price);
            break;
        case "title-asc":
            visibleProducts.sort((a, b) =>
                a.title.localeCompare(b.title, "sv")
            );
            break;
        case "title-desc":
            visibleProducts.sort((a, b) =>
                b.title.localeCompare(a.title, "sv")
            );
            break;
        default:
            break;
    }

    return visibleProducts;
}

function populateCategoryFilter(products) {
    const categories = [...new Set(products.map(product => product.category))];

    elements.categoryFilter.replaceChildren();

    const allOption = document.createElement("option");
    allOption.value = "all";
    allOption.textContent = "Alla produkter";
    elements.categoryFilter.appendChild(allOption);

    categories.sort((a, b) => a.localeCompare(b, "sv"));

    categories.forEach(category => {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = formatCategory(category);
        elements.categoryFilter.appendChild(option);
    });
}

function formatCategory(category) {
    return category
        .split("-")
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
}

/* =========================
   Rendering: produkter
========================= */

function renderProducts() {
    const products = getVisibleProducts();
    elements.productList.replaceChildren();

    elements.productCount.textContent =
        `${products.length} ${products.length === 1 ? "produkt" : "produkter"}`;

    elements.emptyMessage.hidden = products.length > 0;

    products.forEach(product => {
        const card = document.createElement("article");
        card.className = "product-card";

        const imageWrap = document.createElement("div");
        imageWrap.className = "product-image-wrap";

        const image = document.createElement("img");
        image.src = product.thumbnail;
        image.alt = product.title;
        image.loading = "lazy";

        const info = document.createElement("div");
        info.className = "product-info";

        const title = document.createElement("h3");
        title.textContent = product.title;

        const category = document.createElement("p");
        category.className = "product-category";
        category.textContent = formatCategory(product.category);

        const price = document.createElement("span");
        price.className = "product-price";
        price.textContent = formatPrice(product.price);

        const addButton = document.createElement("button");
        addButton.className = "button button-primary";
        addButton.type = "button";
        addButton.textContent = "Lägg i varukorgen";
        addButton.addEventListener("click", () => addToCart(product.id));

        imageWrap.appendChild(image);
        info.append(title, category, price, addButton);
        card.append(imageWrap, info);
        elements.productList.appendChild(card);
    });
}

/* =========================
   State: varukorg
========================= */

function addToCart(productId) {
    const existingItem = state.cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        const product = state.products.find(item => item.id === productId);

        if (!product) return;

        state.cart.push({ ...product, quantity: 1 });
    }

    elements.cartMessage.textContent = "Produkten har lagts i varukorgen.";
    renderCart();
}

function increaseQuantity(productId) {
    const item = state.cart.find(product => product.id === productId);
    if (!item) return;

    item.quantity += 1;
    elements.cartMessage.textContent = "";
    renderCart();
}

function decreaseQuantity(productId) {
    const item = state.cart.find(product => product.id === productId);
    if (!item) return;

    item.quantity -= 1;

    if (item.quantity <= 0) {
        removeFromCart(productId);
        return;
    }

    elements.cartMessage.textContent = "";
    renderCart();
}

function removeFromCart(productId) {
    state.cart = state.cart.filter(item => item.id !== productId);
    elements.cartMessage.textContent = "Produkten har tagits bort.";
    renderCart();
}

function clearCart() {
    state.cart = [];
    elements.cartMessage.textContent = "Varukorgen har tömts.";
    renderCart();
}

function getCartTotal() {
    return state.cart.reduce((total, item) => {
        return total + item.price * item.quantity;
    }, 0);
}

/* =========================
   Rendering: varukorg
========================= */

function renderCart() {
    elements.cartItems.replaceChildren();

    const isCartEmpty = state.cart.length === 0;
    elements.emptyCartMessage.hidden = !isCartEmpty;

    state.cart.forEach(item => {
        const row = document.createElement("article");
        row.className = "cart-item";

        const image = document.createElement("img");
        image.className = "cart-item-image";
        image.src = item.thumbnail;
        image.alt = item.title;

        const details = document.createElement("div");
        details.className = "cart-item-details";

        const title = document.createElement("h3");
        title.textContent = item.title;

        const price = document.createElement("p");
        price.className = "cart-item-price";
        price.textContent = `${formatPrice(item.price)} per styck`;

        const controls = document.createElement("div");
        controls.className = "cart-item-controls";

        const decreaseButton = createQuantityButton("−", "Minska antal", () =>
            decreaseQuantity(item.id)
        );
        const quantity = document.createElement("span");
        quantity.className = "quantity-value";
        quantity.textContent = item.quantity;
        quantity.setAttribute("aria-label", `Antal: ${item.quantity}`);

        const increaseButton = createQuantityButton("+", "Öka antal", () =>
            increaseQuantity(item.id)
        );

        const removeButton = document.createElement("button");
        removeButton.className = "remove-button";
        removeButton.type = "button";
        removeButton.textContent = "Ta bort";
        removeButton.addEventListener("click", () => removeFromCart(item.id));

        controls.append(decreaseButton, quantity, increaseButton, removeButton);
        details.append(title, price, controls);
        row.append(image, details);
        elements.cartItems.appendChild(row);
    });

    const totalQuantity = state.cart.reduce((sum, item) => sum + item.quantity, 0);
    elements.cartCount.textContent = totalQuantity;
    elements.cartTotal.textContent = formatPrice(getCartTotal());
    elements.clearCart.disabled = isCartEmpty;
    elements.checkoutButton.disabled = isCartEmpty;
}

function createQuantityButton(text, label, onClick) {
    const button = document.createElement("button");
    button.className = "quantity-button";
    button.type = "button";
    button.textContent = text;
    button.setAttribute("aria-label", label);
    button.addEventListener("click", onClick);
    return button;
}

/* =========================
   Beställning och hjälpfunktioner
========================= */

function checkout() {
    if (state.cart.length === 0) {
        elements.cartMessage.textContent = "Din varukorg är tom. Lägg till en produkt innan du beställer.";
        return;
    }

    const total = formatPrice(getCartTotal());
    alert(`Tack för din beställning! Ditt köp på ${total} har gått igenom.`);
    state.cart = [];
    elements.cartMessage.textContent = "Tack för ditt köp! Varukorgen är nu tom.";
    renderCart();
}

function formatPrice(price) {
    return new Intl.NumberFormat("sv-SE", {
        style: "currency",
        currency: "USD"
    }).format(price);
}

function showLoading(isLoading) {
    elements.loadingMessage.hidden = !isLoading;
}

function showError(message) {
    elements.errorMessage.textContent = message;
    elements.errorMessage.hidden = false;
}

function hideError() {
    elements.errorMessage.hidden = true;
    elements.errorMessage.textContent = "";
}

/* =========================
   Händelser
========================= */

function setupEventListeners() {
    elements.categoryFilter.addEventListener("change", event => {
        state.selectedCategory = event.target.value;
        renderProducts();
    });

    elements.sortFilter.addEventListener("change", event => {
        state.sortOrder = event.target.value;
        renderProducts();
    });

    elements.resetFilters.addEventListener("click", () => {
        state.selectedCategory = "all";
        state.sortOrder = "default";
        elements.categoryFilter.value = "all";
        elements.sortFilter.value = "default";
        renderProducts();
    });

    elements.clearCart.addEventListener("click", clearCart);
    elements.checkoutButton.addEventListener("click", checkout);
}

/* =========================
   Starta applikationen
========================= */

function init() {
    setupEventListeners();
    renderCart();
    fetchProducts();
}

init();
