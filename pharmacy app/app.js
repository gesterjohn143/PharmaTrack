// Firebase configuration - Replace with your own config
const firebaseConfig = {
    apiKey: "AIzaSyA3heWdyCpvEns0sFkx8cRd_10Z6FunEZc",
    authDomain: "pharmatrack-b0ece.firebaseapp.com",
    projectId: "pharmatrack-b0ece",
    storageBucket: "pharmatrack-b0ece.firebasestorage.app",
    messagingSenderId: "442920472850",
    appId: "1:442920472850:web:fbdf440a64f7d57769e3cb"
};

// Initialize Firebase
try {
    firebase.initializeApp(firebaseConfig);
    console.log('Firebase initialized successfully');
} catch (error) {
    console.error('Firebase initialization error:', error);
    alert('Firebase initialization failed. Check your configuration.');
}

const auth = firebase.auth();
const db = firebase.firestore();

// Global variables
let currentUser = null;
let medicines = [];
let filteredMedicines = [];

// DOM elements
const loginSection = document.getElementById('loginSection');
const mainApp = document.getElementById('mainApp');
const loginForm = document.getElementById('loginForm');
const logoutBtn = document.getElementById('logoutBtn');
const userEmail = document.getElementById('userEmail');
const loginError = document.getElementById('loginError');
const loginErrorMessage = document.getElementById('loginErrorMessage');

// Medicine form elements
const medicineModal = document.getElementById('medicineModal');
const medicineForm = document.getElementById('medicineForm');
const modalTitle = document.getElementById('modalTitle');
const addMedicineBtn = document.getElementById('addMedicineBtn');
const cancelBtn = document.getElementById('cancelBtn');
const refreshBtn = document.getElementById('refreshBtn');

// Sales form elements
const salesModal = document.getElementById('salesModal');
const salesForm = document.getElementById('salesForm');
const salesBtn = document.getElementById('salesBtn');
const cancelSaleBtn = document.getElementById('cancelSaleBtn');
const saleMedicineSelect = document.getElementById('saleMedicineSelect');
const saleQuantity = document.getElementById('saleQuantity');
const salePrice = document.getElementById('salePrice');
const totalAmount = document.getElementById('totalAmount');
const availableStock = document.getElementById('availableStock');
const selectedMedicineType = document.getElementById('selectedMedicineType');

// Sales history elements
const salesHistoryBtn = document.getElementById('salesHistoryBtn');
const salesHistoryModal = document.getElementById('salesHistoryModal');
const closeSalesHistoryBtn = document.getElementById('closeSalesHistoryBtn');
const salesHistoryContainer = document.getElementById('salesHistoryContainer');
const salesCount = document.getElementById('salesCount');
const noSalesMessage = document.getElementById('noSalesMessage');

// Table and filter elements
const medicinesTableBody = document.getElementById('medicinesTableBody');
const noMedicinesMessage = document.getElementById('noMedicinesMessage');
const searchInput = document.getElementById('searchInput');
const filterSelect = document.getElementById('filterSelect');

// Statistics elements
const totalMedicines = document.getElementById('totalMedicines');
const expiringSoon = document.getElementById('expiringSoon');
const expiredCount = document.getElementById('expiredCount');
const validCount = document.getElementById('validCount');
const totalSales = document.getElementById('totalSales');

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    // Force hide loading overlay on page load
    hideLoading();
    
    // Check auth state
    auth.onAuthStateChanged(user => {
        console.log('Auth state changed:', user ? user.email : 'No user');
        if (user) {
            currentUser = user;
            userEmail.textContent = user.email;
            console.log('User authenticated, showing main app');
            showMainApp();
            loadMedicines();
            showWelcomeModal();
        } else {
            currentUser = null;
            console.log('No user authenticated, showing login');
            showLogin();
        }
    });

    // Event listeners
    loginForm.addEventListener('submit', handleLogin);
    logoutBtn.addEventListener('click', handleLogout);
    
    // Add debugging for add medicine button
    if (addMedicineBtn) {
        console.log('addMedicineBtn found, adding event listener');
        addMedicineBtn.addEventListener('click', function(e) {
            console.log('Add medicine button clicked!');
            e.preventDefault();
            showAddMedicineModal();
        });
    } else {
        console.error('addMedicineBtn not found!');
    }
    
    // Add debugging for medicine form
    console.log('medicineForm element:', medicineForm);
    if (medicineForm) {
        console.log('Adding submit event listener to medicineForm');
        medicineForm.addEventListener('submit', function(e) {
            console.log('Medicine form submit event triggered!');
            handleMedicineSubmit(e);
        });
    } else {
        console.error('medicineForm not found!');
    }
    
    // Add direct click handler for save button as backup
    const saveBtn = document.getElementById('saveBtn');
    if (saveBtn) {
        console.log('Adding click handler to save button');
        saveBtn.addEventListener('click', function(e) {
            console.log('Save button clicked directly!');
            e.preventDefault();
            if (medicineForm) {
                handleMedicineSubmit(e);
            }
        });
    } else {
        console.error('Save button not found!');
    }
    
    // Add debugging for refresh button
    if (refreshBtn) {
        console.log('refreshBtn found, adding event listener');
        refreshBtn.addEventListener('click', function(e) {
            console.log('Refresh button clicked!');
            e.preventDefault();
            
            // Add visual feedback
            refreshBtn.classList.add('refresh-spinning');
            refreshBtn.disabled = true;
            
            // Refresh medicines data only
            setTimeout(() => {
                loadMedicines();
                showNotification('Medicine inventory refreshed!', 'success');
                
                // Remove visual feedback
                refreshBtn.classList.remove('refresh-spinning');
                refreshBtn.disabled = false;
            }, 500);
        });
    } else {
        console.error('refreshBtn not found!');
    }
    
    cancelBtn.addEventListener('click', hideMedicineModal);
    
    // Sales event listeners
    if (salesBtn) {
        salesBtn.addEventListener('click', showSalesModal);
    }
    
    if (cancelSaleBtn) {
        cancelSaleBtn.addEventListener('click', hideSalesModal);
    }
    
    if (salesForm) {
        salesForm.addEventListener('submit', handleSaleSubmit);
    }
    
    // Sales form field listeners
    if (saleMedicineSelect) {
        saleMedicineSelect.addEventListener('change', updateSaleForm);
    }
    
    if (saleQuantity) {
        saleQuantity.addEventListener('input', calculateTotal);
    }
    
    // Sales history event listeners
    if (salesHistoryBtn) {
        salesHistoryBtn.addEventListener('click', showSalesHistoryModal);
    }
    
    if (closeSalesHistoryBtn) {
        closeSalesHistoryBtn.addEventListener('click', hideSalesHistoryModal);
    }
    
    searchInput.addEventListener('input', filterMedicines);
    filterSelect.addEventListener('change', filterMedicines);
});

// Authentication functions
function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    console.log('Attempting login with email:', email);
    showLoading();

    auth.signInWithEmailAndPassword(email, password)
        .then((userCredential) => {
            console.log('Login successful:', userCredential.user.email);
            hideLoginError();
            loginForm.reset();
        })
        .catch(error => {
            console.error('Login error:', error);
            hideLoading();
            showLoginError(error.message);
        });
}

function handleSignup() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    if (!email || !password) {
        showLoginError('Please enter email and password');
        return;
    }

    auth.createUserWithEmailAndPassword(email, password)
        .then(() => {
            hideLoginError();
            loginForm.reset();
        })
        .catch(error => {
            showLoginError(error.message);
        });
}

function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        auth.signOut();
    }
}

function showLoginError(message) {
    loginErrorMessage.textContent = message;
    loginError.classList.remove('hidden');
}

function hideLoginError() {
    loginError.classList.add('hidden');
}

// UI functions
function showLogin() {
    console.log('Showing login screen');
    loginSection.classList.remove('hidden');
    mainApp.classList.add('hidden');
    hideLoading();
    hideAllModals();
}

function showMainApp() {
    console.log('Showing main app');
    loginSection.classList.add('hidden');
    mainApp.classList.remove('hidden');
    
    // Ensure loading overlay is hidden
    hideLoading();
    
    // Ensure body is interactive
    document.body.style.pointerEvents = 'auto';
    document.body.style.overflow = 'auto';
    document.body.style.opacity = '1';
    document.body.style.filter = 'none';
}

function hideAllModals() {
    // Hide medicine modal specifically
    if (medicineModal) {
        medicineModal.classList.add('hidden');
        medicineModal.style.display = 'none';
        medicineModal.style.pointerEvents = 'none';
    }
    
    // Hide any other modals
    const modals = document.querySelectorAll('[id*="modal"], [class*="modal"]');
    modals.forEach(modal => {
        modal.classList.add('hidden');
        modal.style.display = 'none';
        modal.style.pointerEvents = 'none';
    });
}


// Loading functions
function showLoading() {
    const loadingOverlay = document.getElementById('loadingOverlay');
    if (loadingOverlay) {
        console.log('Showing loading overlay');
        loadingOverlay.classList.remove('hidden');
        loadingOverlay.style.display = 'flex';
    } else {
        console.log('Loading overlay element not found');
    }
}

function hideLoading() {
    const loadingOverlay = document.getElementById('loadingOverlay');
    if (loadingOverlay) {
        console.log('Hiding loading overlay');
        loadingOverlay.classList.add('hidden');
        loadingOverlay.style.display = 'none';
        loadingOverlay.style.visibility = 'hidden';
        loadingOverlay.style.opacity = '0';
        loadingOverlay.style.pointerEvents = 'none';
    } else {
        console.log('Loading overlay element not found');
    }
    
    // Ensure body is not blocked
    document.body.style.pointerEvents = 'auto';
    document.body.style.overflow = 'auto';
    document.body.style.opacity = '1';
    document.body.style.filter = 'none';
}

// Medicine functions
function showAddMedicineModal() {
    console.log('showAddMedicineModal called');
    console.log('medicineModal element:', medicineModal);
    
    if (!medicineModal) {
        console.error('medicineModal element not found!');
        return;
    }
    
    modalTitle.textContent = 'Add New Medicine';
    medicineForm.reset();
    document.getElementById('medicineId').value = '';
    
    console.log('Removing hidden class from modal');
    medicineModal.classList.remove('hidden');
    medicineModal.style.display = 'flex';
    medicineModal.style.visibility = 'visible';
    medicineModal.style.opacity = '1';
    medicineModal.style.pointerEvents = 'auto';
    
    console.log('Modal classes after show:', medicineModal.className);
    console.log('Modal styles after show:', medicineModal.style.cssText);
}

function hideMedicineModal() {
    console.log('hideMedicineModal called');
    console.log('medicineModal element:', medicineModal);
    
    if (!medicineModal) {
        console.error('medicineModal element not found!');
        return;
    }
    
    medicineModal.classList.add('hidden');
    medicineModal.style.display = 'none';
    medicineModal.style.visibility = 'hidden';
    medicineModal.style.opacity = '0';
    medicineModal.style.pointerEvents = 'none';
    
    console.log('Modal classes after hide:', medicineModal.className);
}

// Sales functions
function showSalesModal() {
    console.log('showSalesModal called');
    
    if (!salesModal) {
        console.error('salesModal element not found!');
        return;
    }
    
    // Populate medicine dropdown
    populateMedicineDropdown();
    
    // Reset form
    salesForm.reset();
    salePrice.value = '';
    totalAmount.value = '';
    availableStock.textContent = '0';
    selectedMedicineType.textContent = '-';
    
    // Show modal
    salesModal.classList.remove('hidden');
    salesModal.style.display = 'flex';
    salesModal.style.visibility = 'visible';
    salesModal.style.opacity = '1';
    salesModal.style.pointerEvents = 'auto';
}

function hideSalesModal() {
    console.log('hideSalesModal called');
    
    if (!salesModal) {
        console.error('salesModal element not found!');
        return;
    }
    
    salesModal.classList.add('hidden');
    salesModal.style.display = 'none';
    salesModal.style.visibility = 'hidden';
    salesModal.style.opacity = '0';
    salesModal.style.pointerEvents = 'none';
}
 
function showSalesHistoryModal() {
    if (!salesHistoryModal) return;

    salesHistoryModal.classList.remove('hidden');
    
    salesHistoryModal.style.display = 'flex';
    salesHistoryModal.style.visibility = 'visible';
    salesHistoryModal.style.opacity = '1';
    salesHistoryModal.style.pointerEvents = 'auto';
    
    loadSalesHistory();
}

function hideSalesHistoryModal() {
    if (!salesHistoryModal) return;

    salesHistoryModal.classList.add('hidden');
    
    salesHistoryModal.style.display = 'none';
    salesHistoryModal.style.visibility = 'hidden';
    salesHistoryModal.style.opacity = '0';
    salesHistoryModal.style.pointerEvents = 'none';
}

function loadSalesHistory() {
    if (!salesHistoryContainer) return;
    if (!currentUser) {
        if (typeof showNotification === 'function') {
            showNotification('Please login to view sales history', 'error');
        }
        return;
    }
    
    showLoading();
    
    db.collection('sales')
        .where('userId', '==', currentUser.uid)
        .get()
        .then(snapshot => {
            hideLoading();
            salesHistoryContainer.innerHTML = '';

            if (salesCount) {
                salesCount.textContent = String(snapshot.size || 0);
            }
            
            if (snapshot.empty) {
                if (noSalesMessage) noSalesMessage.classList.remove('hidden');
                return;
            }
            
            if (noSalesMessage) noSalesMessage.classList.add('hidden');
            
            const sales = [];
            snapshot.forEach(doc => {
                sales.push({
                    id: doc.id,
                    ...(doc.data() || {})
                });
            });

            sales.sort((a, b) => {
                const aMs = a.createdAt && typeof a.createdAt.toDate === 'function'
                    ? a.createdAt.toDate().getTime()
                    : (a.saleDate ? Date.parse(a.saleDate) : 0);
                const bMs = b.createdAt && typeof b.createdAt.toDate === 'function'
                    ? b.createdAt.toDate().getTime()
                    : (b.saleDate ? Date.parse(b.saleDate) : 0);
                return bMs - aMs;
            });

            // Group sales by day
            const salesByDay = {};
            sales.forEach(sale => {
                const saleDate = sale.createdAt && typeof sale.createdAt.toDate === 'function'
                    ? sale.createdAt.toDate()
                    : (sale.saleDate ? new Date(sale.saleDate) : new Date());
                
                const dayKey = saleDate.toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                });
                
                if (!salesByDay[dayKey]) {
                    salesByDay[dayKey] = [];
                }
                salesByDay[dayKey].push(sale);
            });

            // Generate HTML for grouped sales
            let salesHtml = '';
            Object.keys(salesByDay).forEach(dayKey => {
                const daySales = salesByDay[dayKey];
                let dayTotal = 0;
                
                daySales.forEach(sale => {
                    const quantity = Number(sale.quantity || 0);
                    const unitPrice = Number(sale.unitPrice ?? sale.price ?? 0);
                    const total = Number(sale.totalAmount ?? sale.total ?? (quantity * unitPrice));
                    dayTotal += total;
                });

                salesHtml += `
                    <div class="mb-6">
                        <div class="bg-gray-100 rounded-lg p-4 mb-3">
                            <div class="flex justify-between items-center">
                                <h4 class="text-lg font-bold text-gray-800">${dayKey}</h4>
                                <div class="text-right">
                                    <span class="text-sm text-gray-600">${daySales.length} sales</span>
                                    <div class="text-lg font-bold text-green-600">₱${dayTotal.toFixed(2)}</div>
                                </div>
                            </div>
                        </div>
                        <div class="bg-white rounded-lg shadow-sm overflow-hidden">
                            <table class="w-full">
                                <thead class="bg-gray-50">
                                    <tr>
                                        <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Time</th>
                                        <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Medicine</th>
                                        <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                                        <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Batch</th>
                                        <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Qty</th>
                                        <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Unit Price</th>
                                        <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-gray-200">
                `;

                daySales.forEach(sale => {
                    const saleDate = sale.createdAt && typeof sale.createdAt.toDate === 'function'
                        ? sale.createdAt.toDate()
                        : (sale.saleDate ? new Date(sale.saleDate) : new Date());
                    
                    const time = saleDate.toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit'
                    });

                    const quantity = Number(sale.quantity || 0);
                    const unitPrice = Number(sale.unitPrice ?? sale.price ?? 0);
                    const total = Number(sale.totalAmount ?? sale.total ?? (quantity * unitPrice));

                    salesHtml += `
                        <tr>
                            <td class="px-4 py-2 text-sm text-gray-600">${time}</td>
                            <td class="px-4 py-2 text-sm font-bold text-gray-900">${sale.medicineName || sale.name || 'N/A'}</td>
                            <td class="px-4 py-2 text-sm font-semibold text-gray-600">${sale.medicineType || 'N/A'}</td>
                            <td class="px-4 py-2 text-sm text-gray-600">${sale.batchNumber || 'N/A'}</td>
                            <td class="px-4 py-2 text-sm font-bold text-gray-700">${quantity}</td>
                            <td class="px-4 py-2 text-sm text-gray-600">₱${unitPrice.toFixed(2)}</td>
                            <td class="px-4 py-2 text-sm font-bold text-green-600">₱${total.toFixed(2)}</td>
                        </tr>
                    `;
                });

                salesHtml += `
                                </tbody>
                            </table>
                        </div>
                    </div>
                `;
            });

            salesHistoryContainer.innerHTML = salesHtml;
        })
        .catch(error => {
            console.error('Error loading sales history:', error);
            hideLoading();

            if (salesHistoryContainer) salesHistoryContainer.innerHTML = '';
            if (salesCount) salesCount.textContent = '0';
            if (noSalesMessage) noSalesMessage.classList.remove('hidden');
            if (typeof showNotification === 'function') {
                const details = error && (error.code || error.message)
                    ? ` (${error.code || error.message})`
                    : '';
                showNotification(`Failed to load sales history${details}`, 'error');
            }
        });
}

function populateMedicineDropdown() {
    if (!saleMedicineSelect) return;
    
    // Clear existing options except the first one
    saleMedicineSelect.innerHTML = '<option value="">Select a medicine</option>';
    
    // Add medicines that have quantity > 0
    const availableMedicines = medicines.filter(m => m.quantity > 0);
    
    availableMedicines.forEach(medicine => {
        const option = document.createElement('option');
        option.value = medicine.id;
        option.textContent = `${medicine.name} (Stock: ${medicine.quantity})`;
        saleMedicineSelect.appendChild(option);
    });
}

function updateSaleForm() {
    const selectedMedicineId = saleMedicineSelect.value;
    
    if (!selectedMedicineId) {
        salePrice.value = '';
        totalAmount.value = '';
        availableStock.textContent = '0';
        selectedMedicineType.textContent = '-';
        return;
    }
    
    const medicine = medicines.find(m => m.id === selectedMedicineId);
    
    if (medicine) {
        salePrice.value = medicine.price || '0.00';
        availableStock.textContent = medicine.quantity;
        selectedMedicineType.textContent = medicine.medicineType || 'N/A';
        
        // Set max quantity for the sale
        saleQuantity.max = medicine.quantity;
        saleQuantity.placeholder = `Max: ${medicine.quantity}`;
        
        calculateTotal();
    }
}

function calculateTotal() {
    const quantity = parseInt(saleQuantity.value) || 0;
    const price = parseFloat(salePrice.value) || 0;
    const total = quantity * price;
    totalAmount.value = total.toFixed(2);
}

function buyMedicine(medicineId) {
    const medicine = medicines.find(m => m.id === medicineId);
    if (!medicine) return;
    
    if (medicine.quantity <= 0) {
        showNotification('This medicine is out of stock!', 'error');
        return;
    }
    
    // Show sales modal with pre-selected medicine
    showSalesModal();
    saleMedicineSelect.value = medicineId;
    updateSaleForm();
}

function handleSaleSubmit(e) {
    e.preventDefault();
    console.log('handleSaleSubmit called');
    
    const selectedMedicineId = saleMedicineSelect.value;
    const quantity = parseInt(saleQuantity.value);
    
    if (!selectedMedicineId || !quantity) {
        showNotification('Please select a medicine and enter quantity', 'error');
        return;
    }
    
    // Check if user is authenticated
    if (!currentUser) {
        showNotification('Please login to process sales', 'error');
        return;
    }
    
    console.log('Current user:', currentUser.uid);
    
    const medicine = medicines.find(m => m.id === selectedMedicineId);
    
    if (!medicine) {
        showNotification('Selected medicine not found', 'error');
        return;
    }
    
    if (quantity > medicine.quantity) {
        showNotification('Quantity exceeds available stock', 'error');
        return;
    }
    
    const saleData = {
        medicineId: selectedMedicineId,
        medicineName: medicine.name,
        medicineType: medicine.medicineType,
        batchNumber: medicine.batchNumber,
        quantity: quantity,
        unitPrice: parseFloat(medicine.price),
        totalAmount: quantity * parseFloat(medicine.price),
        saleDate: new Date().toISOString(),
        userId: currentUser.uid,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
    };
    
    console.log('Processing sale:', saleData);
    
    // Start the sale transaction
    showLoading();
    
    // Add sale record to Firestore with better error handling
    db.collection('sales').add(saleData)
        .then((saleRef) => {
            console.log('Sale recorded successfully with ID:', saleRef.id);
            
            // Update medicine quantity
            const newQuantity = medicine.quantity - quantity;
            console.log('Updating medicine quantity from', medicine.quantity, 'to', newQuantity);
            
            return db.collection('medicines').doc(selectedMedicineId).update({
                quantity: newQuantity
            });
        })
        .then(() => {
            console.log('Medicine quantity updated successfully');
            hideSalesModal();
            showNotification('Sale completed successfully!', 'success');
            
            // Reload medicines to update table
            loadMedicines();
            // Also reload sales to update total
            loadSales();
        })
        .catch(error => {
            console.error('Error processing sale:', error);
            console.error('Error code:', error.code);
            console.error('Error message:', error.message);
            
            // Specific error handling for permission issues
            if (error.code === 'permission-denied') {
                showNotification('Permission denied. Please check your Firebase security rules.', 'error');
                console.error('Permission denied - Check Firestore security rules for sales collection');
            } else if (error.code === 'unavailable') {
                showNotification('Service unavailable. Please check your internet connection.', 'error');
            } else if (error.code === 'unauthenticated') {
                showNotification('Authentication required. Please login again.', 'error');
            } else {
                showNotification('Error processing sale: ' + error.message, 'error');
            }
        })
        .finally(() => {
            hideLoading();
        });
}

function handleMedicineSubmit(e) {
    e.preventDefault();
    console.log('handleMedicineSubmit called');
    
    const medicineId = document.getElementById('medicineId').value;
    console.log('medicineId:', medicineId);
    
    const medicineData = {
        medicineType: document.getElementById('medicineType').value,
        name: document.getElementById('medicineName').value,
        batchNumber: document.getElementById('batchNumber').value,
        quantity: parseInt(document.getElementById('quantity').value),
        price: parseFloat(document.getElementById('price').value),
        expiryDate: document.getElementById('expiryDate').value,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
    };
    
    console.log('medicineData:', medicineData);
    console.log('currentUser:', currentUser);

    if (!currentUser) {
        console.error('No current user!');
        showNotification('Please login to add medicines', 'error');
        return;
    }

    if (medicineId) {
        // Update existing medicine
        console.log('Updating existing medicine');
        db.collection('medicines').doc(medicineId).update(medicineData)
            .then(() => {
                console.log('Medicine updated successfully');
                hideMedicineModal();
                showNotification('Medicine updated successfully!', 'success');
                loadMedicines();
            })
            .catch(error => {
                console.error('Error updating medicine:', error);
                showNotification('Error updating medicine: ' + error.message, 'error');
            });
    } else {
        // Add new medicine
        console.log('Adding new medicine');
        db.collection('medicines').add(medicineData)
            .then(() => {
                console.log('Medicine added successfully');
                hideMedicineModal();
                showNotification('Medicine added successfully!', 'success');
                loadMedicines();
            })
            .catch(error => {
                console.error('Error adding medicine:', error);
                showNotification('Error adding medicine: ' + error.message, 'error');
            });
    }
}

function loadMedicines() {
    try {
        // Try to load from localStorage first (shared)
        const localMedicines = JSON.parse(localStorage.getItem('pharmacy_medicines') || '[]');
        if (localMedicines.length > 0) {
            console.log('Loaded medicines from localStorage:', localMedicines.length);
            medicines = localMedicines;
            filteredMedicines = [...medicines];
            displayMedicines();
            updateStatistics();
            loadSales();
            
            // If we have local data, still try to update from Firestore in background
            if (navigator.onLine) {
                syncWithFirestore();
            }
            return;
        }
    } catch (error) {
        console.error('Error loading medicines from localStorage:', error);
    }

    // Fall back to Firestore if localStorage is empty or error
    if (!currentUser) {
        console.log('No current user, cannot load medicines');
        return;
    }

    console.log('Loading medicines from Firestore...');
    showLoading();
    
    db.collection('medicines')
        .get()
        .then(snapshot => {
            console.log('Medicines query successful, docs count:', snapshot.size);
            medicines = [];
            snapshot.forEach(doc => {
                medicines.push({
                    id: doc.id,
                    ...doc.data()
                });
            });
            
            // Save to localStorage for offline use (shared)
            try {
                localStorage.setItem('pharmacy_medicines', JSON.stringify(medicines));
                console.log('Saved medicines to localStorage');
            } catch (error) {
                console.error('Error saving to localStorage:', error);
            }
            
            // Sort and update UI
            medicines.sort((a, b) => {
                const aTime = a.createdAt ? (a.createdAt.toMillis ? a.createdAt.toMillis() : new Date(a.createdAt).getTime()) : 0;
                const bTime = b.createdAt ? (b.createdAt.toMillis ? b.createdAt.toMillis() : new Date(b.createdAt).getTime()) : 0;
                return bTime - aTime;
            });
            
            filteredMedicines = [...medicines];
            displayMedicines();
            updateStatistics();
            loadSales();
        })
        .catch(error => {
            console.error('Error loading medicines from Firestore:', error);
            showNotification('Error loading medicines. Using cached data if available.', 'warning');
        })
        .finally(() => {
            hideLoading();
        });
}

// Helper function to sync local data with Firestore
function syncWithFirestore() {
    if (!currentUser) return;
    
    console.log('Syncing with Firestore...');
    
    db.collection('medicines')
        .get()
        .then(snapshot => {
            const firestoreData = [];
            snapshot.forEach(doc => {
                firestoreData.push({
                    id: doc.id,
                    ...doc.data()
                });
            });
            
            // Update localStorage with fresh data (shared)
            localStorage.setItem('pharmacy_medicines', JSON.stringify(firestoreData));
            
            // Only update UI if there's a difference
            if (JSON.stringify(medicines) !== JSON.stringify(firestoreData)) {
                medicines = firestoreData;
                filteredMedicines = [...medicines];
                displayMedicines();
                updateStatistics();
                console.log('Updated UI with fresh Firestore data');
            }
        })
        .catch(error => {
            console.error('Error syncing with Firestore:', error);
        });
}

function loadSales() {
    if (!currentUser) return;

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfTomorrow = new Date(startOfToday);
    startOfTomorrow.setDate(startOfToday.getDate() + 1);
    
    db.collection('sales')
        .where('userId', '==', currentUser.uid)
        .get()
        .then(snapshot => {
            let totalSalesAmount = 0;
            snapshot.forEach(doc => {
                const sale = doc.data();

                const saleMs = sale && sale.createdAt && typeof sale.createdAt.toDate === 'function'
                    ? sale.createdAt.toDate().getTime()
                    : (sale && sale.saleDate ? Date.parse(sale.saleDate) : 0);

                if (saleMs >= startOfToday.getTime() && saleMs < startOfTomorrow.getTime()) {
                    totalSalesAmount += Number((sale && (sale.totalAmount ?? sale.total)) ?? 0);
                }
            });
            
            if (totalSales) {
                totalSales.textContent = '₱' + totalSalesAmount.toFixed(2);
            }
        })
        .catch(error => {
            console.error('Error loading sales:', error);
        });
}

function displayMedicines() {
    if (filteredMedicines.length === 0) {
        medicinesTableBody.innerHTML = '';
        noMedicinesMessage.classList.remove('hidden');
        return;
    }

    noMedicinesMessage.classList.add('hidden');
    
    medicinesTableBody.innerHTML = filteredMedicines.map(medicine => {
        const status = getMedicineStatus(medicine.expiryDate);
        const statusClass = getStatusClass(status);
        
        return `
            <tr>
                <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm font-bold text-gray-900">${medicine.name}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm font-semibold text-gray-600">${medicine.batchNumber}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm font-bold text-gray-700">${medicine.quantity}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm font-semibold text-gray-600">${medicine.medicineType || 'N/A'}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm font-bold text-gray-700">₱${medicine.price || '0.00'}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm font-semibold text-gray-600">${formatDate(medicine.expiryDate)}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <span class="status-badge font-bold ${statusClass}">${status}</span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button onclick="editMedicine('${medicine.id}')" class="action-btn edit-btn" title="Edit Medicine">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="deleteMedicine('${medicine.id}')" class="action-btn delete-btn" title="Delete Medicine">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

function editMedicine(medicineId) {
    const medicine = medicines.find(m => m.id === medicineId);
    if (!medicine) return;

    modalTitle.textContent = 'Edit Medicine';
    document.getElementById('medicineId').value = medicine.id;
    document.getElementById('medicineType').value = medicine.medicineType || '';
    document.getElementById('medicineName').value = medicine.name;
    document.getElementById('batchNumber').value = medicine.batchNumber;
    document.getElementById('quantity').value = medicine.quantity;
    document.getElementById('price').value = medicine.price || '';
    document.getElementById('expiryDate').value = medicine.expiryDate;
    
    // Show modal using the proper method
    medicineModal.classList.remove('hidden');
    medicineModal.style.display = 'flex';
    medicineModal.style.visibility = 'visible';
    medicineModal.style.opacity = '1';
    medicineModal.style.pointerEvents = 'auto';
}

function deleteMedicine(medicineId) {
    if (confirm('Are you sure you want to delete this medicine?')) {
        db.collection('medicines').doc(medicineId).delete()
            .then(() => {
                showNotification('Medicine deleted successfully!', 'success');
                loadMedicines();
            })
            .catch(error => {
                showNotification('Error deleting medicine: ' + error.message, 'error');
            });
    }
}

function filterMedicines() {
    const searchTerm = searchInput.value.toLowerCase();
    const filterValue = filterSelect.value;

    filteredMedicines = medicines.filter(medicine => {
        const matchesSearch = medicine.name.toLowerCase().includes(searchTerm) ||
                             medicine.batchNumber.toLowerCase().includes(searchTerm);
        
        let matchesFilter = true;
        if (filterValue !== 'all') {
            const status = getMedicineStatus(medicine.expiryDate);
            matchesFilter = status.toLowerCase() === filterValue.toLowerCase() ||
                           (filterValue === 'expiring' && status === 'Expiring Soon') ||
                           (filterValue === 'expired' && status === 'Expired') ||
                           (filterValue === 'valid' && status === 'Valid');
        }

        return matchesSearch && matchesFilter;
    });

    displayMedicines();
    updateStatistics();
}

function updateStatistics() {
    const stats = {
        total: filteredMedicines.length,
        expiring: 0,
        expired: 0,
        valid: 0
    };

    filteredMedicines.forEach(medicine => {
        const status = getMedicineStatus(medicine.expiryDate);
        if (status === 'Expiring Soon') stats.expiring++;
        else if (status === 'Expired') stats.expired++;
        else if (status === 'Valid') stats.valid++;
    });

    totalMedicines.textContent = stats.total;
    expiringSoon.textContent = stats.expiring;
    expiredCount.textContent = stats.expired;
    validCount.textContent = stats.valid;
}

// Utility functions
function getMedicineStatus(expiryDate) {
    const today = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = expiry - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
        return 'Expired';
    } else if (diffDays <= 30) {
        return 'Expiring Soon';
    } else {
        return 'Valid';
    }
}

function getStatusClass(status) {
    switch (status) {
        case 'Valid':
            return 'status-valid';
        case 'Expiring Soon':
            return 'status-expiring';
        case 'Expired':
            return 'status-expired';
        default:
            return '';
    }
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `${type}-message`;
    notification.textContent = message;
    
    const container = document.querySelector('main');
    container.insertBefore(notification, container.firstChild);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Close modal when clicking outside
medicineModal.addEventListener('click', function(e) {
    if (e.target === medicineModal) {
        hideMedicineModal();
    }
});

// Welcome Modal Functions
function showWelcomeModal() {
    const welcomeModal = document.getElementById('welcomeModal');
    const welcomeEmail = document.getElementById('welcomeEmail');
    
    if (welcomeModal && welcomeEmail && currentUser) {
        welcomeEmail.textContent = currentUser.email;
        welcomeModal.classList.remove('hidden');
        welcomeModal.style.display = 'flex';
    }
}

function hideWelcomeModal() {
    const welcomeModal = document.getElementById('welcomeModal');
    if (welcomeModal) {
        welcomeModal.classList.add('hidden');
        welcomeModal.style.display = 'none';
    }
}

// Set minimum date for expiry date to tomorrow
document.getElementById('expiryDate').min = new Date(Date.now() + 86400000).toISOString().split('T')[0];
