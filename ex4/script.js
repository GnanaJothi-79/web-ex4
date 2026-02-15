/* ---------------- CART ---------------- */
let cart = JSON.parse(localStorage.getItem("cart")) || [];

/* NAVIGATION */
function goHome(){
    window.location.href = "index.html";
}
function goToCart(){
    window.location.href = "cart.html";
}

/* ADD TO CART */
function addToCart(name, price, image){
    cart.push({ name, price, image });
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartCount();
    alert("Item added to cart");
}

/* UPDATE CART COUNT */
function updateCartCount(){
    let el = document.getElementById("cartCount");
    if(el) el.innerText = cart.length;
}
updateCartCount();
document.addEventListener("DOMContentLoaded", function(){
    loadCart();
});


/* LOAD CART PAGE */
function loadCart(){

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

/* REMOVE ITEM */
function removeItem(index){
    cart.splice(index, 1);
    localStorage.setItem("cart", JSON.stringify(cart));
    loadCart();
    updateCartCount();
}

/* GO TO CHECKOUT */
function goCheckout(){
    if(cart.length === 0){
        alert("Cart is empty");
        return;
    }
    window.location.href = "checkout.html";
}

/* ---------------- STEP CONTROL ---------------- */
let steps = document.querySelectorAll(".step");
let tabs = document.querySelectorAll(".steps span");
let progress = document.getElementById("progress");
let current = 0;
let checkoutData = {};

function showStep(i){
    steps.forEach(s => s.classList.remove("active"));
    tabs.forEach(t => t.classList.remove("active"));

    steps[i].classList.add("active");
    tabs[i].classList.add("active");

    progress.style.width = ((i+1)/steps.length)*100 + "%";
    current = i;
    if(i === 2) loadPaymentAmount();
}
function next(){ if(current < steps.length-1) showStep(current+1); }
function prev(){ if(current > 0) showStep(current-1); }


/* ---------------- COUNTRY CODE ---------------- */
const countryCodes = {
    IN: "+91",
    US: "+1",
    UK: "+44",
    CA: "+1",
    AU: "+61",
    DE: "+49",
    JP: "+81"
};

function updateCode(){
    let country = document.getElementById("country").value;
    document.getElementById("code").innerText = countryCodes[country] || "";
}


/* ---------------- SHIPPING VALIDATION ---------------- */
function validateShipping(){

    let name = val("name");
    let email = val("email");
    let country = val("country");
    let postal = val("postal");
    let phone = val("phone");

    /* EMAIL */
    let emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    document.getElementById("emailErr").innerText = emailValid ? "" : "Invalid email";

    /* POSTAL + PHONE */
    let postalValid = false;
    let phoneValid = false;

    switch(country){
        case "IN":
            postalValid = /^\d{6}$/.test(postal);
            phoneValid = /^[6-9]\d{9}$/.test(phone);
            break;

        case "US":
            postalValid = /^\d{5}$/.test(postal);
            phoneValid = /^\d{10}$/.test(phone);
            break;

        case "UK":
            postalValid = /^[A-Z0-9 ]{5,8}$/i.test(postal);
            phoneValid = /^\d{10,11}$/.test(phone);
            break;

        case "CA":
            postalValid = /^[A-Z]\d[A-Z] \d[A-Z]\d$/i.test(postal);
            phoneValid = /^\d{10}$/.test(phone);
            break;

        case "AU":
            postalValid = /^\d{4}$/.test(postal);
            phoneValid = /^\d{9}$/.test(phone);
            break;

        case "DE":
            postalValid = /^\d{5}$/.test(postal);
            phoneValid = /^\d{10,11}$/.test(phone);
            break;

        case "JP":
            postalValid = /^\d{7}$/.test(postal);
            phoneValid = /^\d{10,11}$/.test(phone);
            break;
    }

    document.getElementById("postalErr").innerText = postalValid ? "" : "Invalid postal code";
    document.getElementById("phoneError").innerText = phoneValid ? "" : "Invalid phone number";

    if(name && emailValid && postalValid && phoneValid){
        checkoutData.shipping = {
            name,
            email,
            phone: countryCodes[country] + " " + phone
        };
        next();
    }
}


/* ---------------- BILLING ---------------- */
function validateBilling(){
    let fields = ["doorno","street","city","district","state"];

    for(let f of fields){
        if(!val(f)){
            alert("Please fill all billing fields");
            return;
        }
    }

    checkoutData.billing = Object.fromEntries(fields.map(f => [f,val(f)]));
    next();
}


/* ---------------- PAYMENT ---------------- */
function validatePayment(){

    let bank = val("bank");
    let card = val("card").replace(/\s+/g,"");
    let exp = val("expiry");

    let bankValid = bank !== "";
    let cardValid = luhn(card);
    let expValid = checkExpiry(exp);

    document.getElementById("bankErr").innerText = bankValid ? "" : "Select bank";
    document.getElementById("cardErr").innerText = cardValid ? "" : "Invalid card number";
    document.getElementById("expErr").innerText = expValid ? "" : "Card expired";

    if(bankValid && cardValid && expValid){
        checkoutData.payment = { bank, card };
        renderSummary();
        next();
    }
}
function loadPaymentAmount(){
    let total = cart.reduce((s,i)=>s+i.price,0);
    let el = document.getElementById("payAmount");
    if(el) el.innerText = total;
}



/* ---------------- LUHN ALGORITHM ---------------- */
function luhn(num){
    if(!/^\d+$/.test(num)) return false;

    let sum=0,alt=false;
    for(let i=num.length-1;i>=0;i--){
        let n=parseInt(num[i]);
        if(alt){ n*=2; if(n>9) n-=9; }
        sum+=n;
        alt=!alt;
    }
    return sum%10===0;
}


/* ---------------- EXPIRY DATE ---------------- */
function checkExpiry(e){
    let parts=e.split("/");
    if(parts.length!==2) return false;

    let month=parseInt(parts[0]);
    let year=parseInt(parts[1]);

    if(month<1||month>12) return false;

    let now=new Date();
    let exp=new Date(year,month);

    return exp>now;
}


/* ---------------- SUMMARY ---------------- */
function renderSummary(){

    let summary = document.getElementById("summary");

    /* PRODUCT LIST */
    let itemsHTML = "";
    let itemTotal = 0;

    cart.forEach(item=>{
        itemTotal += item.price;
        itemsHTML += `
        <div style="display:flex;justify-content:space-between;margin:6px 0;">
            <span>${item.name}</span>
            <span>₹${item.price}</span>
        </div>`;
    });

    /* PRICE CALCULATION */
    let delivery = itemTotal > 1000 ? 0 : 80;
    let tax = Math.round(itemTotal * 0.05); // 5% GST
    let discount = itemTotal > 3000 ? 200 : 0;
    let grandTotal = itemTotal + delivery + tax - discount;

    summary.innerHTML = `
    <h3>Order Review</h3>

    <h4> Products</h4>
    ${itemsHTML}
    <hr>

    <h4> Shipping Address</h4>
    ${checkoutData.shipping.name}<br>
    Phone: ${checkoutData.shipping.phone}<br>
    ${checkoutData.billing.doorno}, ${checkoutData.billing.street}<br>
    ${checkoutData.billing.city}, ${checkoutData.billing.district}<br>
    ${checkoutData.billing.state}
    <hr>

    <h4> Payment Method</h4>
    Bank: ${checkoutData.payment.bank}<br>
    Card: **** **** **** ${checkoutData.payment.card.slice(-4)}
    <hr>

    <h4> Price Details</h4>
    <div style="display:flex;justify-content:space-between;">
        <span>Items Total</span>
        <span>₹${itemTotal}</span>
    </div>

    <div style="display:flex;justify-content:space-between;">
        <span>Delivery Charges</span>
        <span>${delivery==0?"FREE":"₹"+delivery}</span>
    </div>

    <div style="display:flex;justify-content:space-between;">
        <span>GST (5%)</span>
        <span>₹${tax}</span>
    </div>

    <div style="display:flex;justify-content:space-between;color:green;">
        <span>Discount</span>
        <span>- ₹${discount}</span>
    </div>

    <hr>

    <div style="display:flex;justify-content:space-between;font-size:18px;font-weight:bold;">
        <span>Grand Total</span>
        <span>₹${grandTotal}</span>
    </div>
    `;
}



/* ---------------- PLACE ORDER ---------------- */
function placeOrder(){
    alert("Order Placed Successfully ");
    localStorage.clear();
    window.location.href="index.html";
}


/* ---------------- HELPER ---------------- */
function val(id){
    return document.getElementById(id).value.trim();
}

/* auto load country code */
window.onload = updateCode;
