// Game Manager
class GameManager {
    constructor() {
        this.userPoints = 0;
        this.gameLocations = [];
        this.shopItems = [];
        this.userLocation = null;
        this.map = null;
        this.markers = [];
        this.watchId = null;
        this.completionRadius = 50; // متر
        
        this.loadData();
        this.initializeDefaultData();
    }

    initializeDefaultData() {
        if (this.gameLocations.length === 0) {
            this.gameLocations = [
                {
                    id: '1',
                    name: 'میدان آزادی',
                    lat: 35.6997,
                    lng: 51.3380,
                    points: 100,
                    description: 'به میدان آزادی برو!',
                    isCompleted: false
                },
                {
                    id: '2',
                    name: 'برج میلاد',
                    lat: 35.7447,
                    lng: 51.3753,
                    points: 150,
                    description: 'برج میلاد را پیدا کن',
                    isCompleted: false
                },
                {
                    id: '3',
                    name: 'پارک لاله',
                    lat: 35.7042,
                    lng: 51.4062,
                    points: 80,
                    description: 'به پارک لاله سر بزن',
                    isCompleted: false
                },
                {
                    id: '4',
                    name: 'باغ کتاب',
                    lat: 35.7066,
                    lng: 51.3922,
                    points: 120,
                    description: 'باغ کتاب را بازدید کن',
                    isCompleted: false
                }
            ];
        }

        if (this.shopItems.length === 0) {
            this.shopItems = [
                {
                    id: '1',
                    name: 'آواتار طلایی',
                    description: 'آواتار ویژه طلایی',
                    price: 200,
                    icon: 'fa-star',
                    isPurchased: false
                },
                {
                    id: '2',
                    name: 'نشان برنزی',
                    description: 'نشان ویژه برنزی',
                    price: 150,
                    icon: 'fa-shield-halved',
                    isPurchased: false
                },
                {
                    id: '3',
                    name: 'قاب نقشه ویژه',
                    description: 'قاب نقشه با طراحی خاص',
                    price: 300,
                    icon: 'fa-map',
                    isPurchased: false
                },
                {
                    id: '4',
                    name: 'بوستر امتیاز',
                    description: 'دو برابر کردن امتیاز برای 24 ساعت',
                    price: 500,
                    icon: 'fa-bolt',
                    isPurchased: false
                },
                {
                    id: '5',
                    name: 'پوسته سفارشی',
                    description: 'تم رنگی دلخواه',
                    price: 250,
                    icon: 'fa-palette',
                    isPurchased: false
                },
                {
                    id: '6',
                    name: 'مجموعه کامل',
                    description: 'تمام آیتم‌های ویژه',
                    price: 1000,
                    icon: 'fa-gift',
                    isPurchased: false
                }
            ];
        }

        this.saveData();
    }

    saveData() {
        localStorage.setItem('userPoints', this.userPoints);
        localStorage.setItem('gameLocations', JSON.stringify(this.gameLocations));
        localStorage.setItem('shopItems', JSON.stringify(this.shopItems));
    }

    loadData() {
        this.userPoints = parseInt(localStorage.getItem('userPoints') || '0');
        
        const locationsData = localStorage.getItem('gameLocations');
        if (locationsData) {
            this.gameLocations = JSON.parse(locationsData);
        }

        const itemsData = localStorage.getItem('shopItems');
        if (itemsData) {
            this.shopItems = JSON.parse(itemsData);
        }
    }

    calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371e3; // متر
        const φ1 = lat1 * Math.PI / 180;
        const φ2 = lat2 * Math.PI / 180;
        const Δφ = (lat2 - lat1) * Math.PI / 180;
        const Δλ = (lon2 - lon1) * Math.PI / 180;

        const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
                  Math.cos(φ1) * Math.cos(φ2) *
                  Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return R * c;
    }

    checkLocationCompletion() {
        if (!this.userLocation) return;

        for (let location of this.gameLocations) {
            if (!location.isCompleted) {
                const distance = this.calculateDistance(
                    this.userLocation.lat,
                    this.userLocation.lng,
                    location.lat,
                    location.lng
                );

                if (distance <= this.completionRadius) {
                    location.isCompleted = true;
                    this.userPoints += location.points;
                    this.saveData();
                    this.showSuccessModal(location);
                    this.updateUI();
                    return;
                }
            }
        }
    }

    showSuccessModal(location) {
        const modal = document.getElementById('successModal');
        const message = document.getElementById('successMessage');
        message.textContent = `شما به ${location.name} رسیدید و ${location.points} امتیاز گرفتید!`;
        modal.classList.add('show');
    }

    getNearestIncompleteLocation() {
        if (!this.userLocation) return null;

        const incomplete = this.gameLocations.filter(loc => !loc.isCompleted);
        if (incomplete.length === 0) return null;

        let nearest = incomplete[0];
        let minDistance = this.calculateDistance(
            this.userLocation.lat,
            this.userLocation.lng,
            nearest.lat,
            nearest.lng
        );

        for (let location of incomplete) {
            const distance = this.calculateDistance(
                this.userLocation.lat,
                this.userLocation.lng,
                location.lat,
                location.lng
            );
            if (distance < minDistance) {
                minDistance = distance;
                nearest = location;
            }
        }

        return { location: nearest, distance: minDistance };
    }

    purchaseItem(itemId) {
        const item = this.shopItems.find(i => i.id === itemId);
        if (!item) return { success: false, message: 'آیتم یافت نشد' };

        if (item.isPurchased) {
            return { success: false, message: 'این آیتم قبلاً خریداری شده است!' };
        }

        if (this.userPoints < item.price) {
            const needed = item.price - this.userPoints;
            return { success: false, message: `امتیاز کافی ندارید. به ${needed} امتیاز دیگر نیاز دارید.` };
        }

        this.userPoints -= item.price;
        item.isPurchased = true;
        this.saveData();
        return { success: true, message: 'خرید با موفقیت انجام شد! 🎉' };
    }

    resetProgress() {
        this.userPoints = 0;
        this.gameLocations.forEach(loc => loc.isCompleted = false);
        this.shopItems.forEach(item => item.isPurchased = false);
        this.saveData();
    }

    updateUI() {
        // Update points displays
        document.getElementById('headerPoints').textContent = this.userPoints;
        document.getElementById('shopPoints').textContent = this.userPoints;
        document.getElementById('profilePoints').textContent = this.userPoints;

        // Update profile stats
        const completed = this.gameLocations.filter(loc => loc.isCompleted).length;
        const total = this.gameLocations.length;
        document.getElementById('completedLocations').textContent = `${completed} از ${total}`;

        const purchased = this.shopItems.filter(item => item.isPurchased).length;
        const totalItems = this.shopItems.length;
        document.getElementById('purchasedItems').textContent = `${purchased} از ${totalItems}`;

        const percentage = (completed / total) * 100;
        document.getElementById('progressFill').style.width = `${percentage}%`;
        document.getElementById('progressText').textContent = `${Math.round(percentage)}%`;

        // Update markers on map
        if (this.map) {
            this.updateMarkers();
        }

        // Update nearest location card
        this.updateNearestLocationCard();

        // Update locations list
        this.renderLocationsList();

        // Update shop
        this.renderShop();
    }

    updateNearestLocationCard() {
        const card = document.getElementById('nearestLocationCard');
        const nearest = this.getNearestIncompleteLocation();

        if (!nearest) {
            card.style.display = 'none';
            return;
        }

        card.style.display = 'block';
        document.getElementById('nearestName').textContent = nearest.location.name;
        document.getElementById('nearestDesc').textContent = nearest.location.description;
        document.getElementById('nearestPoints').textContent = nearest.location.points;

        const distance = nearest.distance;
        const distanceText = distance < 1000
            ? `${Math.round(distance)} متر`
            : `${(distance / 1000).toFixed(1)} کیلومتر`;
        document.getElementById('nearestDistance').textContent = distanceText;
    }

    renderLocationsList() {
        const container = document.getElementById('locationsList');
        container.innerHTML = '';

        this.gameLocations.forEach(location => {
            const item = document.createElement('div');
            item.className = 'location-item';

            const distance = this.userLocation
                ? this.calculateDistance(
                    this.userLocation.lat,
                    this.userLocation.lng,
                    location.lat,
                    location.lng
                  )
                : 0;

            const distanceText = distance < 1000
                ? `${Math.round(distance)} متر`
                : `${(distance / 1000).toFixed(1)} کیلومتر`;

            item.innerHTML = `
                <div class="location-header">
                    <div class="location-info">
                        <h3>${location.name}</h3>
                        <p>${location.description}</p>
                    </div>
                    <div class="location-icon ${location.isCompleted ? 'completed' : 'active'}">
                        <i class="fas ${location.isCompleted ? 'fa-check-circle' : 'fa-map-pin'}"></i>
                    </div>
                </div>
                <div class="location-footer">
                    <div class="location-status ${location.isCompleted ? 'completed' : 'distance'}">
                        ${location.isCompleted 
                            ? '<i class="fas fa-check-circle"></i> تکمیل شده'
                            : distanceText
                        }
                    </div>
                    <div class="points">
                        <i class="fas fa-star"></i>
                        <span>${location.points}</span>
                    </div>
                </div>
            `;

            container.appendChild(item);
        });
    }

    renderShop() {
        const container = document.getElementById('shopGrid');
        container.innerHTML = '';

        this.shopItems.forEach(item => {
            const card = document.createElement('div');
            card.className = `shop-item ${item.isPurchased ? 'purchased' : 'available'}`;

            card.innerHTML = `
                <i class="fas ${item.icon}"></i>
                <h3>${item.name}</h3>
                <p>${item.description}</p>
                ${item.isPurchased
                    ? '<button class="purchased-badge"><i class="fas fa-check"></i> خریداری شده</button>'
                    : `<button class="buy-button" onclick="app.handlePurchase('${item.id}')">
                         <i class="fas fa-star"></i> ${item.price}
                       </button>`
                }
            `;

            container.appendChild(card);
        });
    }

    handlePurchase(itemId) {
        const result = this.purchaseItem(itemId);
        const modal = document.getElementById('purchaseModal');
        const title = document.getElementById('purchaseTitle');
        const message = document.getElementById('purchaseMessage');

        title.textContent = result.success ? 'خرید موفق' : 'خطا';
        message.textContent = result.message;
        modal.classList.add('show');

        if (result.success) {
            this.updateUI();
        }
    }
}

// App Instance
const app = new GameManager();

// Initialize Map
function initMap() {
    app.map = L.map('map').setView([35.6997, 51.3380], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(app.map);

    app.updateMarkers();
}

// Update Map Markers
app.updateMarkers = function() {
    // Clear existing markers
    this.markers.forEach(marker => marker.remove());
    this.markers = [];

    // Add location markers
    this.gameLocations.forEach(location => {
        const icon = L.divIcon({
            html: `<div class="custom-marker ${location.isCompleted ? 'marker-completed' : 'marker-active'}">
                     <i class="fas ${location.isCompleted ? 'fa-check' : 'fa-map-pin'}"></i>
                   </div>`,
            className: '',
            iconSize: [40, 40]
        });

        const marker = L.marker([location.lat, location.lng], { icon })
            .addTo(this.map)
            .bindPopup(`
                <div style="text-align: center; direction: rtl;">
                    <strong>${location.name}</strong><br>
                    ${location.description}<br>
                    <span style="color: #FFD700;">★ ${location.points}</span>
                </div>
            `);

        this.markers.push(marker);
    });

    // Add user marker if available
    if (this.userLocation) {
        const userIcon = L.divIcon({
            html: '<div class="custom-marker" style="background: #F44336;"><i class="fas fa-user"></i></div>',
            className: '',
            iconSize: [40, 40]
        });

        const userMarker = L.marker([this.userLocation.lat, this.userLocation.lng], { icon })
            .addTo(this.map);

        this.markers.push(userMarker);
    }
};

// Geolocation
function startGeolocation() {
    if ('geolocation' in navigator) {
        app.watchId = navigator.geolocation.watchPosition(
            position => {
                app.userLocation = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                };

                // Center map on first location
                if (app.map && !app.map._moved) {
                    app.map.setView([app.userLocation.lat, app.userLocation.lng], 15);
                    app.map._moved = true;
                }

                app.checkLocationCompletion();
                app.updateUI();
            },
            error => {
                console.error('Geolocation error:', error);
            },
            {
                enableHighAccuracy: true,
                maximumAge: 0,
                timeout: 5000
            }
        );
    } else {
        alert('موقعیت‌یابی در مرورگر شما پشتیبانی نمی‌شود');
    }
}

// Tab Navigation
document.querySelectorAll('.nav-item').forEach(button => {
    button.addEventListener('click', () => {
        const tabId = button.dataset.tab;

        // Update active states
        document.querySelectorAll('.nav-item').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));

        button.classList.add('active');
        document.getElementById(tabId).classList.add('active');

        // Invalidate map size when switching to map tab
        if (tabId === 'mapTab' && app.map) {
            setTimeout(() => app.map.invalidateSize(), 100);
        }
    });
});

// Modal Handlers
document.getElementById('closeSuccess').addEventListener('click', () => {
    document.getElementById('successModal').classList.remove('show');
});

document.getElementById('closePurchase').addEventListener('click', () => {
    document.getElementById('purchaseModal').classList.remove('show');
});

document.getElementById('resetButton').addEventListener('click', () => {
    document.getElementById('resetModal').classList.add('show');
});

document.getElementById('confirmReset').addEventListener('click', () => {
    app.resetProgress();
    app.updateUI();
    document.getElementById('resetModal').classList.remove('show');
});

document.getElementById('cancelReset').addEventListener('click', () => {
    document.getElementById('resetModal').classList.remove('show');
});

// PWA Install
let deferredPrompt;

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    document.getElementById('installPrompt').style.display = 'block';
});

document.getElementById('installButton').addEventListener('click', async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === 'accepted') {
        document.getElementById('installPrompt').style.display = 'none';
    }

    deferredPrompt = null;
});

document.getElementById('dismissInstall').addEventListener('click', () => {
    document.getElementById('installPrompt').style.display = 'none';
});

// Initialize App
window.addEventListener('load', () => {
    setTimeout(() => {
        document.getElementById('loadingScreen').style.display = 'none';
        document.getElementById('app').style.display = 'flex';

        initMap();
        startGeolocation();
        app.updateUI();

        // Register service worker
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('sw.js');
        }
    }, 1500);
});
