/* ===================================
   GST CALCULATOR PRO - JAVASCRIPT
   =================================== */

// ===== Global Variables =====
let calculationHistory = [];
const MAX_HISTORY = 5;
let currentMode = 'add';

// ===== DOM Elements =====
const amountInput = document.getElementById('amount');
const gstRateSelect = document.getElementById('gstRate');
const calculateBtn = document.getElementById('calculateBtn');
const resetBtn = document.getElementById('resetBtn');
const resultsSection = document.getElementById('resultsSection');
const copyResultBtn = document.getElementById('copyResultBtn');
const darkModeToggle = document.getElementById('darkModeToggle');
const dateTimeElement = document.getElementById('dateTime');
const historyContainer = document.getElementById('historyContainer');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toastMessage');
const modeBtns = document.querySelectorAll('.mode-btn');
const faqQuestions = document.querySelectorAll('.faq-question');

// ===== Initialize Application =====
document.addEventListener('DOMContentLoaded', () => {
    initializeDarkMode();
    updateDateTime();
    attachEventListeners();
    loadHistoryFromStorage();
    setInterval(updateDateTime, 1000);
});

// ===== Dark Mode Functionality =====
function initializeDarkMode() {
    const isDarkMode = localStorage.getItem('darkMode') === 'true';
    if (isDarkMode) {
        document.body.classList.add('dark-mode');
        darkModeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }
}

darkModeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    const isDarkMode = document.body.classList.contains('dark-mode');
    localStorage.setItem('darkMode', isDarkMode);
    
    // Update icon
    darkModeToggle.innerHTML = isDarkMode 
        ? '<i class="fas fa-sun"></i>' 
        : '<i class="fas fa-moon"></i>';
    
    showToast('Theme ' + (isDarkMode ? 'switched to Dark Mode' : 'switched to Light Mode'));
});

// ===== Date and Time Update =====
function updateDateTime() {
    const now = new Date();
    const options = {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    };
    dateTimeElement.textContent = now.toLocaleDateString('en-US', options);
}

// ===== Event Listeners =====
function attachEventListeners() {
    calculateBtn.addEventListener('click', handleCalculate);
    resetBtn.addEventListener('click', handleReset);
    copyResultBtn.addEventListener('click', handleCopyResult);
    
    // Mode selection
    modeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            modeBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentMode = btn.dataset.mode;
            resetBtn.click(); // Reset on mode change
        });
    });
    
    // Input validation on change
    amountInput.addEventListener('input', clearAmountError);
    gstRateSelect.addEventListener('change', clearRateError);
    
    // Enter key to calculate
    amountInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleCalculate();
    });
    
    gstRateSelect.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleCalculate();
    });
    
    // FAQ Accordion
    faqQuestions.forEach(question => {
        question.addEventListener('click', () => {
            const faqItem = question.parentElement;
            
            // Close other items
            document.querySelectorAll('.faq-item').forEach(item => {
                if (item !== faqItem) {
                    item.classList.remove('active');
                }
            });
            
            // Toggle current item
            faqItem.classList.toggle('active');
        });
    });
}

// ===== Validation Functions =====
function clearAmountError() {
    document.getElementById('amountError').textContent = '';
    document.getElementById('amountError').classList.remove('show');
}

function clearRateError() {
    document.getElementById('rateError').textContent = '';
    document.getElementById('rateError').classList.remove('show');
}

function validateInputs() {
    let isValid = true;
    const amount = parseFloat(amountInput.value);
    const rate = gstRateSelect.value;
    
    // Validate amount
    if (!amountInput.value.trim()) {
        showError('amountError', 'Please enter an amount');
        isValid = false;
    } else if (isNaN(amount) || amount <= 0) {
        showError('amountError', 'Please enter a valid positive amount');
        isValid = false;
    } else if (amount > 999999999) {
        showError('amountError', 'Amount is too large');
        isValid = false;
    }
    
    // Validate GST rate
    if (!rate) {
        showError('rateError', 'Please select a GST rate');
        isValid = false;
    }
    
    return isValid;
}

function showError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    errorElement.textContent = message;
    errorElement.classList.add('show');
}

// ===== Main Calculation Logic =====
function handleCalculate() {
    if (!validateInputs()) {
        return;
    }
    
    const amount = parseFloat(amountInput.value);
    const rate = parseFloat(gstRateSelect.value);
    
    let originalAmount, gstAmount, finalAmount;
    
    if (currentMode === 'add') {
        // Add GST to the original amount
        originalAmount = amount;
        gstAmount = (amount * rate) / 100;
        finalAmount = amount + gstAmount;
    } else {
        // Remove GST from the total amount
        finalAmount = amount;
        gstAmount = (amount * rate) / (100 + rate);
        originalAmount = amount - gstAmount;
    }
    
    // Display results
    displayResults(originalAmount, gstAmount, finalAmount, rate);
    
    // Add to history
    addToHistory(originalAmount, gstAmount, finalAmount, rate);
}

function displayResults(originalAmount, gstAmount, finalAmount, rate) {
    document.getElementById('originalAmount').textContent = originalAmount.toFixed(2);
    document.getElementById('gstAmount').textContent = gstAmount.toFixed(2);
    document.getElementById('finalAmount').textContent = finalAmount.toFixed(2);
    
    resultsSection.style.display = 'block';
    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    
    showToast(`GST Calculated Successfully (${rate}%)`);
}

function handleReset() {
    amountInput.value = '';
    gstRateSelect.value = '';
    resultsSection.style.display = 'none';
    clearAmountError();
    clearRateError();
    amountInput.focus();
    showToast('Calculator Reset');
}

// ===== History Management =====
function addToHistory(originalAmount, gstAmount, finalAmount, rate) {
    const calculation = {
        id: Date.now(),
        date: new Date(),
        mode: currentMode,
        originalAmount: originalAmount.toFixed(2),
        gstAmount: gstAmount.toFixed(2),
        finalAmount: finalAmount.toFixed(2),
        rate: rate
    };
    
    calculationHistory.unshift(calculation);
    
    // Keep only last 5 calculations
    if (calculationHistory.length > MAX_HISTORY) {
        calculationHistory.pop();
    }
    
    saveHistoryToStorage();
    displayHistory();
}

function displayHistory() {
    if (calculationHistory.length === 0) {
        historyContainer.innerHTML = '<p class="no-history">No calculations yet. Start calculating!</p>';
        return;
    }
    
    historyContainer.innerHTML = calculationHistory.map(calc => {
        const timeAgo = getTimeAgo(calc.date);
        const modeLabel = calc.mode === 'add' ? 'Added' : 'Removed';
        
        return `
            <div class="history-item">
                <div class="history-date">
                    <i class="fas fa-clock"></i> ${timeAgo}
                </div>
                <div class="history-calculation">
                    ${modeLabel} ${calc.rate}% GST
                </div>
                <div class="history-result">
                    ₹${calc.finalAmount}
                </div>
            </div>
        `;
    }).join('');
}

function getTimeAgo(date) {
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);
    
    if (seconds < 60) return 'Just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
}

function saveHistoryToStorage() {
    try {
        const historyData = calculationHistory.map(calc => ({
            ...calc,
            date: calc.date.toISOString()
        }));
        localStorage.setItem('gstCalculatorHistory', JSON.stringify(historyData));
    } catch (e) {
        console.error('Error saving history:', e);
    }
}

function loadHistoryFromStorage() {
    try {
        const saved = localStorage.getItem('gstCalculatorHistory');
        if (saved) {
            calculationHistory = JSON.parse(saved).map(calc => ({
                ...calc,
                date: new Date(calc.date)
            }));
            displayHistory();
        }
    } catch (e) {
        console.error('Error loading history:', e);
    }
}

// ===== Copy Result Functionality =====
function handleCopyResult() {
    const originalAmount = document.getElementById('originalAmount').textContent;
    const gstAmount = document.getElementById('gstAmount').textContent;
    const finalAmount = document.getElementById('finalAmount').textContent;
    const rate = gstRateSelect.value;
    
    const resultText = `GST Calculation Results:
Original Amount: ₹${originalAmount}
GST Rate: ${rate}%
GST Amount: ₹${gstAmount}
Final Amount: ₹${finalAmount}

Calculated using GST Calculator Pro`;
    
    copyToClipboard(resultText);
}

function copyToClipboard(text) {
    // Modern API
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
            showToast('Result copied to clipboard!');
        }).catch(() => {
            fallbackCopy(text);
        });
    } else {
        fallbackCopy(text);
    }
}

function fallbackCopy(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    
    try {
        document.execCommand('copy');
        showToast('Result copied to clipboard!');
    } catch (e) {
        showToast('Failed to copy result');
    }
    
    document.body.removeChild(textarea);
}

// ===== Toast Notification =====
function showToast(message, duration = 3000) {
    toastMessage.textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, duration);
}

// ===== Input Restrictions =====
amountInput.addEventListener('input', (e) => {
    // Remove invalid characters
    const value = e.target.value;
    if (!/^\d*\.?\d*$/.test(value)) {
        e.target.value = value.replace(/[^\d.]/g, '');
    }
    
    // Prevent multiple decimal points
    if ((value.match(/\./g) || []).length > 1) {
        e.target.value = value.substring(0, value.lastIndexOf('.'));
    }
});

// ===== Keyboard Shortcuts =====
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + K to focus amount input
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        amountInput.focus();
    }
    
    // Ctrl/Cmd + Shift + L to toggle dark mode
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'l') {
        e.preventDefault();
        darkModeToggle.click();
    }
});

// ===== Smooth Scroll Behavior =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// ===== Input Focus Animation =====
const inputs = document.querySelectorAll('input, select');
inputs.forEach(input => {
    input.addEventListener('focus', function() {
        this.parentElement.style.boxShadow = '0 0 0 3px rgba(99, 102, 241, 0.1)';
    });
    
    input.addEventListener('blur', function() {
        this.parentElement.style.boxShadow = 'none';
    });
});

// ===== Performance: Debounce for input events =====
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ===== Service Worker Registration (for PWA support) =====
if ('serviceWorker' in navigator) {
    // Service worker registration code can be added here
    // navigator.serviceWorker.register('/sw.js').catch(() => {});
}

// ===== Prevent Zoom on Double Tap (Mobile) =====
let lastTouchEnd = 0;
document.addEventListener('touchend', (event) => {
    const now = Date.now();
    if (now - lastTouchEnd <= 300) {
        event.preventDefault();
    }
    lastTouchEnd = now;
}, false);

// ===== Console Welcome Message =====
console.log('%c🧮 GST Calculator Pro', 'font-size: 24px; font-weight: bold; color: #6366f1;');
console.log('%cBuilt with ❤️ by Krishna Sharma', 'font-size: 14px; color: #8b5cf6;');
console.log('%cVisit: https://digitalheroesco.com', 'font-size: 10px; color: #10b981;');
function openEmail() {
    const emailAddress = 'krishnakhandelwal1704@gmail.com';
    const subject = encodeURIComponent('Hello Krishna!');
    const body = encodeURIComponent('I would like to connect...');
    
    window.location.href = `mailto:${emailAddress}?subject=${subject}&body=${body}`;
    showToast('Opening email client...');
}
function openLinkedIn() {
    const linkedinURL = 'https://www.linkedin.com/in/krishna-sharma-b73228413';
    window.open(linkedinURL, '_blank', 'noopener,noreferrer');
    showToast('Opening LinkedIn profile...');
}
function openGitHub() {
    const githubURL = 'https://github.com/krishnakhandelwal1704-ship-it';
    window.open(githubURL, '_blank', 'noopener,noreferrer');
    showToast('Opening GitHub profile...');
}