let cart = JSON.parse(localStorage.getItem("cart")) || [];

function addToCart(name, price, image) {
    cart.push({ name, price, image });
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartCount();
    alert("Item added to cart");
}

function updateCartCount() {
    let countEl = document.getElementById("cartCount");
    if (countEl) countEl.innerText = cart.length;
}

function goToCart() {
    window.location.href = "cart.html";
}
function goHome() {
    window.location.href = "index.html";
}

function loadCart() {
    let cartItemsDiv = document.getElementById("cartItems");
    let totalEl = document.getElementById("total");
    if (!cartItemsDiv || !totalEl) return;
    cartItemsDiv.innerHTML = "";
    let total = 0;
    cart.forEach((item, index) => {
        total += item.price;
        cartItemsDiv.innerHTML += `
            <div class="cart-item">
                <span class="remove-btn" onclick="removeItem(${index})">×</span>
                <img src="${item.image}" alt="${item.name}">
                <div class="cart-details">
                    <h4>${item.name}</h4>
                    <p>₹${item.price}</p>
                </div>
            </div>
        `;
    });

    totalEl.innerText = total;
}

function removeItem(index) {
    cart.splice(index, 1);
    localStorage.setItem("cart", JSON.stringify(cart));
    loadCart();
    updateCartCount();
}

function goCheckout() {
    if (cart.length === 0) {
        alert("Cart is empty");
        return;
    }
    window.location.href = "checkout.html";
}

let steps = document.querySelectorAll(".step");
let progressSteps = document.querySelectorAll(".steps span");
let currentStep = 0;
let checkoutData = {};
function showStep(index) {
    steps.forEach(step => step.classList.remove("active"));
    progressSteps.forEach(p => p.classList.remove("active"));

    steps[index].classList.add("active");
    progressSteps[index].classList.add("active");
    currentStep = index;
}
function prev() {
    if (currentStep > 0) showStep(currentStep - 1);
}
function next() {
    if (currentStep < steps.length - 1) showStep(currentStep + 1);
}

function validateShipping() {
    let name = document.getElementById("name").value.trim();
    let country = document.getElementById("country").value;
    let postal = document.getElementById("postal").value.trim();
    let phone = document.getElementById("phone").value.trim();

    let postalErr = document.getElementById("postalErr");
    let phoneErr = document.getElementById("phoneErr");

    let postalValid = false;
    let phoneValid = false;

    if (country === "IN") {
        postalValid = /^[0-9]{6}$/.test(postal);
        phoneValid = /^[6-9][0-9]{9}$/.test(phone);

    } else if (country === "US") {
        postalValid = /^[0-9]{5}$/.test(postal);
        phoneValid = /^[2-9][0-9]{9}$/.test(phone);

    } else if (country === "UK") {
        postalValid = /^[A-Z0-9 ]{5,8}$/i.test(postal);
        phoneValid = /^[0-9]{10,11}$/.test(phone);

    } else if (country === "CA") {
        postalValid = /^[A-Z][0-9][A-Z] [0-9][A-Z][0-9]$/i.test(postal);
        phoneValid = /^[2-9][0-9]{9}$/.test(phone);

    } else if (country === "AU") {
        postalValid = /^[0-9]{4}$/.test(postal);
        phoneValid = /^[0-9]{9}$/.test(phone);

    } else if (country === "DE") {
        postalValid = /^[0-9]{5}$/.test(postal);
        phoneValid = /^[0-9]{10,11}$/.test(phone);

    } else if (country === "JP") {
        postalValid = /^[0-9]{7}$/.test(postal);
        phoneValid = /^[0-9]{10,11}$/.test(phone);
    }

    postalErr.innerText = postalValid ? "" : "Invalid postal code";
    phoneErr.innerText = phoneValid ? "" : "Invalid phone number";

    if (!name) {
        alert("Enter name");
        return;
    }

    if (!country) {
        alert("Select country");
        return;
    }

    if (postalValid && phoneValid) {
        checkoutData.shipping = { name, country, postal, phone };
        next();
    }
}


function validateBilling() {
    let doorno = document.getElementById("doorno").value.trim();
    let street = document.getElementById("street").value.trim();
    let city = document.getElementById("city").value.trim();
    let district = document.getElementById("district").value.trim();
    let state = document.getElementById("state").value.trim();
    if (!doorno || !street || !city || !district || !state) {
        alert("Please fill all billing address fields");
        return;
    }
    checkoutData.billing = {
        doorno,
        street,
        city,
        district,
        state
    };

    next();
}

function validatePayment() {
    let card = document.getElementById("card").value.replace(/\s+/g, "");
    let expiry = document.getElementById("expiry").value.trim();
    let cardErr = document.getElementById("cardErr");
    let expErr = document.getElementById("expErr");
    let cardValid = luhnCheck(card);
    let expiryValid = checkExpiry(expiry);
    cardErr.innerText = cardValid ? "" : "Invalid card number";
    expErr.innerText = expiryValid ? "" : "Card expired";
    if (cardValid && expiryValid) {
        checkoutData.payment = card;
        renderSummary();
        next();
    }
}

function luhnCheck(num) {
    if (!/^\d+$/.test(num)) return false;

    let sum = 0, alternate = false;
    for (let i = num.length - 1; i >= 0; i--) {
        let n = parseInt(num[i]);
        if (alternate) {
            n *= 2;
            if (n > 9) n -= 9;
        }
        sum += n;
        alternate = !alternate;
    }
    return sum % 10 === 0;
}

function checkExpiry(exp) {
    let parts = exp.split("/");
    if (parts.length !== 2) return false;

    let month = parseInt(parts[0]);
    let year = parseInt(parts[1]);
    if (month < 1 || month > 12) return false;

    let now = new Date();
    let expDate = new Date(year, month);
    return expDate > now;
}

function renderSummary() {
    let summary = document.getElementById("summary");
    if (!summary) return;

    let total = cart.reduce((sum, item) => sum + item.price, 0);

    summary.innerHTML = `
        <h4>Items (${cart.length})</h4>
        ${cart.map(i => `<p>${i.name} - ₹${i.price}</p>`).join("")}
        <hr>
        <p><b>Name:</b> ${checkoutData.shipping.name}</p>
        <p><b>Billing Address:</b><br>
            ${checkoutData.billing.doorno}, ${checkoutData.billing.street}<br>
            ${checkoutData.billing.city}, ${checkoutData.billing.district}<br>
            ${checkoutData.billing.state}
        </p>
        <p><b>Total:</b> ₹${total}</p>
        <p><b>Payment:</b> Card ending ****${checkoutData.payment.slice(-4)}</p>
    `;
}

function placeOrder() {
    alert("Order placed successfully!");
    localStorage.clear();
    window.location.href = "index.html";
}

updateCartCount();
loadCart();
