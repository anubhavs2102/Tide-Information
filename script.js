// Global variables
let userLocation = null;
let tideData = null;
let currentTimeInterval = null;
let map = null;
let tideChart = null;

// API Configuration
const WORLD_TIDES_API_KEY = 'YOUR_API_KEY_HERE'; // You'll need to get this from WorldTides API
const WORLD_TIDES_BASE_URL = 'https://www.worldtides.info/api/v2';

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

async function initializeApp() {
    try {
        showLoading();
        
        // Check for saved location first
        const savedLocation = getSavedLocation();
        if (savedLocation) {
            userLocation = savedLocation;
            await loadTideData();
            showMainContent();
        } else {
            // Get user's current location
            await getUserLocation();
        }
        
        // Start current time updates
        startCurrentTimeUpdates();
        
    } catch (error) {
        console.error('Error initializing app:', error);
        showError('Failed to initialize the application. Please try again.');
    }
}

// Location Services
async function getUserLocation() {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new Error('Geolocation is not supported by this browser.'));
            return;
        }

        const options = {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 300000 // 5 minutes
        };

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                userLocation = {
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                    accuracy: position.coords.accuracy
                };
                
                // Save location to localStorage
                saveLocation(userLocation);
                
                // Load tide data
                await loadTideData();
                showMainContent();
                resolve(userLocation);
            },
            (error) => {
                console.error('Geolocation error:', error);
                let errorMessage = 'Unable to get your location. ';
                
                switch(error.code) {
                    case error.PERMISSION_DENIED:
                        errorMessage += 'Please allow location access and try again.';
                        break;
                    case error.POSITION_UNAVAILABLE:
                        errorMessage += 'Location information is unavailable.';
                        break;
                    case error.TIMEOUT:
                        errorMessage += 'Location request timed out.';
                        break;
                    default:
                        errorMessage += 'An unknown error occurred.';
                        break;
                }
                
                showError(errorMessage);
                reject(error);
            },
            options
        );
    });
}

// Tide Data API
async function loadTideData() {
    try {
        if (!userLocation) {
            throw new Error('No user location available');
        }

        // For demo purposes, we'll use mock data since we need an API key
        // In a real implementation, you would use the WorldTides API
        tideData = await getMockTideData();
        
        updateTideDisplay();
        updateLocationDisplay();
        
        // Initialize map with a small delay to ensure DOM is ready
        setTimeout(() => {
            initializeMap();
        }, 200);
        
        createTideChart();
        updateSmartFeatures();
        
    } catch (error) {
        console.error('Error loading tide data:', error);
        showError('Failed to load tide data. Please try again.');
    }
}

// Mock tide data for demonstration
async function getMockTideData() {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const now = moment();
    const today = now.format('YYYY-MM-DD');
    
    // Generate mock tide data for the next 24 hours
    const tides = [];
    let currentTime = now.clone();
    
    for (let i = 0; i < 4; i++) {
        const isHigh = i % 2 === 0;
        const height = isHigh ? 
            (2.5 + Math.random() * 1.5) : 
            (0.2 + Math.random() * 0.8);
        
        tides.push({
            time: currentTime.clone(),
            height: height,
            type: isHigh ? 'high' : 'low'
        });
        
        currentTime.add(6, 'hours');
    }
    
    // Calculate a realistic coast location (move towards nearest water)
    // This is a simplified calculation - in reality, you'd use a proper coastline API
    const coastLat = userLocation.latitude + (Math.random() - 0.5) * 0.1; // ±0.05 degrees
    const coastLng = userLocation.longitude + (Math.random() - 0.5) * 0.1; // ±0.05 degrees
    
    return {
        location: {
            name: 'Nearest Coastal Point',
            latitude: coastLat,
            longitude: coastLng
        },
        tides: tides,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
    };
}

// Real API call (commented out - requires API key)
/*
async function getRealTideData() {
    const params = new URLSearchParams({
        key: WORLD_TIDES_API_KEY,
        lat: userLocation.latitude,
        lon: userLocation.longitude,
        length: 1, // 1 day
        step: 60, // 1 hour steps
        datum: 'CD' // Chart Datum
    });
    
    const response = await fetch(`${WORLD_TIDES_BASE_URL}?${params}`);
    
    if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
    }
    
    const data = await response.json();
    return processTideData(data);
}
*/

// Update tide display
function updateTideDisplay() {
    if (!tideData || !tideData.tides) return;
    
    const now = moment();
    const nextHigh = tideData.tides.find(tide => 
        tide.type === 'high' && tide.time.isAfter(now)
    );
    const nextLow = tideData.tides.find(tide => 
        tide.type === 'low' && tide.time.isAfter(now)
    );
    
    if (nextHigh) {
        document.getElementById('high-tide-time').textContent = nextHigh.time.format('HH:mm');
        document.getElementById('high-tide-height').textContent = `${nextHigh.height.toFixed(2)}m`;
        document.getElementById('time-until-high').textContent = 
            `in ${getTimeUntil(nextHigh.time)}`;
    }
    
    if (nextLow) {
        document.getElementById('low-tide-time').textContent = nextLow.time.format('HH:mm');
        document.getElementById('low-tide-height').textContent = `${nextLow.height.toFixed(2)}m`;
        document.getElementById('time-until-low').textContent = 
            `in ${getTimeUntil(nextLow.time)}`;
    }
}

// Update location display
function updateLocationDisplay() {
    if (!tideData || !userLocation) return;
    
    document.getElementById('coast-name').textContent = tideData.location.name;
    document.getElementById('location-details').textContent = 
        `Nearest coastal point to your location`;
    document.getElementById('latitude').textContent = userLocation.latitude.toFixed(4);
    document.getElementById('longitude').textContent = userLocation.longitude.toFixed(4);
}

// Current time updates
function startCurrentTimeUpdates() {
    updateCurrentTime();
    currentTimeInterval = setInterval(updateCurrentTime, 1000);
}

function updateCurrentTime() {
    const now = moment();
    document.getElementById('current-time').textContent = now.format('HH:mm:ss');
    document.getElementById('timezone').textContent = now.format('z');
    
    // Update time until next tide
    updateTideDisplay();
}

function getTimeUntil(targetTime) {
    const now = moment();
    const duration = moment.duration(targetTime.diff(now));
    
    if (duration.asMilliseconds() < 0) {
        return 'passed';
    }
    
    const hours = Math.floor(duration.asHours());
    const minutes = duration.minutes();
    
    if (hours > 0) {
        return `${hours}h ${minutes}m`;
    } else {
        return `${minutes}m`;
    }
}

// Map initialization
function initializeMap() {
    if (!userLocation) {
        console.log('No user location available for map');
        return;
    }
    
    const mapElement = document.getElementById('location-map');
    if (!mapElement) {
        console.log('Map element not found');
        return;
    }
    
    console.log('Initializing map with location:', userLocation);
    
    // Clear any existing map
    if (map) {
        map.remove();
        map = null;
    }
    
    // Wait a bit for the DOM to be ready
    setTimeout(() => {
        // Initialize map with user location
        map = L.map('location-map', {
            center: [userLocation.latitude, userLocation.longitude],
            zoom: 15,
            zoomControl: true,
            scrollWheelZoom: true,
            doubleClickZoom: true,
            boxZoom: true,
            keyboard: true,
            dragging: true
        });
        
        // Add tile layer with better attribution
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19,
            minZoom: 1
        }).addTo(map);
        
        // Add user location marker with custom icon
        const userIcon = L.divIcon({
            className: 'user-location-marker',
            html: '<div style="background: #e74c3c; border: 3px solid white; border-radius: 50%; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 6px rgba(0,0,0,0.3);"><i class="fas fa-user" style="color: white; font-size: 14px;"></i></div>',
            iconSize: [30, 30],
            iconAnchor: [15, 15]
        });
        
        const userMarker = L.marker([userLocation.latitude, userLocation.longitude], {
            icon: userIcon
        }).addTo(map);
        
        userMarker.bindPopup(`
            <div style="text-align: center; min-width: 200px;">
                <b style="color: #e74c3c; font-size: 16px;">📍 Your Exact Location</b><br><br>
                <strong>Latitude:</strong> ${userLocation.latitude.toFixed(6)}<br>
                <strong>Longitude:</strong> ${userLocation.longitude.toFixed(6)}<br>
                <small style="color: #666;">Accuracy: ±${userLocation.accuracy ? Math.round(userLocation.accuracy) : 'N/A'}m</small>
            </div>
        `).openPopup();
        
        // Add coast marker if available
        if (tideData && tideData.location) {
            const coastIcon = L.divIcon({
                className: 'coast-location-marker',
                html: '<div style="background: #4fc3f7; border: 3px solid white; border-radius: 50%; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 6px rgba(0,0,0,0.3);"><i class="fas fa-water" style="color: white; font-size: 14px;"></i></div>',
                iconSize: [30, 30],
                iconAnchor: [15, 15]
            });
            
            const coastMarker = L.marker([tideData.location.latitude, tideData.location.longitude], {
                icon: coastIcon
            }).addTo(map);
            
            coastMarker.bindPopup(`
                <div style="text-align: center; min-width: 200px;">
                    <b style="color: #4fc3f7; font-size: 16px;">🌊 Nearest Coast</b><br><br>
                    <strong>${tideData.location.name}</strong><br>
                    <strong>Latitude:</strong> ${tideData.location.latitude.toFixed(6)}<br>
                    <strong>Longitude:</strong> ${tideData.location.longitude.toFixed(6)}
                </div>
            `);
            
            // Fit map to show both markers with padding
            const group = new L.featureGroup([userMarker, coastMarker]);
            map.fitBounds(group.getBounds().pad(0.1));
        } else {
            // If no coast data, just center on user location with good zoom
            map.setView([userLocation.latitude, userLocation.longitude], 15);
        }
        
        // Add a circle to show location accuracy
        if (userLocation.accuracy && userLocation.accuracy < 1000) {
            L.circle([userLocation.latitude, userLocation.longitude], {
                color: '#e74c3c',
                fillColor: '#e74c3c',
                fillOpacity: 0.1,
                radius: userLocation.accuracy,
                weight: 2
            }).addTo(map);
        }
        
        // Force a resize to ensure proper rendering
        setTimeout(() => {
            if (map) {
                map.invalidateSize();
            }
        }, 100);
        
        console.log('Map initialized successfully with user location:', userLocation);
    }, 100);
}

// Tide chart creation
function createTideChart() {
    if (!tideData || !tideData.tides) return;
    
    const ctx = document.getElementById('tide-chart').getContext('2d');
    
    // Prepare chart data
    const labels = tideData.tides.map(tide => tide.time.format('HH:mm'));
    const heights = tideData.tides.map(tide => tide.height);
    const colors = tideData.tides.map(tide => tide.type === 'high' ? '#4fc3f7' : '#ff7043');
    
    if (tideChart) {
        tideChart.destroy();
    }
    
    tideChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Tide Height (m)',
                data: heights,
                borderColor: '#4fc3f7',
                backgroundColor: 'rgba(79, 195, 247, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: colors,
                pointBorderColor: colors,
                pointRadius: 6,
                pointHoverRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Height (meters)'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Time'
                    }
                }
            },
            elements: {
                point: {
                    borderWidth: 2
                }
            }
        }
    });
}

// Smart features
function updateSmartFeatures() {
    updateFishingInfo();
    updateSunInfo();
    updateBeachInfo();
}

function updateFishingInfo() {
    const now = moment();
    const nextHigh = tideData.tides.find(tide => 
        tide.type === 'high' && tide.time.isAfter(now)
    );
    const nextLow = tideData.tides.find(tide => 
        tide.type === 'low' && tide.time.isAfter(now)
    );
    
    let fishingInfo = '';
    
    if (nextHigh && nextLow) {
        const highTime = nextHigh.time;
        const lowTime = nextLow.time;
        
        // Best fishing is typically 1-2 hours before high tide
        const bestFishingStart = highTime.clone().subtract(2, 'hours');
        const bestFishingEnd = highTime.clone().subtract(1, 'hour');
        
        if (now.isBetween(bestFishingStart, bestFishingEnd)) {
            fishingInfo = '🎣 Excellent fishing conditions now!';
        } else if (now.isBefore(bestFishingStart)) {
            fishingInfo = `🎣 Best fishing: ${bestFishingStart.format('HH:mm')} - ${bestFishingEnd.format('HH:mm')}`;
        } else {
            fishingInfo = `🎣 Next good fishing: ${bestFishingStart.format('HH:mm')} - ${bestFishingEnd.format('HH:mm')}`;
        }
    }
    
    document.getElementById('fishing-info').textContent = fishingInfo;
}

function updateSunInfo() {
    const now = moment();
    const sunrise = now.clone().hour(6).minute(30); // Mock sunrise
    const sunset = now.clone().hour(18).minute(45); // Mock sunset
    
    let sunInfo = '';
    
    if (now.isBefore(sunrise)) {
        sunInfo = `🌅 Sunrise: ${sunrise.format('HH:mm')}`;
    } else if (now.isBefore(sunset)) {
        sunInfo = `🌅 Sunset: ${sunset.format('HH:mm')}`;
    } else {
        sunInfo = `🌅 Next sunrise: ${sunrise.add(1, 'day').format('HH:mm')}`;
    }
    
    document.getElementById('sun-info').textContent = sunInfo;
}

function updateBeachInfo() {
    const now = moment();
    const nextHigh = tideData.tides.find(tide => 
        tide.type === 'high' && tide.time.isAfter(now)
    );
    
    let beachInfo = '';
    
    if (nextHigh) {
        const timeToHigh = moment.duration(nextHigh.time.diff(now));
        const hoursToHigh = timeToHigh.asHours();
        
        if (hoursToHigh < 2) {
            beachInfo = '🏖️ High tide soon - beach area will be smaller';
        } else if (hoursToHigh > 4) {
            beachInfo = '🏖️ Low tide period - more beach area available';
        } else {
            beachInfo = '🏖️ Moderate tide - good beach conditions';
        }
    }
    
    document.getElementById('beach-info').textContent = beachInfo;
}

// Local Storage
function saveLocation(location) {
    try {
        localStorage.setItem('tidesApp_location', JSON.stringify(location));
        localStorage.setItem('tidesApp_timestamp', Date.now().toString());
    } catch (error) {
        console.error('Error saving location:', error);
    }
}

function getSavedLocation() {
    try {
        const savedLocation = localStorage.getItem('tidesApp_location');
        const timestamp = localStorage.getItem('tidesApp_timestamp');
        
        if (savedLocation && timestamp) {
            const age = Date.now() - parseInt(timestamp);
            const maxAge = 24 * 60 * 60 * 1000; // 24 hours
            
            if (age < maxAge) {
                return JSON.parse(savedLocation);
            } else {
                // Clear expired data
                clearSavedLocation();
            }
        }
    } catch (error) {
        console.error('Error loading saved location:', error);
    }
    
    return null;
}

function clearSavedLocation() {
    try {
        localStorage.removeItem('tidesApp_location');
        localStorage.removeItem('tidesApp_timestamp');
    } catch (error) {
        console.error('Error clearing saved location:', error);
    }
}

// UI State Management
function showLoading() {
    document.getElementById('loading').classList.remove('hidden');
    document.getElementById('main-content').classList.add('hidden');
    document.getElementById('error-screen').classList.add('hidden');
}

function showMainContent() {
    document.getElementById('loading').classList.add('hidden');
    document.getElementById('main-content').classList.remove('hidden');
    document.getElementById('error-screen').classList.add('hidden');
}

function showError(message) {
    document.getElementById('loading').classList.add('hidden');
    document.getElementById('main-content').classList.add('hidden');
    document.getElementById('error-screen').classList.remove('hidden');
    document.getElementById('error-message').textContent = message;
}

// Event Listeners
document.getElementById('refresh-btn').addEventListener('click', async function() {
    try {
        showLoading();
        await getUserLocation();
        
        // Reinitialize map after refresh
        setTimeout(() => {
            if (userLocation) {
                initializeMap();
            }
        }, 500);
    } catch (error) {
        console.error('Error refreshing data:', error);
        showError('Failed to refresh data. Please try again.');
    }
});

document.getElementById('clear-storage-btn').addEventListener('click', function() {
    clearSavedLocation();
    showError('Saved location cleared. Please refresh to get your current location.');
});

document.getElementById('retry-btn').addEventListener('click', function() {
    initializeApp();
});

// Cleanup on page unload
window.addEventListener('beforeunload', function() {
    if (currentTimeInterval) {
        clearInterval(currentTimeInterval);
    }
});

// Handle online/offline status
window.addEventListener('online', function() {
    console.log('Connection restored');
});

window.addEventListener('offline', function() {
    console.log('Connection lost');
    showError('No internet connection. Some features may not work properly.');
});
