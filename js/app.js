/* =====================================
   DATA PAKET KATERING
===================================== */

const products = [
    { id: 1, name: "Paket Nasi Box Hemat", category: "Box", price: 20000, emoji: "🍱", description: "Nasi, ayam goreng, sayur, sambal, dan kerupuk." },
    { id: 2, name: "Paket Nasi Box Premium", category: "Box", price: 30000, emoji: "🍗", description: "Nasi, ayam bakar, tumis sayur, buah, dan air mineral." },
    { id: 3, name: "Paket Nasi Box Spesial", category: "Box", price: 35000, emoji: "🍛", description: "Nasi, rendang, telur, sayur, sambal, dan kerupuk." },
    { id: 4, name: "Paket Katering Harian", category: "Harian", price: 25000, emoji: "🥘", description: "Menu makan siang lengkap dan bergizi." },
    { id: 5, name: "Paket Katering Sehat", category: "Harian", price: 28000, emoji: "🥗", description: "Nasi, lauk rendah minyak, sayuran, dan buah." },
    { id: 6, name: "Paket Prasmanan", category: "Acara", price: 50000, emoji: "🍽️", description: "Paket prasmanan lengkap untuk acara keluarga." },
    { id: 7, name: "Paket Acara Premium", category: "Acara", price: 65000, emoji: "🎉", description: "Pilihan menu premium untuk acara spesial." },
    { id: 8, name: "Paket Ayam Bakar", category: "Harian", price: 27000, emoji: "🍗", description: "Nasi, ayam bakar, lalapan, dan sambal." }
];

const DELIVERY_FEE = 5000;

const rupiah = value => new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
}).format(value);

const getCart = () => JSON.parse(localStorage.getItem("dapur_cart") || "[]");
const saveCart = cart => {
    localStorage.setItem("dapur_cart", JSON.stringify(cart));
    updateCartCount();
};
const getHistory = () => JSON.parse(localStorage.getItem("dapur_history") || "[]");

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
}

function updateCartCount() {
    const count = getCart().reduce((sum, item) => sum + item.qty, 0);
    const element = document.getElementById("cart-count");
    if (element) element.textContent = count;
}

function addToCart(id) {
    const cart = getCart();
    const item = cart.find(row => row.id === id);
    if (item) item.qty++;
    else cart.push({ id, qty: 1 });
    saveCart(cart);
    alert("Paket berhasil ditambahkan ke keranjang!");
}

function renderMenu(category = "Semua", search = "") {
    const container = document.getElementById("menu-list");
    if (!container) return;

    const filtered = products.filter(item => {
        const matchCategory = category === "Semua" || item.category === category;
        const matchSearch = item.name.toLowerCase().includes(search.toLowerCase());
        return matchCategory && matchSearch;
    });

    if (filtered.length === 0) {
        container.innerHTML = '<div class="empty-state">Paket tidak ditemukan.</div>';
        return;
    }

    container.innerHTML = filtered.map(item => `
        <article class="menu-card">
            <div class="food-art">${item.emoji}</div>
            <div class="menu-card-body">
                <span class="category-tag">${escapeHTML(item.category)}</span>
                <h3>${escapeHTML(item.name)}</h3>
                <p>${escapeHTML(item.description)}</p>
                <div class="menu-card-bottom">
                    <span class="price">${rupiah(item.price)} / porsi</span>
                    <button class="add-btn" data-add="${item.id}">+ Tambah</button>
                </div>
            </div>
        </article>
    `).join("");
}

function changeQty(id, amount) {
    let cart = getCart();
    const item = cart.find(row => row.id === id);
    if (!item) return;
    item.qty += amount;
    cart = cart.filter(row => row.qty > 0);
    saveCart(cart);
    renderCheckout();
}

function removeItem(id) {
    const cart = getCart().filter(row => row.id !== id);
    saveCart(cart);
    renderCheckout();
}

function calculateSubtotal() {
    return getCart().reduce((sum, row) => {
        const product = products.find(p => p.id === row.id);
        return sum + (product ? product.price * row.qty : 0);
    }, 0);
}

function calculateTotal() {
    const subtotal = calculateSubtotal();
    return subtotal > 0 ? subtotal + DELIVERY_FEE : 0;
}

function renderCheckout() {
    const container = document.getElementById("cart-items");
    if (!container) return;

    const cart = getCart();

    if (cart.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                🛒<br>Belum ada paket katering.<br>Silakan pilih paket terlebih dahulu.
            </div>`;
    } else {
        container.innerHTML = cart.map(row => {
            const product = products.find(p => p.id === row.id);
            if (!product) return "";
            return `
                <div class="cart-row">
                    <div>
                        <div class="cart-name">${product.emoji} ${escapeHTML(product.name)}</div>
                        <div class="cart-price">${rupiah(product.price)} / porsi</div>
                        <button class="remove-btn" data-remove="${product.id}">Hapus</button>
                    </div>
                    <div class="qty-control">
                        <button data-minus="${product.id}" aria-label="Kurangi porsi">−</button>
                        <strong>${row.qty}</strong>
                        <button data-plus="${product.id}" aria-label="Tambah porsi">+</button>
                    </div>
                </div>`;
        }).join("");
    }

    const subtotal = calculateSubtotal();
    const fee = subtotal > 0 ? DELIVERY_FEE : 0;
    document.getElementById("subtotal").textContent = rupiah(subtotal);
    document.getElementById("delivery-fee").textContent = rupiah(fee);
    document.getElementById("grand-total").textContent = rupiah(subtotal + fee);
    calculateChange();
}

function updatePaymentInfo() {
    const payment = document.getElementById("payment-method").value;
    document.getElementById("transfer-info").hidden = payment !== "Transfer";
    document.getElementById("cash-info").hidden = payment !== "Tunai";
    document.getElementById("cash-amount").value = "";
    document.getElementById("change-info").textContent = "";
}

function calculateChange() {
    const cashInput = document.getElementById("cash-amount");
    if (!cashInput) return;

    const result = document.getElementById("change-info");
    const cash = Number(cashInput.value);
    const total = calculateTotal();

    if (!cashInput.value) {
        result.textContent = "";
        result.className = "";
        return;
    }

    if (cash < total) {
        result.textContent = "Uang masih kurang: " + rupiah(total - cash);
        result.className = "error";
    } else {
        result.textContent = "Kembalian pelanggan: " + rupiah(cash - total);
        result.className = "";
    }
}

function completeOrder(event) {
    event.preventDefault();

    const error = document.getElementById("form-error");
    const cart = getCart();

    const name = document.getElementById("customer-name").value.trim();
    const phone = document.getElementById("customer-phone").value.trim();
    const address = document.getElementById("customer-address").value.trim();
    const date = document.getElementById("delivery-date").value;
    const time = document.getElementById("delivery-time").value;
    const payment = document.getElementById("payment-method").value;
    const notes = document.getElementById("notes").value.trim();

    const showError = message => { error.textContent = message; };
    error.textContent = "";

    if (cart.length === 0) return showError("Keranjang masih kosong!");
    if (name.length < 2) return showError("Masukkan nama pelanggan dengan benar!");
    if (!/^[0-9]{10,15}$/.test(phone)) return showError("Nomor WhatsApp harus terdiri dari 10-15 angka!");
    if (!address || !date || !time || !payment) return showError("Lengkapi semua data pemesanan!");

    const selectedDate = new Date(date + "T00:00:00");
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (selectedDate < today) return showError("Tanggal pengiriman tidak boleh di masa lalu!");

    const items = cart.map(row => {
        const product = products.find(p => p.id === row.id);
        return { id: product.id, name: product.name, price: product.price, qty: row.qty };
    });

    const subtotal = calculateSubtotal();
    const total = calculateTotal();
    let cashPaid = 0;
    let change = 0;

    if (payment === "Tunai") {
        cashPaid = Number(document.getElementById("cash-amount").value);
        if (!cashPaid || cashPaid < total) return showError("Uang tunai tidak mencukupi!");
        change = cashPaid - total;
    }

    const transaction = {
        id: "DK" + Date.now().toString().slice(-8),
        date: new Date().toLocaleString("id-ID"),
        customer: name,
        phone,
        address,
        deliveryDate: date,
        deliveryTime: time,
        payment,
        cashPaid,
        change,
        notes,
        items,
        subtotal,
        deliveryFee: DELIVERY_FEE,
        total
    };

    const history = getHistory();
    history.unshift(transaction);
    localStorage.setItem("dapur_history", JSON.stringify(history));
    localStorage.removeItem("dapur_cart");

    if (payment === "Tunai") {
        alert(
            "PESANAN BERHASIL!\n\n" +
            "Nama: " + name + "\n" +
            "Total: " + rupiah(total) + "\n" +
            "Uang dibayar: " + rupiah(cashPaid) + "\n" +
            "Kembalian: " + rupiah(change)
        );
    } else {
        alert(
            "PESANAN BERHASIL!\n\n" +
            "Silakan transfer ke rekening DapurKita.\n" +
            "Jadwal pengiriman: " + date + "\n" +
            "Waktu: " + time
        );
    }

    window.location.href = "riwayat.html";
}

function renderHistory() {
    const container = document.getElementById("history-list");
    if (!container) return;

    const history = getHistory();

    if (history.length === 0) {
        container.innerHTML = `
            <div class="no-history">
                <div>🍱</div>
                <h3>Belum Ada Pesanan</h3>
                <p>Pesanan pelanggan akan muncul di sini.</p>
            </div>`;
        return;
    }

    container.innerHTML = history.map(order => `
        <article class="history-card">
            <div class="history-head">
                <div>
                    <h3>Pesanan #${escapeHTML(order.id)}</h3>
                    <p>${escapeHTML(order.date)}</p>
                </div>
                <span class="status">Tercatat</span>
            </div>
            <div class="history-products">
                <strong>Nama:</strong> ${escapeHTML(order.customer)}<br>
                <strong>WhatsApp:</strong> ${escapeHTML(order.phone)}<br>
                <strong>Alamat:</strong> ${escapeHTML(order.address)}<br>
                <strong>Tanggal pengiriman:</strong> ${escapeHTML(order.deliveryDate)}<br>
                <strong>Waktu pengiriman:</strong> ${escapeHTML(order.deliveryTime)}<br>
                <strong>Metode pembayaran:</strong> ${escapeHTML(order.payment)}<br><br>
                <strong>Daftar Paket:</strong><br>
                ${order.items.map(item => `${escapeHTML(item.name)} × ${item.qty} porsi = ${rupiah(item.price * item.qty)}`).join("<br>")}
                <br><br>
                ${order.payment === "Tunai" ? `Uang dibayar: ${rupiah(order.cashPaid)}<br>Kembalian: ${rupiah(order.change)}<br>` : ""}
                Catatan: ${escapeHTML(order.notes || "-")}
            </div>
            <div class="history-total">
                <span>Total pembayaran</span>
                <strong>${rupiah(order.total)}</strong>
            </div>
        </article>
    `).join("");
}

document.addEventListener("DOMContentLoaded", () => {
    updateCartCount();

    const menuList = document.getElementById("menu-list");
    if (menuList) {
        let activeCategory = "Semua";
        renderMenu();

        document.getElementById("category-filters").addEventListener("click", event => {
            const button = event.target.closest("[data-category]");
            if (!button) return;

            activeCategory = button.dataset.category;
            document.querySelectorAll(".filter-btn").forEach(btn => {
                btn.classList.toggle("active", btn === button);
            });

            renderMenu(activeCategory, document.getElementById("search-menu").value);
        });

        // jQuery digunakan untuk fitur pencarian paket.
        if (window.jQuery) {
            $("#search-menu").on("input", function() {
                renderMenu(activeCategory, $(this).val());
            });
        } else {
            document.getElementById("search-menu").addEventListener("input", event => {
                renderMenu(activeCategory, event.target.value);
            });
        }

        menuList.addEventListener("click", event => {
            const button = event.target.closest("[data-add]");
            if (button) addToCart(Number(button.dataset.add));
        });
    }

    const cartContainer = document.getElementById("cart-items");
    if (cartContainer) {
        renderCheckout();
        cartContainer.addEventListener("click", event => {
            const plus = event.target.closest("[data-plus]");
            const minus = event.target.closest("[data-minus]");
            const remove = event.target.closest("[data-remove]");

            if (plus) changeQty(Number(plus.dataset.plus), 1);
            if (minus) changeQty(Number(minus.dataset.minus), -1);
            if (remove) removeItem(Number(remove.dataset.remove));
        });
    }

    const form = document.getElementById("checkout-form");
    if (form) {
        form.addEventListener("submit", completeOrder);

        const dateInput = document.getElementById("delivery-date");
        const localToday = new Date();
        localToday.setMinutes(localToday.getMinutes() - localToday.getTimezoneOffset());
        dateInput.min = localToday.toISOString().split("T")[0];
    }

    const paymentMethod = document.getElementById("payment-method");
    if (paymentMethod) paymentMethod.addEventListener("change", updatePaymentInfo);

    const cashInput = document.getElementById("cash-amount");
    if (cashInput) cashInput.addEventListener("input", calculateChange);

    renderHistory();

    const clearButton = document.getElementById("clear-history");
    if (clearButton) {
        clearButton.addEventListener("click", () => {
            if (confirm("Yakin ingin menghapus semua riwayat pesanan?")) {
                localStorage.removeItem("dapur_history");
                renderHistory();
            }
        });
    }

    const navToggle = document.querySelector(".nav-toggle");
    if (navToggle) {
        navToggle.addEventListener("click", () => {
            document.querySelector(".nav-menu").classList.toggle("open");
        });
    }
});

