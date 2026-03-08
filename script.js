// Variables globales
let products = [];
let cart = JSON.parse(localStorage.getItem('cart')) || [];
const productsContainer = document.getElementById('products-container');
const cartCount = document.getElementById('cart-count');

// 1. Cargar productos desde la API
async function fetchProducts() {
    try {
        const response = await fetch('https://fakestoreapi.com/products');
        products = await response.json();
        displayProducts(products);
    } catch (error) {
        console.error("Error cargando productos:", error);
    }
}

// 2. Mostrar productos en el HTML
function displayProducts(items) {
    productsContainer.innerHTML = '';
    items.forEach(product => {
        productsContainer.innerHTML += `
            <div class="col-md-4 col-lg-3 mb-4">
                <div class="card h-100 p-2">
                    <img src="${product.image}" class="card-img-top" alt="${product.title}">
                    <div class="card-body d-flex flex-column">
                        <h6 class="card-title text-truncate">${product.title}</h6>
                        <p class="fw-bold text-primary">$${product.price}</p>
                        <button class="btn btn-outline-primary mt-auto" onclick="showDetail(${product.id})">
                            Ver más 🛍️
                        </button>
                    </div>
                </div>
            </div>
        `;
    });
    updateCartUI();
}

// 3. Ver detalle del producto
function showDetail(id) {
    const product = products.find(p => p.id === id);
    const detailContent = document.getElementById('product-detail-content');
    detailContent.innerHTML = `
        <div class="modal-header">
            <h5 class="modal-title">${product.title}</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
        </div>
        <div class="modal-body text-center">
            <img src="${product.image}" class="img-fluid mb-3" style="max-height: 300px;">
            <p class="text-muted text-start">${product.description}</p>
            <h3 class="text-success">$${product.price}</h3>
        </div>
        <div class="modal-footer">
            <button class="btn btn-success w-100" onclick="addToCart(${product.id})">
                Agregar al carrito 🛒
            </button>
        </div>
    `;
    const modal = new bootstrap.Modal(document.getElementById('productModal'));
    modal.show();
}

// 4. Lógica del Carrito
function addToCart(id) {
    const product = products.find(p => p.id === id);
    const exists = cart.find(item => item.id === id);
    
    if (exists) {
        exists.quantity++;
    } else {
        cart.push({...product, quantity: 1});
    }
    
    saveAndUpdate();
    alert("¡Producto añadido! 🛒");
}

function saveAndUpdate() {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartUI();
}

function updateCartUI() {
    cartCount.innerText = cart.reduce((acc, item) => acc + item.quantity, 0);
    const cartList = document.getElementById('cart-items-list');
    const totalEl = document.getElementById('cart-total');
    
    cartList.innerHTML = '';
    let total = 0;

    cart.forEach(item => {
        total += item.price * item.quantity;
        cartList.innerHTML += `
            <div class="d-flex justify-content-between align-items-center mb-2">
                <div style="font-size: 0.9rem; width: 60%">${item.title} (x${item.quantity})</div>
                <div class="fw-bold">$${(item.price * item.quantity).toFixed(2)}</div>
                <button class="btn btn-sm btn-danger" onclick="removeFromCart(${item.id})">🗑️</button>
            </div>
        `;
    });
    totalEl.innerText = `$${total.toFixed(2)}`;
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveAndUpdate();
}

// 5. Checkout y Ticket PDF
function showCheckout() {
    if (cart.length === 0) return alert("El carrito está vacío");
    bootstrap.Modal.getInstance(document.getElementById('cartModal')).hide();
    new bootstrap.Modal(document.getElementById('checkoutModal')).show();
}

document.getElementById('payment-form').addEventListener('submit', function(e) {
    e.preventDefault();
    generateTicket();
});

function generateTicket() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({
        unit: 'mm',
        format: [80, 150] // Formato térmico 80mm
    });

    const name = document.getElementById('cust_name').value;
    const date = new Date().toLocaleString();
    let total = 0;

    doc.setFont("courier", "bold");
    doc.setFontSize(12);
    doc.text("STOREHEREDIASShopMaster", 40, 10, {align: 'center'});
    
    doc.setFont("courier", "normal");
    doc.setFontSize(8);
    doc.text("--------------------------------", 40, 15, {align: 'center'});
    doc.text(`Fecha: ${date}`, 5, 20);
    doc.text(`Cliente: ${name}`, 5, 25);
    doc.text("--------------------------------", 40, 30, {align: 'center'});

    let y = 35;
    cart.forEach(item => {
        const subtotal = item.price * item.quantity;
        total += subtotal;
        doc.text(`${item.title.substring(0, 20)}`, 5, y);
        doc.text(`x${item.quantity}   $${subtotal.toFixed(2)}`, 5, y + 4);
        y += 10;
    });

    doc.text("--------------------------------", 40, y, {align: 'center'});
    doc.setFontSize(10);
    doc.text(`TOTAL: $${total.toFixed(2)}`, 5, y + 7);
    doc.setFontSize(8);
    doc.text("¡Gracias por su compra!", 40, y + 15, {align: 'center'});

    doc.save(`Ticket_ShopMaster.pdf`);
    
    // Limpiar carrito
    cart = [];
    saveAndUpdate();
    location.reload();
}

// Iniciar app
fetchProducts();