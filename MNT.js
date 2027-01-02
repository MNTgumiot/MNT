const RATING_API_URL = "https://script.google.com/macros/s/AKfycbwVv6SF0R0TV7lByvt6-KYGG9MMRoKtyTxGdFvwdXhAQOKGQrJbubElWHdY5d5HluwR/exec";
let cart = [];
    function openProduct(name,image){
        document.getElementById("productTitle").innerText = name;
        document.getElementById("productImage").src = image;
        document.getElementById("productModal").style.display = "block";
    }
    
    function closeModal(){
        document.getElementById("productModal").style.display = "none";
    }
    
    window.onclick = function(event){

let productModal =
    document.getElementById("productModal");

let cartModal =
    document.getElementById("cartModal");

if(event.target == productModal){
    productModal.style.display = "none";
}

if(event.target == cartModal){
    cartModal.style.display = "none";
}
}
    function chooseSize(size, price){

        cart.push({
            product: document.getElementById("productTitle").innerText,
            size: size,
            price: price,
            image: document.getElementById("productImage").src
        });
        
        updateCartCount();

closeModal();

showMessage("הגומייה נוספה לסל הקניות 🎀");
}

function addAnother(){

document.getElementById("nextStep").style.display = "none";

closeModal();
}

function finishOrder(){

    localStorage.setItem("cart", JSON.stringify(cart));

    window.location.href = "payment.html";
}
function openCart(){

let html = "";
let total = 0;

if(cart.length === 0){

    html = `
        <h3 style="color:#888;">
            אין פריטים בסל
        </h3>
    `;

    document.getElementById("paymentBtn").style.display = "none";
}
else{

    document.getElementById("paymentBtn").style.display = "block";

    for(let i = 0; i < cart.length; i++){

        let item = cart[i];

        total += item.price;

        html += `
        <div style="
        border:1px solid #ddd;
        border-radius:12px;
        padding:8px;
        margin-bottom:15px;
        width:350px;
        margin-right:auto;
        margin-left:auto;
    ">
            <img src="${item.image}" width="120">

            <p style="font-size:28px; font-weight:bold;">
                ${item.product}
            </p>

            <p style="font-size:24px;">
                מידה: ${item.size}
            </p>

            <p style="font-size:24px;">
                ${item.price} ₪
            </p>
            <button onclick="removeFromCart(${i})"
        class="remove-btn">
    הסר מהסל
</button>

        </div>
        `;
    }

    html += `
    <h3 style="
        margin-top:20px;
        font-size:32px;
        font-weight:bold;
        color:#d59d53;
    ">
        סה"כ לתשלום: ${total} ₪
    </h3>
`;
}

document.getElementById("cartItems").innerHTML = html;
document.getElementById("cartModal").style.display = "block";
}


function closeCart(){
document.getElementById("cartModal").style.display="none";
}

function goToPayment(){

if(cart.length === 0){

    showMessage("אין פריטים בסל");

    return;
}

localStorage.setItem("cart", JSON.stringify(cart));

window.location.href = "payment.html";
}
function showMessage(text){

let box = document.getElementById("messageBox");

document.getElementById("messageText").innerText = text;

box.style.display = "block";

setTimeout(function(){

    box.style.display = "none";
},3000);
}
function removeFromCart(index){
    cart.splice(index,1);
    updateCartCount();
    openCart();
    showMessage("המוצר הוסר מהסל");
}
function updateCartCount(){
    document.getElementById("cartCount").innerText = cart.length;
}
window.onload = function(){
    updateCartCount();
}
document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll(".card:not(.sold-out)").forEach(card => {
        if (card.querySelector(".product-rating")) return;

        const name = card.querySelector("h3");
        if (!name) return;

        const rating = document.createElement("div");
        rating.className = "product-rating";
        rating.dataset.product = name.textContent.trim();

        for (let i = 1; i <= 5; i++) {
            const star = document.createElement("button");
            star.type = "button";
            star.textContent = "☆";
            star.setAttribute("aria-label", "כוכב " + i);
            rating.appendChild(star);
        }

        card.appendChild(rating);
    });
});
document.addEventListener("DOMContentLoaded", function () {

    document.querySelectorAll(".product-rating").forEach(box => {

        const stars = Array.from(box.querySelectorAll("button"));
        let selectedRating = 0;

        function paintStars(rating) {
            stars.forEach((star, index) => {
                star.textContent = index < rating ? "★" : "☆";
            });
        }

        stars.forEach((star, index) => {

            star.addEventListener("mouseenter", () => {
                paintStars(index + 1);
            });

            star.addEventListener("focus", () => {
                paintStars(index + 1);
            });

            star.addEventListener("click", (event) => {
                event.stopPropagation();
                selectedRating = index + 1;
                fetch(RATING_API_URL, {
    method: "POST",
    mode: "no-cors",
    headers: {
        "Content-Type": "text/plain;charset=utf-8"
    },
    body: JSON.stringify({
        type: "rating",
        product: box.dataset.product,
        rating: selectedRating
    })
});
                paintStars(selectedRating);
                showMessage("תודה על הדירוג! ⭐");
            });
        });

        box.addEventListener("mouseleave", () => {
            paintStars(selectedRating);
        });

        box.addEventListener("focusout", (event) => {
            if (!box.contains(event.relatedTarget)) {
                paintStars(selectedRating);
            }
        });

    });

});
function showRatings(ratings) {
    document.querySelectorAll(".product-rating").forEach(box => {
        const product = box.dataset.product;
        const data = ratings[product];

        let averageBox = box.parentElement.querySelector(".rating-average");

        if (!averageBox) {
            averageBox = document.createElement("div");
            averageBox.className = "rating-average";
            box.insertAdjacentElement("afterend", averageBox);
        }

        if (!data || !data.count) {
            averageBox.textContent = "עדיין אין דירוגים";
            return;
        }

        const average = Number(data.average);

        averageBox.textContent =
            "⭐ " + average.toFixed(1) +
            " (" + data.count + " דירוגים)";
    });
}

function loadRatings() {
    const oldScript = document.getElementById("ratingsLoader");

    if (oldScript) oldScript.remove();

    const script = document.createElement("script");
    script.id = "ratingsLoader";
    script.src =
        RATING_API_URL +
        "?callback=showRatings&t=" + Date.now();

    script.onerror = function() {
        console.error("לא ניתן לטעון את הדירוגים");
    };

    document.body.appendChild(script);
}

document.addEventListener("DOMContentLoaded", function() {
    loadRatings();
});

