// Initial Default Menu Items
const defaultMenuItems = [
  { id: 1, name: "Special Chicken Crown Pizza", category: "pizza", price: 1250, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=500&q=80" },
  { id: 2, name: "Chicken Zinger Burger", category: "fastfood", price: 550, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=80" },
  { id: 3, name: "Special Chicken Shawarma", category: "shawarma", price: 280, image: "https://images.unsplash.com/photo-1561651823-34feb02250e4?auto=format&fit=crop&w=500&q=80" },
  { id: 4, name: "Special Chicken Biryani", category: "biryani", price: 400, image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=500&q=80" },
  { id: 5, name: "Chicken Tikka Boti (Plate)", category: "tikka", price: 650, image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=500&q=80" }
];

// Initial Demo Admin Orders
const defaultOrders = [
  { id: "SAF-101", customer: "Ali (03001112223)", address: "House 12, Block A, B-17 Multi Gardens", items: "1x Crown Pizza", total: 1250, status: "Pending" },
  { id: "SAF-102", customer: "Usman (03112223334)", address: "Street 5, Sector B, B-17 Multi Gardens", items: "2x Chicken Shawarma", total: 560, status: "Dispatched" }
];

// App State
let menuItems = JSON.parse(localStorage.getItem('safa_menu')) || defaultMenuItems;
let orders = JSON.parse(localStorage.getItem('safa_orders')) || defaultOrders;
let cart = [];

// Initialize Page
document.addEventListener('DOMContentLoaded', () => {
  renderMenu(menuItems);
  renderOrders();
});

// Render Menu
function renderMenu(items) {
  const grid = document.getElementById('menu-grid');
  grid.innerHTML = '';
  items.forEach(item => {
    grid.innerHTML += `
      <div class="menu-card">
        <img src="${item.image}" alt="${item.name}">
        <div class="menu-card-info">
          <h4>${item.name}</h4>
          <div class="price">Rs. ${item.price}</div>
          <button class="add-cart-btn" onclick="addToCart(${item.id})">
            <i class="fa-solid fa-cart-plus"></i> Add to Cart
          </button>
        </div>
      </div>
    `;
  });
}

// Category Filter
function filterMenu(category) {
  document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
  event.target.classList.add('active');

  if (category === 'all') {
    renderMenu(menuItems);
  } else {
    const filtered = menuItems.filter(item => item.category === category);
    renderMenu(filtered);
  }
}

// Cart Logic
function addToCart(id) {
  const item = menuItems.find(prod => prod.id === id);
  const cartItem = cart.find(prod => prod.id === id);

  if (cartItem) {
    cartItem.quantity += 1;
  } else {
    cart.push({ ...item, quantity: 1 });
  }
  updateCartUI();
}

function updateCartUI() {
  const cartContainer = document.getElementById('cart-items');
  const cartCount = document.getElementById('cart-count');
  const cartTotal = document.getElementById('cart-total');

  cartContainer.innerHTML = '';
  let total = 0;
  let count = 0;

  cart.forEach(item => {
    total += item.price * item.quantity;
    count += item.quantity;
    cartContainer.innerHTML += `
      <div class="cart-item">
        <div>
          <strong>${item.name}</strong><br>
          <small>Rs. ${item.price} x ${item.quantity}</small>
        </div>
        <strong>Rs. ${item.price * item.quantity}</strong>
      </div>
    `;
  });

  cartCount.innerText = count;
  cartTotal.innerText = `Rs. ${total}`;
}

function toggleCart() {
  document.getElementById('cart-sidebar').classList.toggle('open');
}

// WhatsApp Order Integration with Address
function checkoutWhatsApp() {
  const name = document.getElementById('cust-name').value.trim();
  const phone = document.getElementById('cust-phone').value.trim();
  const address = document.getElementById('cust-address').value.trim();

  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  if (!name || !phone || !address) {
    alert("Please fill in your Name, Phone Number, and Delivery Address before ordering!");
    return;
  }

  const trackingID = "SAF-" + Math.floor(1000 + Math.random() * 9000);
  let orderText = `*NEW ORDER - SAFA CAFÉ B-17*%0A`;
  orderText += `*Order ID:* ${trackingID}%0A`;
  orderText += `*Customer:* ${name} (${phone})%0A`;
  orderText += `*Delivery Address:* ${address}%0A%0A`;
  orderText += `*Order Items:*%0A`;

  let total = 0;
  cart.forEach(item => {
    orderText += `• ${item.name} x${item.quantity} = Rs. ${item.price * item.quantity}%0A`;
    total += item.price * item.quantity;
  });

  orderText += `%0A*Total Amount:* Rs. ${total}%0A`;
  orderText += `Please confirm my order and send estimated delivery time!`;

  // Register Order in Admin Panel
  const newOrder = {
    id: trackingID,
    customer: `${name} (${phone})`,
    address: address,
    items: cart.map(i => `${i.quantity}x ${i.name}`).join(", "),
    total: total,
    status: "Pending"
  };

  orders.push(newOrder);
  localStorage.setItem('safa_orders', JSON.stringify(orders));
  renderOrders();

  // Inform Customer of their Tracking ID
  alert(`Your order has been generated!\nYour Tracking ID is: ${trackingID}\nSave this ID to check order status on the website.`);

  // WhatsApp Number (Replace with active number)
  const phoneNumber = "923001234567";
  window.open(`https://wa.me/${phoneNumber}?text=${orderText}`, '_blank');

  // Reset Cart Form
  cart = [];
  document.getElementById('cust-name').value = '';
  document.getElementById('cust-phone').value = '';
  document.getElementById('cust-address').value = '';
  updateCartUI();
  toggleCart();
}

// Track Order Status (Customer)
function checkOrderStatus() {
  const trackingInput = document.getElementById('track-id-input').value.trim().toUpperCase();
  const resultDiv = document.getElementById('track-result');

  if (!trackingInput) {
    resultDiv.innerHTML = `<span style="color: red;">Please enter a Tracking ID!</span>`;
    return;
  }

  const order = orders.find(o => o.id === trackingInput);

  if (order) {
    if (order.status === "Dispatched") {
      resultDiv.innerHTML = `<span style="color: var(--accent-green);"><i class="fa-solid fa-truck-fast"></i> Order ${order.id} HAS BEEN DISPATCHED! Your food is on its way to ${order.address}.</span>`;
      triggerNotification(`Order ${order.id} HAS BEEN DISPATCHED! Our rider is delivering to your address.`);
    } else {
      resultDiv.innerHTML = `<span style="color: orange;"><i class="fa-solid fa-clock"></i> Order ${order.id} status: ${order.status}. Kitchen is preparing your food!</span>`;
    }
  } else {
    resultDiv.innerHTML = `<span style="color: red;">Order ID not found. Please check your ID and try again.</span>`;
  }
}

// Admin Modal Management
function openAdminModal() {
  document.getElementById('admin-modal').classList.add('open');
}

function closeAdminModal() {
  document.getElementById('admin-modal').classList.remove('open');
}

// Add Item via Admin
function handleAddItem(event) {
  event.preventDefault();
  const name = document.getElementById('item-name').value;
  const price = Number(document.getElementById('item-price').value);
  const category = document.getElementById('item-category').value;
  const image = document.getElementById('item-image').value;

  const newItem = {
    id: Date.now(),
    name,
    category,
    price,
    image
  };

  menuItems.push(newItem);
  localStorage.setItem('safa_menu', JSON.stringify(menuItems));
  renderMenu(menuItems);
  
  document.getElementById('add-item-form').reset();
  alert("New item added to Safa Café menu!");
}

// Admin Order & Notification Trigger
function renderOrders() {
  const tableBody = document.getElementById('orders-list');
  tableBody.innerHTML = '';

  orders.forEach((order, index) => {
    tableBody.innerHTML += `
      <tr>
        <td><strong>${order.id}</strong></td>
        <td>${order.customer}</td>
        <td>${order.address}</td>
        <td>${order.items}</td>
        <td>Rs. ${order.total}</td>
        <td><strong style="color: ${order.status === 'Dispatched' ? 'var(--accent-green)' : 'orange'}">${order.status}</strong></td>
        <td>
          ${order.status === 'Pending' ? `<button onclick="dispatchOrder(${index})" style="background: var(--accent-green); color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; font-weight: bold;"><i class="fa-solid fa-truck-fast"></i> Dispatch</button>` : '<span style="color: var(--accent-green)">Dispatched</span>'}
        </td>
      </tr>
    `;
  });
}

function dispatchOrder(index) {
  orders[index].status = "Dispatched";
  localStorage.setItem('safa_orders', JSON.stringify(orders));
  renderOrders();

  // Show live notification on screen
  triggerNotification(`ORDER DISPATCHED! Order ${orders[index].id} for ${orders[index].customer} has left Safa Café.`);
}

function triggerNotification(message) {
  const banner = document.getElementById('notification-banner');
  document.getElementById('notif-message').innerText = message;
  banner.classList.remove('hidden');
}

function closeNotification() {
  document.getElementById('notification-banner').classList.add('hidden');
}