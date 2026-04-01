// script.js - Main application logic
import { properties } from './properties.js';

// State Management
let favorites = [];
try {
    favorites = JSON.parse(localStorage.getItem('damwem_favorites')) || [];
} catch (e) {
    console.warn('LocalStorage not available or corrupted:', e);
    favorites = [];
}

let currentFilter = 'All';
let searchQuery = '';

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    console.log('Damwem Homes Script Initialized');
    initNavbar();
    updateFavCount();
    initFloatingContact();
    
    // Check for specific elements to determine which page logic to run
    if (document.getElementById('featured-grid')) {
        console.log('Rendering featured properties');
        renderFeaturedProperties();
    }
    
    if (document.getElementById('property-grid')) {
        console.log('Rendering property grid');
        renderProperties();
        renderFilterButtons();
        initSearch();
    }
    
    if (document.getElementById('favorites-grid')) {
        console.log('Rendering favorites');
        renderFavorites();
    }
    
    if (document.getElementById('contact-form')) {
        initContactForm();
    }
});

// Navbar Logic
function initNavbar() {
    const navbar = document.getElementById('navbar');
    const mobileMenuButton = document.getElementById('mobile-menu-button');
    const mobileMenu = document.getElementById('mobile-menu');
    const menuIcon = document.getElementById('menu-icon');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('bg-black/90', 'backdrop-blur-md', 'py-4', 'border-b', 'border-gray-800');
            navbar.classList.remove('py-6');
        } else {
            navbar.classList.remove('bg-black/90', 'backdrop-blur-md', 'py-4', 'border-b', 'border-gray-800');
            navbar.classList.add('py-6');
        }
    });

    if (mobileMenuButton) {
        mobileMenuButton.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
            const isHidden = mobileMenu.classList.contains('hidden');
            menuIcon.innerHTML = isHidden 
                ? '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>'
                : '<line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/>';
        });
    }
}

// Property Rendering
function createPropertyCard(property) {
    const isFav = favorites.includes(property.id);
    const hasVideo = !!property.video;
    return `
        <div class="group bg-zinc-900 border border-gray-800 overflow-hidden hover:border-gray-500 transition-all duration-500">
            <div class="relative aspect-[4/3] overflow-hidden">
                <img src="${property.image}" alt="${property.name}" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110">
                ${hasVideo ? `
                    <div class="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/40 transition-all duration-300">
                        <button onclick="playVideo('${property.video}')" class="p-5 rounded-full bg-white/20 backdrop-blur-md text-white hover:bg-white hover:text-black transition-all duration-300 transform hover:scale-110">
                            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                        </button>
                    </div>
                    <div class="absolute top-4 left-4">
                        <span class="bg-black/60 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1 flex items-center">
                            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mr-1"><path d="m22 8-6 4 6 4V8Z"/><rect width="14" height="12" x="2" y="6" rx="2" ry="2"/></svg>
                            Video
                        </span>
                    </div>
                ` : ''}
                <div class="absolute top-4 right-4 flex gap-2">
                    <button onclick="toggleFavorite(${property.id})" class="p-3 rounded-full backdrop-blur-md transition-all duration-300 ${isFav ? 'bg-white text-black' : 'bg-black/40 text-white hover:bg-white hover:text-black'}">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
                    </button>
                </div>
                <div class="absolute bottom-4 left-4">
                    <span class="bg-white text-black text-[10px] font-bold uppercase tracking-widest px-3 py-1">${property.type}</span>
                </div>
            </div>
            <div class="p-6">
                <div class="flex justify-between items-start mb-2">
                    <h4 class="text-xl font-bold tracking-tight">${property.name}</h4>
                    <span class="text-white font-bold">${property.price}</span>
                </div>
                <p class="text-gray-400 text-sm mb-6 flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mr-1"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                    ${property.location}
                </p>
                <div class="grid grid-cols-3 gap-4 border-t border-gray-800 pt-6">
                    <div class="text-center">
                        <span class="block text-white font-semibold">${property.bedrooms || 0}</span>
                        <span class="text-[10px] text-gray-500 uppercase tracking-widest">Beds</span>
                    </div>
                    <div class="text-center border-x border-gray-800">
                        <span class="block text-white font-semibold">${property.bedrooms ? property.bedrooms + 1 : 1}</span>
                        <span class="text-[10px] text-gray-500 uppercase tracking-widest">Baths</span>
                    </div>
                    <div class="text-center">
                        <span class="block text-white font-semibold">--</span>
                        <span class="text-[10px] text-gray-500 uppercase tracking-widest">Sq Ft</span>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function renderFeaturedProperties() {
    const grid = document.getElementById('featured-grid');
    if (!grid) return;
    const featured = properties.filter(p => p.featured);
    grid.innerHTML = featured.map(createPropertyCard).join('') + `
        <div class="col-span-full flex justify-center mt-12">
            <a href="https://wa.link/y2wrg0" target="_blank" class="bg-white text-black px-10 py-5 rounded-none font-bold uppercase tracking-[0.2em] hover:bg-gray-200 transition-all duration-300 shadow-2xl flex items-center group">
                Contact Us
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="ml-3 h-6 w-6 group-hover:translate-x-1 transition-transform"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>
            </a>
        </div>
    `;
}

function renderProperties() {
    console.log('Rendering properties with filter:', currentFilter, 'and query:', searchQuery);
    const grid = document.getElementById('property-grid');
    const noResults = document.getElementById('no-results');
    if (!grid) {
        console.warn('Property grid element not found');
        return;
    }

    const filtered = properties.filter(p => {
        const matchesFilter = currentFilter === 'All' || p.type === currentFilter;
        const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                             p.location.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    console.log('Filtered properties count:', filtered.length);

    if (filtered.length === 0) {
        grid.classList.add('hidden');
        if (noResults) noResults.classList.remove('hidden');
    } else {
        grid.classList.remove('hidden');
        if (noResults) noResults.classList.add('hidden');
        grid.innerHTML = filtered.map(createPropertyCard).join('') + `
            <div class="col-span-full flex justify-center mt-12">
                <a href="https://wa.link/y2wrg0" target="_blank" class="bg-white text-black px-10 py-5 rounded-none font-bold uppercase tracking-[0.2em] hover:bg-gray-200 transition-all duration-300 shadow-2xl flex items-center group">
                    Contact Us
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="ml-3 h-6 w-6 group-hover:translate-x-1 transition-transform"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>
                </a>
            </div>
        `;
    }
}

function renderFavorites() {
    const grid = document.getElementById('favorites-grid');
    const noFavorites = document.getElementById('no-favorites');
    if (!grid) return;

    const favItems = properties.filter(p => favorites.includes(p.id));

    if (favItems.length === 0) {
        grid.classList.add('hidden');
        noFavorites.classList.remove('hidden');
    } else {
        grid.classList.remove('hidden');
        noFavorites.classList.add('hidden');
        grid.innerHTML = favItems.map(createPropertyCard).join('') + `
            <div class="col-span-full flex justify-center mt-12">
                <a href="https://wa.link/y2wrg0" target="_blank" class="bg-white text-black px-10 py-5 rounded-none font-bold uppercase tracking-[0.2em] hover:bg-gray-200 transition-all duration-300 shadow-2xl flex items-center group">
                    Contact Us
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="ml-3 h-6 w-6 group-hover:translate-x-1 transition-transform"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>
                </a>
            </div>
        `;
    }
}

// Filter Logic
function renderFilterButtons() {
    const container = document.getElementById('type-filters');
    if (!container) return;

    const types = ['All', ...new Set(properties.map(p => p.type))];
    container.innerHTML = types.map(type => `
        <button onclick="setFilter('${type}')" class="px-6 py-3 text-xs font-bold uppercase tracking-widest border transition-all duration-300 ${currentFilter === type ? 'bg-white text-black border-white' : 'border-gray-800 text-gray-400 hover:border-gray-500 hover:text-white'}">
            ${type}
        </button>
    `).join('');
}

window.setFilter = (type) => {
    currentFilter = type;
    renderFilterButtons();
    renderProperties();
};

// Search Logic
function initSearch() {
    const input = document.getElementById('search-input');
    if (!input) return;
    input.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderProperties();
    });

    const clearBtn = document.getElementById('clear-filters');
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            currentFilter = 'All';
            searchQuery = '';
            input.value = '';
            renderFilterButtons();
            renderProperties();
        });
    }
}

// Favorite Logic
window.toggleFavorite = (id) => {
    const index = favorites.indexOf(id);
    if (index === -1) {
        favorites.push(id);
    } else {
        favorites.splice(index, 1);
    }
    localStorage.setItem('damwem_favorites', JSON.stringify(favorites));
    updateFavCount();
    
    // Refresh current view based on element existence
    if (document.getElementById('property-grid')) renderProperties();
    if (document.getElementById('favorites-grid')) renderFavorites();
    if (document.getElementById('featured-grid')) renderFeaturedProperties();
};

function updateFavCount() {
    const countEl = document.getElementById('fav-count');
    if (!countEl) return;
    countEl.textContent = favorites.length;
    countEl.classList.toggle('hidden', favorites.length === 0);
}

// Contact Form
function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        console.log('Form submitted:', data);
        
        // Simple UI feedback instead of alert
        const originalText = form.querySelector('button').innerHTML;
        form.querySelector('button').innerHTML = 'Message Sent! <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="ml-3 h-5 w-5"><path d="M20 6 9 17l-5-5"/></svg>';
        form.querySelector('button').classList.add('bg-green-500', 'text-white');
        form.querySelector('button').classList.remove('bg-white', 'text-black');
        
        setTimeout(() => {
            form.reset();
            form.querySelector('button').innerHTML = originalText;
            form.querySelector('button').classList.remove('bg-green-500', 'text-white');
            form.querySelector('button').classList.add('bg-white', 'text-black');
        }, 3000);
    });
}

function initFloatingContact() {
    const btn = document.createElement('a');
    btn.href = 'https://wa.link/y2wrg0';
    btn.target = '_blank';
    btn.id = 'floating-contact';
    btn.className = 'fixed bottom-8 right-8 z-50 bg-white text-black p-4 rounded-full shadow-2xl transition-all duration-500 translate-y-20 opacity-0 hover:scale-110 active:scale-95 flex items-center justify-center group';
    btn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-message-circle"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>
        <span class="max-w-0 overflow-hidden whitespace-nowrap transition-all duration-500 group-hover:max-w-xs group-hover:ml-2 font-bold uppercase tracking-widest text-[10px]">Contact Us</span>
    `;
    document.body.appendChild(btn);

    window.addEventListener('scroll', () => {
        if (window.scrollY > 300) {
            btn.classList.remove('translate-y-20', 'opacity-0');
        } else {
            btn.classList.add('translate-y-20', 'opacity-0');
        }
    });
}

// Video Player Logic
window.playVideo = (videoSrc) => {
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-xl p-4 md:p-10';
    modal.innerHTML = `
        <div class="relative w-full max-w-5xl aspect-video bg-black shadow-2xl">
            <button onclick="this.closest('.fixed').remove()" class="absolute -top-12 right-0 text-white hover:text-gray-400 transition-colors flex items-center uppercase tracking-widest text-xs font-bold">
                Close <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="ml-2"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg>
            </button>
            <video src="${videoSrc}" controls autoplay class="w-full h-full"></video>
        </div>
    `;
    document.body.appendChild(modal);
    
    // Close on background click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.remove();
    });
};

