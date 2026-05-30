// Mock Data for Marketplace
const defaultTrades = [];

// Initialize LocalStorage
if (!localStorage.getItem('minetrade_listings_v2')) {
    localStorage.setItem('minetrade_listings_v2', JSON.stringify(defaultTrades));
}

// Get Current Listings
function getListings() {
    return JSON.parse(localStorage.getItem('minetrade_listings_v2')) || [];
}

// Delete Listing
function deleteListing(id) {
    if (confirm("Are you sure you want to delete this listing?")) {
        const listings = getListings();
        const updatedListings = listings.filter(trade => trade.id !== id);
        localStorage.setItem('minetrade_listings_v2', JSON.stringify(updatedListings));
        
        // Re-render based on current filter if on homepage
        const tradesGrid = document.getElementById('tradesGrid');
        if (tradesGrid) {
            const activeFilter = document.querySelector('.filter-btn.active');
            if (activeFilter && activeFilter.getAttribute('data-category') !== 'all') {
                const category = activeFilter.getAttribute('data-category');
                renderTrades(updatedListings.filter(t => t.category === category));
            } else {
                renderTrades(updatedListings);
            }
        }
    }
}

// DOM Elements
const navbar = document.getElementById('navbar');
const tradesGrid = document.getElementById('tradesGrid');
const filterBtns = document.querySelectorAll('.filter-btn');

// Handle Navbar Scroll
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// Current User Logic
let currentUser = localStorage.getItem('minetrade_user');

// Update UI based on auth state
function updateAuthUI() {
    const loginBtn = document.getElementById('loginBtn');
    if (loginBtn) {
        if (currentUser) {
            loginBtn.textContent = currentUser;
            loginBtn.href = "#"; // Could link to profile later
            // Optional: add a logout function if clicked, but keeping it simple for now
            loginBtn.addEventListener('click', (e) => {
                if(loginBtn.textContent === currentUser) {
                    if(confirm("Do you want to log out?")) {
                        localStorage.removeItem('minetrade_user');
                        window.location.reload();
                    }
                }
            });
        }
    }
}
updateAuthUI();

// Render Trade Cards
function renderTrades(trades) {
    tradesGrid.innerHTML = '';
    
    if (trades.length === 0) {
        tradesGrid.innerHTML = '<p style="color: var(--text-secondary); grid-column: 1/-1; text-align: center; padding: 40px;">No items found in this category.</p>';
        return;
    }

    trades.forEach(trade => {
        const rarityClass = `rarity-${trade.rarity}`;
        
        // Only show delete button if the listing belongs to the current user
        const isOwner = trade.seller === currentUser;
        const deleteBtnHTML = isOwner 
            ? `<button class="btn btn-danger" style="padding: 6px 12px; font-size: 0.85rem;" onclick="deleteListing(${trade.id})">Delete</button>` 
            : '';
        
        // Handle images that might fail to load by adding a fallback color block, but here we use valid wiki links
        const cardHTML = `
            <div class="trade-card">
                <div class="card-image-wrapper">
                    <span class="card-rarity ${rarityClass}">${trade.rarity}</span>
                    <img src="${trade.image}" alt="${trade.title}" onerror="this.src='data:image/svg+xml;utf8,<svg xmlns=\\'http://www.w3.org/2000/svg\\' width=\\'50\\' height=\\'50\\'><rect width=\\'50\\' height=\\'50\\' fill=\\'%231e293b\\'/></svg>'">
                </div>
                <div class="card-content">
                    <h3 class="card-title">${trade.title}</h3>
                    <div class="card-seller">
                        <div class="seller-avatar"></div>
                        <span>${trade.seller}</span>
                    </div>
                    <div class="card-price-row">
                        <div class="price">
                            ${trade.currency === 'money' 
                                ? '<span style="color: #4ade80; font-weight: bold; margin-right: 4px;">$</span>' 
                                : '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="#06b6d4" stroke="#06b6d4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 4px;"><path d="M6 3h12l4 7-10 11L2 10z"></path></svg>'}
                            ${trade.price}
                        </div>
                        <div style="display: flex; gap: 8px;">
                            ${deleteBtnHTML}
                            <button class="btn btn-primary" style="padding: 6px 12px; font-size: 0.85rem;">Buy</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        tradesGrid.insertAdjacentHTML('beforeend', cardHTML);
    });
}

// Filtering Logic
if (filterBtns.length > 0) {
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active class
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const category = btn.getAttribute('data-category');
            const listings = getListings();
            
            if (category === 'all') {
                renderTrades(listings);
            } else {
                const filtered = listings.filter(trade => trade.category === category);
                renderTrades(filtered);
            }
        });
    });
}

// Search Logic
const searchInput = document.getElementById('searchInput');
if (searchInput && filterBtns.length > 0) {
    searchInput.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        
        // Ensure "All" filter is active when searching
        filterBtns.forEach(b => b.classList.remove('active'));
        document.querySelector('[data-category="all"]').classList.add('active');
        
        const listings = getListings();
        const filtered = listings.filter(trade => 
            trade.title.toLowerCase().includes(term) || 
            trade.seller.toLowerCase().includes(term)
        );
        renderTrades(filtered);
    });
}

// Handle Create Listing Form
const createListingForm = document.getElementById('createListingForm');
if (createListingForm) {
    createListingForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const title = document.getElementById('itemTitle').value;
        const category = document.getElementById('itemCategory').value;
        const rarity = document.getElementById('itemRarity').value;
        const price = document.getElementById('itemPrice').value;
        const currency = document.getElementById('itemCurrency').value;
        let image = document.getElementById('itemImage').value;
        
        // Fallback images based on category
        if (!image) {
            if (category === 'gear') image = 'https://minecraft.wiki/images/Diamond_Sword.png';
            if (category === 'blocks') image = 'https://minecraft.wiki/images/Grass_Block.png';
            if (category === 'enchants') image = 'https://minecraft.wiki/images/Enchanted_Book.gif';
            if (category === 'potions') image = 'https://minecraft.wiki/images/Potion_of_Healing.gif';
            if (category === 'spawners') image = 'https://minecraft.wiki/images/Spawner.png';
            if (category === 'services') image = 'https://minecraft.wiki/images/Command_Block.gif';
        }
        
        const newListing = {
            id: Date.now(),
            title,
            category,
            rarity,
            price,
            currency,
            seller: currentUser || "GuestUser",
            image
        };
        
        const listings = getListings();
        listings.unshift(newListing); // Add to beginning of array
        localStorage.setItem('minetrade_listings_v2', JSON.stringify(listings));
        
        // Redirect to homepage
        window.location.href = 'index.html';
    });
}

// Handle Login Form
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;
        
        if (username !== '' && password !== '') {
            const users = JSON.parse(localStorage.getItem('minetrade_accounts')) || {};
            
            if (users[username]) {
                if (users[username] === password) {
                    localStorage.setItem('minetrade_user', username);
                    window.location.href = 'index.html';
                } else {
                    alert("Incorrect password! Please try again.");
                }
            } else {
                alert("Account not found. Please register first.");
            }
        }
    });
}

// Handle Register Form
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('reg-username').value.trim();
        const password = document.getElementById('reg-password').value;
        const confirm = document.getElementById('reg-confirm').value;
        
        if (password !== confirm) {
            alert("Passwords do not match!");
            return;
        }
        
        if (username !== '' && password !== '') {
            const users = JSON.parse(localStorage.getItem('minetrade_accounts')) || {};
            
            if (users[username]) {
                alert("Username is already taken! Please choose another.");
            } else {
                users[username] = password;
                localStorage.setItem('minetrade_accounts', JSON.stringify(users));
                localStorage.setItem('minetrade_user', username);
                alert("Account created! You are now logged in.");
                window.location.href = 'index.html';
            }
        }
    });
}

// Initial Render
document.addEventListener('DOMContentLoaded', () => {
    // Profile Page Logic
    if (document.body.classList.contains('page-profile')) {
        if (!currentUser) {
            window.location.href = 'login.html';
            return;
        }
        
        const profileName = document.getElementById('profileName');
        if (profileName) {
            profileName.textContent = currentUser;
        }
        
        if (tradesGrid) {
            const userListings = getListings().filter(t => t.seller === currentUser);
            renderTrades(userListings);
        }
    } 
    // Homepage Logic
    else if (tradesGrid) {
        renderTrades(getListings());
    }
});
