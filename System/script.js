const products = [
    { id: 'M1', name: '1pc Porkchop Meal', price: 110.00, cat: 'meals', placeholder: 'Porkchop Meal' },
    { id: 'M2', name: 'Chicken Adobo', price: 125.00, cat: 'meals', placeholder: 'Chicken Adobo' },
    { id: 'B1', name: 'Cheeseburger', price: 85.00, cat: 'burgers', placeholder: 'Burger' },
    { id: 'B2', name: 'Double Patty', price: 145.00, cat: 'burgers', placeholder: 'Double Patty' },
    { id: 'S1', name: 'French Fries', price: 55.00, cat: 'sides', placeholder: 'Fries' },
    { id: 'S2', name: 'Extra Rice', price: 20.00, cat: 'sides', placeholder: 'Rice' },
    { id: 'D1', name: 'Iced Tea', price: 40.00, cat: 'drinks', placeholder: 'Iced Tea' },
    { id: 'D2', name: 'Soda', price: 35.00, cat: 'drinks', placeholder: 'Soda' },
    { id: 'L1', name: 'Leche Flan', price: 60.00, cat: 'dessert', placeholder: 'Leche Flan' },
];

let currentCart = [];
let currentCategory = 'all';

function renderMenu(activeCategory = 'all', searchQuery = '') {
    const grid = document.getElementById('menu-grid');
    grid.innerHTML = '';

    const filteredProducts = products.filter(p => {
        const matchesCategory = activeCategory === 'all' || p.cat === activeCategory;
        const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.id.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    if (filteredProducts.length === 0) {
        grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: #888;">No items found matching your search.</div>`;
        return;
    }

    filteredProducts.forEach(p => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.onclick = () => addItemToCart(p.id);
        card.innerHTML = `
                    <div class="item-placeholder"><span>[ ${p.placeholder} ]</span></div>
                    <div style="font-weight: bold;">${p.name}</div>
                    <small style="color:#666">${p.id}</small>
                    <span class="price">₱${p.price.toFixed(2)}</span>
                `;
        grid.appendChild(card);
    });
}

function handleSearch() {
    const query = document.getElementById('food-search').value;
    renderMenu(currentCategory, query);
}

function filterMenu(categoryName) {
    currentCategory = categoryName;
    document.querySelectorAll('.cat-btn').forEach(btn => btn.classList.remove('active'));
    event.currentTarget.classList.add('active');

    document.getElementById('food-search').value = '';
    renderMenu(categoryName);
}

function addItemToCart(productId) {
    const product = products.find(p => p.id === productId);

    const existingItem = currentCart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.qty += 1;
    } else {
        currentCart.push({ ...product, qty: 1 });
    }

    updateCartInterface();
}

function showAlert(title, message) {
    const overlay = document.getElementById('modal-overlay');
    const modal = document.getElementById('notice-modal');

    document.getElementById('alert-title').innerText = title;
    document.getElementById('alert-message').innerText = message;

    overlay.style.display = 'flex';
    modal.style.display = 'block';

    modal.style.animation = 'none';
    modal.offsetHeight;
    modal.style.animation = null;
}

function closeAlert() {
    document.getElementById('modal-overlay').style.display = 'none';
    document.getElementById('alert-modal').style.display = 'none';
}

function clearOrder() {
    if (currentCart.length === 0) return;

    document.getElementById('modal-overlay').style.display = 'flex';
    document.getElementById('confirm-clear-modal').style.display = 'block';

    document.getElementById('alert-modal').style.display = 'none';
    document.getElementById('discount-modal').style.display = 'none';
    document.getElementById('complete-modal').style.display = 'none';
}

function closeClearModal(confirmed) {
    document.getElementById('modal-overlay').style.display = 'none';
    document.getElementById('confirm-clear-modal').style.display = 'none';

    if (confirmed) {
        currentCart = [];
        updateCartInterface();
        showAlert("SYSTEM", "The tray has been cleared successfully.");
    }
}

function removeCartItem(cartItemId) {
    const index = currentCart.findIndex(item => item.cartItemId === cartItemId);
    if (index > -1) {
        currentCart.splice(index, 1);
    }
    updateCartInterface();
}

function changeCartQty(productId, adjustment) {
    const item = currentCart.find(i => i.id === productId);
    if (item) {
        item.qty += adjustment;
        if (item.qty <= 0) {
            currentCart = currentCart.filter(i => i.id !== productId);
        }
        updateCartInterface();
    }
}

function removeItemWithAnimation(productId, element) {
    element.classList.add('slide-out-left');

    setTimeout(() => {
        currentCart = currentCart.filter(item => item.id !== productId);
        updateCartInterface();
    }, 300);
}

let isDragging = false;
let startX = 0;
let currentTranslate = 0;
let activeElement = null;

function updateCartInterface() {
    const list = document.getElementById('cart-list');

    if (currentCart.length === 0) {
        list.innerHTML = `<div style="text-align: center; color: #888; margin-top: 60px;">No items selected</div>`;
    } else {
        list.innerHTML = currentCart.map(item => `
            <div class="cart-item" 
                 onmousedown="startSlide(event, '${item.id}')"
                 ontouchstart="startSlide(event, '${item.id}')">
                <div class="qty-row">
                    <div class="qty-controls">
                        <button class="qty-btn minus" onclick="event.stopPropagation(); changeCartQty('${item.id}', -1)">-</button>
                        <span class="qty-number">${item.qty}</span>
                        <button class="qty-btn plus" onclick="event.stopPropagation(); changeCartQty('${item.id}', 1)">+</button>
                    </div>
                    <div class="item-details">
                        <div style="font-weight: bold;">${item.name}</div>
                        <small>${item.id}</small>
                    </div>
                </div>
                <div class="item-total">
                    ₱${(item.price * item.qty).toFixed(2)}
                </div>
            </div>
        `).join('');
    }
    updateCalculations();
}

function startSlide(e, id) {
    isDragging = true;
    activeElement = e.currentTarget;
    startX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;

    window.addEventListener('mousemove', onSlide);
    window.addEventListener('mouseup', endSlide);
    window.addEventListener('touchmove', onSlide);
    window.addEventListener('touchend', endSlide);
}

function onSlide(e) {
    if (!isDragging || !activeElement) return;

    const currentX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
    const diff = currentX - startX;

    if (diff < 0) {
        currentTranslate = diff;
        activeElement.style.transform = `translateX(${diff}px)`;
    }
}

function endSlide() {
    if (!isDragging) return;

    if (currentTranslate < -150) {
        const idToRemove = activeElement.querySelector('small').innerText;
        activeElement.classList.add('slide-out-animation');

        setTimeout(() => {
            currentCart = currentCart.filter(item => item.id !== idToRemove);
            updateCartInterface();
        }, 300);
    } else {
        activeElement.style.transition = "transform 0.3s ease";
        activeElement.style.transform = `translateX(0px)`;
    }

    isDragging = false;
    currentTranslate = 0;

    window.removeEventListener('mousemove', onSlide);
    window.removeEventListener('mouseup', endSlide);
}

function updateCalculations() {
    const subtotal = currentCart.reduce((acc, item) => acc + (item.price * item.qty), 0);
    const vat = subtotal * 0.12;
    let finalTotal = subtotal + vat;

    if (document.getElementById('pwd-check').checked) {
        finalTotal *= 0.80;
    }

    document.getElementById('subtotal').innerText = `₱${subtotal.toFixed(2)}`;
    document.getElementById('tax').innerText = `₱${vat.toFixed(2)}`;
    document.getElementById('grand-total').innerText = `₱${finalTotal.toFixed(2)}`;
}

setInterval(() => {
    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true });
    document.getElementById('terminal-clock').innerText = timeString;
}, 1000);

renderMenu();

function updateCalculations() {
    const subtotal = currentCart.reduce((acc, item) => acc + (item.price * item.qty), 0);
    const vat = subtotal * 0.12;
    let finalTotal = subtotal + vat;

    if (document.getElementById('pwd-check').checked) {
        finalTotal *= 0.80;
    }

    document.getElementById('subtotal').innerText = `₱${subtotal.toFixed(2)}`;
    document.getElementById('tax').innerText = `₱${vat.toFixed(2)}`;
    document.getElementById('grand-total').innerText = `₱${finalTotal.toFixed(2)}`;
}

function handleDiscountClick() {
    const checkbox = document.getElementById('pwd-check');
    const overlay = document.getElementById('modal-overlay');
    const discModal = document.getElementById('discount-modal');

    if (checkbox.checked) {
        overlay.style.display = 'flex';
        discModal.style.display = 'block';
    } else {
        updateCalculations();
    }
}

function handleDiscountClick() {
    const checkbox = document.getElementById('pwd-check');
    const overlay = document.getElementById('modal-overlay');
    const discModal = document.getElementById('discount-modal');

    if (checkbox.checked) {
        overlay.style.display = 'flex';
        discModal.style.display = 'block';
    } else {
        updateCalculations();
    }
}

function processOrder() {
    if (currentCart.length === 0) {

        document.getElementById('modal-overlay').style.display = 'flex';
        document.getElementById('notice-modal').style.display = 'block';

        document.getElementById('discount-modal').style.display = 'none';
        document.getElementById('complete-modal').style.display = 'none';
        return;
    }

    const orderNum = Math.floor(1000 + Math.random() * 9000);
    document.getElementById('modal-order-id').innerText = `#${orderNum}`;
    document.getElementById('modal-overlay').style.display = 'flex';
    document.getElementById('complete-modal').style.display = 'block';
}

function closeNotice() {
    const overlay = document.getElementById('modal-overlay');
    const modal = document.getElementById('notice-modal');

    // Smooth hide
    overlay.style.opacity = '0';
    setTimeout(() => {
        overlay.style.display = 'none';
        modal.style.display = 'none';
        overlay.style.opacity = '1';
    }, 300);
}

function closeModal(type, confirmed) {
    document.getElementById('modal-overlay').style.display = 'none';
    document.getElementById('discount-modal').style.display = 'none';
    document.getElementById('complete-modal').style.display = 'none';

    if (type === 'discount') {
        if (!confirmed) { document.getElementById('pwd-check').checked = false; }
        updateCalculations();
    }
    else if (type === 'complete' && confirmed) {
    // Show a themed alert instead of the grey browser one
    showAlert("ORDER SENT", "Order has been queued. Please advise the customer to wait for preparation.");
    
    currentCart = [];
    document.getElementById('pwd-check').checked = false;
    updateCartInterface();
}
}