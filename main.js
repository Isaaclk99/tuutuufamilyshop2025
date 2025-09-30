// main.js - Complete Pipe Drill Application
class PipeDrillApp {
    constructor() {
        this.cart = this.loadFromStorage('pipeDrillCart') || [];
        this.serviceRequests = this.loadFromStorage('pipeDrillServiceRequests') || [];
        this.orders = this.loadFromStorage('pipeDrillOrders') || [];
        this.products = [];
        this.services = [];
        this.currentTab = 'home';
        this.init();
    }

    // Initialization
    init() {
        console.log('🚀 Pipe Drill App Initialized');
        this.updateCartCount();
        this.setupEventListeners();
        this.loadInitialData();
        this.setupTabNavigation();
    }

    // Data Management
    loadFromStorage(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.warn(`Error loading ${key}:`, error);
            return [];
        }
    }

    saveToStorage(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error(`Error saving ${key}:`, error);
            return false;
        }
    }

    // API Functions
    async fetchProducts() {
        try {
            console.log('📦 Fetching products...');
            const response = await fetch('/api/products');
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            
            const data = await response.json();
            
            if (data.success) {
                this.products = data.products || [];
                console.log(`✅ Loaded ${this.products.length} products`);
                return this.products;
            } else {
                throw new Error(data.error || 'Failed to load products');
            }
        } catch (error) {
            console.error('❌ Error fetching products:', error);
            this.products = this.getSampleProducts();
            return this.products;
        }
    }

    async fetchServices() {
        try {
            console.log('🛠️ Fetching services...');
            const response = await fetch('/api/services');
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            
            const data = await response.json();
            
            if (data.success) {
                this.services = data.services || [];
                console.log(`✅ Loaded ${this.services.length} services`);
                return this.services;
            } else {
                throw new Error(data.error || 'Failed to load services');
            }
        } catch (error) {
            console.error('❌ Error fetching services:', error);
            this.services = this.getSampleServices();
            return this.services;
        }
    }

    async submitServiceRequest(formData) {
        try {
            console.log('📨 Submitting service request...');
            const response = await fetch('/api/service-request', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const result = await response.json();
            return result;
            
        } catch (error) {
            console.error('❌ Error submitting service request:', error);
            return this.handleOfflineServiceRequest(formData);
        }
    }

    async placeOrder(orderData) {
        try {
            console.log('🛒 Placing order...');
            const response = await fetch('/api/place-order', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(orderData)
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            return await response.json();
            
        } catch (error) {
            console.error('❌ Error placing order:', error);
            return this.handleOfflineOrder(orderData);
        }
    }

    async fetchServiceRequests() {
        try {
            const response = await fetch('/api/service-requests');
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            
            const data = await response.json();
            return data.success ? data.requests : [];
            
        } catch (error) {
            console.error('❌ Error fetching service requests:', error);
            return this.serviceRequests;
        }
    }

    async fetchOrders() {
        try {
            const response = await fetch('/api/product-orders');
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            
            const data = await response.json();
            return data.success ? data.orders : [];
            
        } catch (error) {
            console.error('❌ Error fetching orders:', error);
            return this.orders;
        }
    }

    // Offline Fallbacks
    handleOfflineServiceRequest(formData) {
        const request = {
            id: 'OFFLINE-' + Date.now(),
            ...formData,
            timestamp: new Date().toISOString(),
            status: 'Pending (Offline)'
        };

        this.serviceRequests.unshift(request);
        this.saveToStorage('pipeDrillServiceRequests', this.serviceRequests);
        
        return {
            success: true,
            request_id: request.id,
            message: 'Service request saved offline. Will sync when online.'
        };
    }

    handleOfflineOrder(orderData) {
        const order = {
            id: 'OFFLINE-' + Date.now(),
            items: orderData.items || [],
            total: orderData.total || 0,
            timestamp: new Date().toISOString(),
            status: 'Processing (Offline)'
        };

        this.orders.unshift(order);
        this.saveToStorage('pipeDrillOrders', this.orders);
        
        return {
            success: true,
            order_id: order.id,
            message: 'Order saved offline. Will sync when online.'
        };
    }

    // Sample Data
    getSampleProducts() {
        return [
            {
                id: 1,
                name: "Stainless Steel Pipe 2-inch",
                description: "304 Stainless steel pipe, 2-inch diameter, schedule 40",
                price: 12.50,
                unit: "foot",
                stock: 150,
                image: "/static/images/pipe1.jpg",
                features: ["Corrosion resistant", "Food grade", "Weldable"]
            },
            {
                id: 2,
                name: "Carbon Steel Pipe 3-inch",
                description: "ASTM A106 carbon steel pipe, 3-inch diameter, schedule 80",
                price: 8.75,
                unit: "foot",
                stock: 200,
                image: "/static/images/pipe2.jpg",
                features: ["High strength", "Cost effective", "Versatile"]
            },
            {
                id: 3,
                name: "PVC Pipe 4-inch",
                description: "Schedule 40 PVC pipe, 4-inch diameter",
                price: 4.25,
                unit: "foot",
                stock: 300,
                image: "/static/images/pipe3.jpg",
                features: ["Lightweight", "Corrosion resistant", "Easy installation"]
            }
        ];
    }

    getSampleServices() {
        return [
            {
                id: 1,
                name: "Precision Pipe Drilling",
                description: "Professional pipe drilling service with precision accuracy",
                hourly_rate: 85.00,
                min_hours: 2,
                image: "/static/images/drilling-service.jpg",
                features: ["Laser guided", "CAD/CAM support", "Quality certification"]
            },
            {
                id: 2,
                name: "Pipe Threading Service",
                description: "High-quality pipe threading for perfect connections",
                hourly_rate: 75.00,
                min_hours: 1,
                image: "/static/images/threading-service.jpg",
                features: ["NPT standards", "Precision threads", "Leak testing"]
            }
        ];
    }

    // Cart Management
    addToCart(product) {
        try {
            if (!product || !product.id) {
                this.showNotification('Invalid product', 'error');
                return false;
            }

            const existingItem = this.cart.find(item => item.id === product.id);
            
            if (existingItem) {
                if (product.stock && existingItem.quantity >= product.stock) {
                    this.showNotification(`Only ${product.stock} items available`, 'error');
                    return false;
                }
                existingItem.quantity += 1;
            } else {
                this.cart.push({
                    id: product.id,
                    name: product.name,
                    price: parseFloat(product.price) || 0,
                    quantity: 1,
                    image: product.image || '',
                    stock: product.stock || 999,
                    unit: product.unit || 'unit'
                });
            }
            
            this.saveToStorage('pipeDrillCart', this.cart);
            this.updateCartCount();
            this.showNotification(`${product.name} added to cart! 🛒`);
            return true;
            
        } catch (error) {
            console.error('Error adding to cart:', error);
            this.showNotification('Error adding to cart', 'error');
            return false;
        }
    }

    removeFromCart(productId) {
        try {
            const itemIndex = this.cart.findIndex(item => item.id === productId);
            if (itemIndex !== -1) {
                const removedItem = this.cart[itemIndex];
                this.cart.splice(itemIndex, 1);
                this.saveToStorage('pipeDrillCart', this.cart);
                this.updateCartCount();
                this.showNotification(`${removedItem.name} removed from cart`);
                
                if (this.currentTab === 'cart') {
                    this.displayCart();
                }
            }
        } catch (error) {
            console.error('Error removing from cart:', error);
            this.showNotification('Error removing item', 'error');
        }
    }

    updateQuantity(productId, newQuantity) {
        try {
            if (newQuantity < 0) return;

            const item = this.cart.find(item => item.id === productId);
            if (item) {
                if (newQuantity === 0) {
                    this.removeFromCart(productId);
                    return;
                }

                if (item.stock && newQuantity > item.stock) {
                    this.showNotification(`Maximum ${item.stock} items allowed`, 'error');
                    return;
                }
                
                item.quantity = newQuantity;
                this.saveToStorage('pipeDrillCart', this.cart);
                this.updateCartCount();
                
                if (this.currentTab === 'cart') {
                    this.displayCart();
                }
            }
        } catch (error) {
            console.error('Error updating quantity:', error);
            this.showNotification('Error updating quantity', 'error');
        }
    }

    updateCartCount() {
        try {
            const cartCount = this.cart.reduce((total, item) => total + (item.quantity || 0), 0);
            const cartElements = document.querySelectorAll('.cart-count, #cartCount');
            
            cartElements.forEach(element => {
                if (element) {
                    element.textContent = cartCount;
                }
            });
        } catch (error) {
            console.error('Error updating cart count:', error);
        }
    }

    // Display Functions
    displayCart() {
        const container = document.getElementById('cartContainer');
        const summary = document.getElementById('cartSummary');
        
        if (!container) return;

        try {
            if (this.cart.length === 0) {
                container.innerHTML = this.getEmptyCartHTML();
                if (summary) summary.innerHTML = '<p>Total: $0.00</p>';
                return;
            }

            let subtotal = 0;
            container.innerHTML = this.cart.map(item => {
                const itemTotal = (item.price || 0) * (item.quantity || 0);
                subtotal += itemTotal;
                
                return `
                    <div class="cart-item">
                        <div class="item-info">
                            ${item.image ? 
                                `<img src="${item.image}" alt="${item.name}" class="cart-item-image" onerror="this.style.display=\\'none\\'">` : 
                                '<div class="placeholder-icon"><i class="fas fa-box"></i></div>'
                            }
                            <div class="item-details">
                                <h4>${this.escapeHtml(item.name)}</h4>
                                <p>$${(item.price || 0).toFixed(2)}/${item.unit}</p>
                                ${item.stock ? `<p class="stock-info">Stock: ${item.stock}</p>` : ''}
                            </div>
                        </div>
                        <div class="quantity-controls">
                            <button class="btn btn-outline" onclick="app.updateQuantity(${item.id}, ${(item.quantity || 0) - 1})" 
                                    ${(item.quantity || 0) <= 1 ? 'disabled' : ''}>
                                <i class="fas fa-minus"></i>
                            </button>
                            <span class="quantity">${item.quantity || 0}</span>
                            <button class="btn btn-outline" onclick="app.updateQuantity(${item.id}, ${(item.quantity || 0) + 1})"
                                    ${item.stock && (item.quantity || 0) >= item.stock ? 'disabled' : ''}>
                                <i class="fas fa-plus"></i>
                            </button>
                            <button class="btn btn-danger" onclick="app.removeFromCart(${item.id})" title="Remove">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                        <div class="item-total">
                            $${itemTotal.toFixed(2)}
                        </div>
                    </div>
                `;
            }).join('');

            if (summary) {
                const tax = subtotal * 0.08;
                const total = subtotal + tax;
                
                summary.innerHTML = `
                    <div class="summary-line">
                        <span>Subtotal:</span>
                        <span>$${subtotal.toFixed(2)}</span>
                    </div>
                    <div class="summary-line">
                        <span>Tax (8%):</span>
                        <span>$${tax.toFixed(2)}</span>
                    </div>
                    <div class="summary-line total">
                        <strong>Total:</strong>
                        <strong>$${total.toFixed(2)}</strong>
                    </div>
                `;
            }

        } catch (error) {
            console.error('Error displaying cart:', error);
            container.innerHTML = '<div class="error">Error loading cart</div>';
        }
    }

    async displayProducts() {
        const container = document.getElementById('productsContainer');
        if (!container) return;

        try {
            container.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i> Loading products...</div>';
            
            await this.fetchProducts();
            
            if (this.products.length === 0) {
                container.innerHTML = '<div class="empty-state">No products available</div>';
                return;
            }

            container.innerHTML = this.products.map(product => `
                <div class="product-card">
                    <div class="product-image">
                        ${product.image ? 
                            `<img src="${product.image}" alt="${this.escapeHtml(product.name)}" 
                                  onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
                                  onload="this.style.display='block'; this.nextElementSibling.style.display='none';">` :
                            ''
                        }
                        <div class="placeholder-icon" style="display: ${product.image ? 'none' : 'flex'};">
                            <i class="fas fa-tools"></i>
                        </div>
                    </div>
                    <div class="product-content">
                        <h3>${this.escapeHtml(product.name)}</h3>
                        <p class="description">${this.escapeHtml(product.description)}</p>
                        <p class="price">$${(product.price || 0).toFixed(2)}/${product.unit}</p>
                        <p class="stock">${product.stock || 0} in stock</p>
                        <div class="features">
                            ${product.features ? product.features.map(feature => 
                                `<span class="feature-tag">${this.escapeHtml(feature)}</span>`
                            ).join('') : ''}
                        </div>
                        <button class="btn btn-primary add-to-cart" 
                                onclick="app.addToCart(${this.escapeHtml(JSON.stringify(product))})"
                                ${(product.stock || 0) <= 0 ? 'disabled' : ''}>
                            <i class="fas fa-cart-plus"></i>
                            ${(product.stock || 0) <= 0 ? 'Out of Stock' : 'Add to Cart'}
                        </button>
                    </div>
                </div>
            `).join('');

            this.setupProductSearch();

        } catch (error) {
            console.error('Error displaying products:', error);
            container.innerHTML = '<div class="error">Error loading products</div>';
        }
    }

    async displayServices() {
        const container = document.getElementById('servicesContainer');
        if (!container) return;

        try {
            container.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i> Loading services...</div>';
            
            await this.fetchServices();
            
            if (this.services.length === 0) {
                container.innerHTML = '<div class="empty-state">No services available</div>';
                return;
            }

            container.innerHTML = this.services.map(service => `
                <div class="service-card">
                    <div class="service-image">
                        ${service.image ? 
                            `<img src="${service.image}" alt="${this.escapeHtml(service.name)}" 
                                  onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
                                  onload="this.style.display='block'; this.nextElementSibling.style.display='none';">` :
                            ''
                        }
                        <div class="placeholder-icon" style="display: ${service.image ? 'none' : 'flex'};">
                            <i class="fas fa-concierge-bell"></i>
                        </div>
                    </div>
                    <div class="service-content">
                        <h3>${this.escapeHtml(service.name)}</h3>
                        <p class="description">${this.escapeHtml(service.description)}</p>
                        <p class="price">$${(service.hourly_rate || 0).toFixed(2)}/hour</p>
                        <p class="min-hours">Minimum: ${service.min_hours || 1} hours</p>
                        <div class="features">
                            ${service.features ? service.features.map(feature => 
                                `<span class="feature-tag">${this.escapeHtml(feature)}</span>`
                            ).join('') : ''}
                        </div>
                        <button class="btn btn-outline" onclick="app.bookService(${service.id})">
                            <i class="fas fa-calendar-check"></i> Book Service
                        </button>
                    </div>
                </div>
            `).join('');

        } catch (error) {
            console.error('Error displaying services:', error);
            container.innerHTML = '<div class="error">Error loading services</div>';
        }
    }

    async displayOrders() {
        const container = document.getElementById('ordersContainer') || document.getElementById('productOrders');
        if (!container) return;

        try {
            container.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i> Loading orders...</div>';
            
            const orders = await this.fetchOrders();
            const displayOrders = orders.length > 0 ? orders : this.orders;

            if (displayOrders.length === 0) {
                container.innerHTML = this.getEmptyOrdersHTML();
                return;
            }

            container.innerHTML = displayOrders.map(order => `
                <div class="order-card">
                    <div class="order-header">
                        <h4>Order #${order.id}</h4>
                        <span class="order-status status-${order.status ? order.status.toLowerCase().replace(/ /g, '-') : 'pending'}">
                            ${(order.status || 'PROCESSING').toUpperCase()}
                        </span>
                    </div>
                    <div class="order-details">
                        <p><strong>Date:</strong> ${order.timestamp ? new Date(order.timestamp).toLocaleDateString() : 'N/A'}</p>
                        <p><strong>Total:</strong> $${(order.total || 0).toFixed(2)}</p>
                        <p><strong>Items:</strong> ${order.items ? order.items.length : 0}</p>
                    </div>
                    ${order.items ? `
                        <div class="order-items">
                            ${order.items.map(item => `
                                <div class="order-item">
                                    <span>${this.escapeHtml(item.name)}</span>
                                    <span>$${(item.price || 0).toFixed(2)} x ${item.quantity || 0}</span>
                                </div>
                            `).join('')}
                        </div>
                    ` : ''}
                </div>
            `).join('');

        } catch (error) {
            console.error('Error displaying orders:', error);
            container.innerHTML = '<div class="error">Error loading orders</div>';
        }
    }

    async displayServiceRequests() {
        const container = document.getElementById('serviceRequestsContainer') || document.getElementById('serviceRequests');
        if (!container) return;

        try {
            container.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i> Loading service requests...</div>';
            
            const requests = await this.fetchServiceRequests();
            const displayRequests = requests.length > 0 ? requests : this.serviceRequests;

            if (displayRequests.length === 0) {
                container.innerHTML = this.getEmptyServiceRequestsHTML();
                return;
            }

            container.innerHTML = displayRequests.map(request => `
                <div class="service-request-card">
                    <div class="request-header">
                        <h4>Request #${request.id}</h4>
                        <span class="request-status status-${request.status ? request.status.toLowerCase().replace(/ /g, '-') : 'pending'}">
                            ${(request.status || 'PENDING').toUpperCase()}
                        </span>
                    </div>
                    <div class="request-details">
                        <p><strong>Service:</strong> ${request.service_type ? this.escapeHtml(request.service_type.replace(/-/g, ' ').toUpperCase()) : 'N/A'}</p>
                        <p><strong>Material:</strong> ${this.escapeHtml(request.pipe_material || 'N/A')}</p>
                        <p><strong>Contact:</strong> ${this.escapeHtml(request.contact_name || 'N/A')} (${this.escapeHtml(request.contact_phone || 'N/A')})</p>
                        <p><strong>Submitted:</strong> ${request.timestamp ? new Date(request.timestamp).toLocaleDateString() : 'N/A'}</p>
                    </div>
                    ${request.description ? `<p class="request-description"><strong>Description:</strong> ${this.escapeHtml(request.description)}</p>` : ''}
                </div>
            `).join('');

        } catch (error) {
            console.error('Error displaying service requests:', error);
            container.innerHTML = '<div class="error">Error loading service requests</div>';
        }
    }

    // Checkout Function
    async checkout() {
        try {
            if (this.cart.length === 0) {
                this.showNotification('Your cart is empty!', 'error');
                return false;
            }

            this.setButtonLoading('checkoutBtn', true);

            const orderData = {
                items: this.cart,
                total: this.calculateTotal()
            };

            const result = await this.placeOrder(orderData);
            
            if (result.success) {
                this.cart = [];
                this.saveToStorage('pipeDrillCart', this.cart);
                this.updateCartCount();
                this.displayCart();
                
                this.showNotification(`Order #${result.order_id} placed successfully! 🎉`);
                
                setTimeout(() => {
                    this.switchTab('orders');
                }, 1500);
                
                return true;
            } else {
                throw new Error(result.error || 'Failed to place order');
            }

        } catch (error) {
            console.error('Error during checkout:', error);
            this.showNotification('Error: ' + error.message, 'error');
            return false;
        } finally {
            this.setButtonLoading('checkoutBtn', false);
        }
    }

    // Service Request Handling
    async handleServiceFormSubmit(formData) {
        try {
            const result = await this.submitServiceRequest(formData);
            
            if (result.success) {
                this.showNotification('Service request submitted successfully! 🛠️');
                return true;
            } else {
                throw new Error(result.error || 'Failed to submit request');
            }
        } catch (error) {
            console.error('Error submitting service request:', error);
            this.showNotification('Error: ' + error.message, 'error');
            return false;
        }
    }

    // Utility Functions
    showNotification(message, type = 'success') {
        try {
            // Remove existing notifications
            document.querySelectorAll('.notification').forEach(notif => {
                if (notif.parentNode) notif.remove();
            });
            
            const notification = document.createElement('div');
            notification.className = `notification ${type}`;
            notification.innerHTML = `
                <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-triangle'}"></i>
                <span>${message}</span>
            `;
            
            document.body.appendChild(notification);
            
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 5000);
        } catch (error) {
            console.error('Error showing notification:', error);
        }
    }

    setButtonLoading(buttonId, isLoading) {
        const button = document.getElementById(buttonId);
        if (!button) return;

        if (isLoading) {
            button.dataset.originalText = button.innerHTML;
            button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
            button.disabled = true;
        } else {
            button.innerHTML = button.dataset.originalText || 'Checkout';
            button.disabled = false;
        }
    }

    calculateTotal() {
        const subtotal = this.cart.reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 0), 0);
        return subtotal * 1.08; // Including 8% tax
    }

    escapeHtml(unsafe) {
        if (typeof unsafe !== 'string') return unsafe;
        return unsafe
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    // Tab Management
    setupTabNavigation() {
        // Set initial active tab
        this.switchTab('home');
    }

    switchTab(tabName) {
        try {
            this.currentTab = tabName;
            
            // Hide all tab contents
            document.querySelectorAll('.tab-content').forEach(tab => {
                tab.classList.remove('active');
            });
            
            // Deactivate all tab buttons
            document.querySelectorAll('.nav-tab').forEach(tab => {
                tab.classList.remove('active');
            });
            
            // Show selected tab content
            const targetTab = document.getElementById(tabName);
            if (targetTab) {
                targetTab.classList.add('active');
            }
            
            // Update cart count
            this.updateCartCount();
            
            // Load tab-specific content
            switch(tabName) {
                case 'cart':
                    this.displayCart();
                    break;
                case 'orders':
                    this.displayOrders();
                    this.displayServiceRequests();
                    break;
                case 'products':
                    this.displayProducts();
                    break;
                case 'services':
                    this.displayServices();
                    break;
            }
            
        } catch (error) {
            console.error('Error switching tab:', error);
        }
    }

    // Search Functionality
    setupProductSearch() {
        const searchInput = document.getElementById('productSearch');
        if (!searchInput) return;

        searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase();
            const filteredProducts = this.products.filter(product => 
                product.name.toLowerCase().includes(searchTerm) || 
                product.description.toLowerCase().includes(searchTerm) ||
                (product.category && product.category.toLowerCase().includes(searchTerm))
            );
            this.renderFilteredProducts(filteredProducts);
        });
    }

    renderFilteredProducts(products) {
        const container = document.getElementById('productsContainer');
        if (!container) return;

        if (products.length === 0) {
            container.innerHTML = '<div class="empty-state">No products found matching your search.</div>';
            return;
        }

        container.innerHTML = products.map(product => `
            <div class="product-card">
                <div class="product-image">
                    ${product.image ? `<img src="${product.image}" alt="${this.escapeHtml(product.name)}">` : ''}
                    <div class="placeholder-icon" style="display: ${product.image ? 'none' : 'flex'};">
                        <i class="fas fa-tools"></i>
                    </div>
                </div>
                <div class="product-content">
                    <h3>${this.escapeHtml(product.name)}</h3>
                    <p class="description">${this.escapeHtml(product.description)}</p>
                    <p class="price">$${(product.price || 0).toFixed(2)}/${product.unit}</p>
                    <button class="btn btn-primary" onclick="app.addToCart(${this.escapeHtml(JSON.stringify(product))})">
                        <i class="fas fa-cart-plus"></i> Add to Cart
                    </button>
                </div>
            </div>
        `).join('');
    }

    // Service Booking
    bookService(serviceId) {
        const service = this.services.find(s => s.id === serviceId);
        if (service) {
            this.showNotification(`Preparing to book: ${service.name}`);
            this.switchTab('services');
            
            // Pre-fill service type if form exists
            const serviceTypeSelect = document.getElementById('serviceType');
            if (serviceTypeSelect) {
                serviceTypeSelect.value = service.name.toLowerCase().replace(/\s+/g, '-');
            }
        }
    }

    // HTML Templates
    getEmptyCartHTML() {
        return `
            <div class="empty-state">
                <i class="fas fa-shopping-cart fa-3x"></i>
                <h3>Your cart is empty</h3>
                <p>Add some products to get started!</p>
                <button class="btn btn-primary" onclick="app.switchTab('products')">
                    <i class="fas fa-shopping-bag"></i> Browse Products
                </button>
            </div>
        `;
    }

    getEmptyOrdersHTML() {
        return `
            <div class="empty-state">
                <i class="fas fa-clipboard-list fa-3x"></i>
                <h3>No orders yet</h3>
                <p>Your orders will appear here after checkout</p>
                <button class="btn btn-primary" onclick="app.switchTab('products')">
                    <i class="fas fa-shopping-bag"></i> Start Shopping
                </button>
            </div>
        `;
    }

    getEmptyServiceRequestsHTML() {
        return `
            <div class="empty-state">
                <i class="fas fa-tools fa-3x"></i>
                <h3>No service requests</h3>
                <p>Your service requests will appear here after submission</p>
                <button class="btn btn-primary" onclick="app.switchTab('services')">
                    <i class="fas fa-concierge-bell"></i> Request a Service
                </button>
            </div>
        `;
    }

    // Event Listeners
    setupEventListeners() {
        // Service form submission
        const serviceForm = document.getElementById('serviceForm');
        if (serviceForm) {
            serviceForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                
                const formData = {
                    service_type: document.getElementById('serviceType')?.value || '',
                    pipe_material: document.getElementById('pipeMaterial')?.value || '',
                    pipe_diameter: document.getElementById('pipeDiameter')?.value || '',
                    estimated_hours: document.getElementById('estimatedHours')?.value || '',
                    description: document.getElementById('projectDescription')?.value || '',
                    contact_name: document.getElementById('contactName')?.value || '',
                    contact_email: document.getElementById('contactEmail')?.value || '',
                    contact_phone: document.getElementById('contactPhone')?.value || ''
                };

                const success = await this.handleServiceFormSubmit(formData);
                if (success) {
                    serviceForm.reset();
                }
            });
        }
    }

    // Initial Data Loading
    async loadInitialData() {
        try {
            await Promise.all([
                this.fetchProducts(),
                this.fetchServices()
            ]);
            console.log('✅ Initial data loaded successfully');
        } catch (error) {
            console.error('❌ Error loading initial data:', error);
        }
    }

    // Utility method for external calls
    addProductToCart(productId, productName, price, image = '', stock = 999) {
        const product = {
            id: productId,
            name: productName,
            price: price,
            image: image,
            stock: stock
        };
        return this.addToCart(product);
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    window.app = new PipeDrillApp();
});

// Global functions for HTML onclick attributes
window.switchTab = function(tabName) {
    if (window.app) window.app.switchTab(tabName);
};

window.addToCart = function(productId, productName, price, image = '', stock = 999) {
    if (window.app) {
        window.app.addProductToCart(productId, productName, price, image, stock);
    }
};

window.removeFromCart = function(productId) {
    if (window.app) window.app.removeFromCart(productId);
};

window.updateQuantity = function(productId, newQuantity) {
    if (window.app) window.app.updateQuantity(productId, newQuantity);
};

window.checkout = function() {
    if (window.app) window.app.checkout();
};

window.bookService = function(serviceId) {
    if (window.app) window.app.bookService(serviceId);
};