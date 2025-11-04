// DOM elements
const blockForm = document.getElementById('blockForm');
const websiteInput = document.getElementById('website');
const delayHoursInput = document.getElementById('delayHours');
const delayMinutesInput = document.getElementById('delayMinutes');
const hoursInput = document.getElementById('hours');
const minutesInput = document.getElementById('minutes');
const permanentCheckbox = document.getElementById('permanentBlock');
const blockedList = document.getElementById('blockedList');
const messageDiv = document.getElementById('message');

// Initialize popup
document.addEventListener('DOMContentLoaded', () => {
    loadBlockedWebsites();
    
    // Toggle duration inputs based on permanent block checkbox
    permanentCheckbox.addEventListener('change', (e) => {
        hoursInput.disabled = e.target.checked;
        minutesInput.disabled = e.target.checked;
        if (e.target.checked) {
            hoursInput.value = 0;
            minutesInput.value = 0;
        }
    });
});

// Handle form submission
blockForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const website = normalizeUrl(websiteInput.value.trim());
    const delayHours = parseInt(delayHoursInput.value) || 0;
    const delayMinutes = parseInt(delayMinutesInput.value) || 0;
    const hours = parseInt(hoursInput.value) || 0;
    const minutes = parseInt(minutesInput.value) || 0;
    const isPermanent = permanentCheckbox.checked;
    
    // Validation
    if (!website) {
        showMessage('Please enter a valid website URL', 'error');
        return;
    }
    
    if (!isPermanent && hours === 0 && minutes === 0) {
        showMessage('Please enter a duration or check permanent block', 'error');
        return;
    }
    
    // Calculate delay and block times
    const delayDuration = (delayHours * 60 + delayMinutes) * 60 * 1000; // in milliseconds
    const blockStartTime = Date.now() + delayDuration;
    const blockDuration = isPermanent ? 0 : (hours * 60 + minutes) * 60 * 1000; // in milliseconds
    const unblockTime = isPermanent ? 0 : blockStartTime + blockDuration;
    
    // Create block entry
    const blockEntry = {
        url: website,
        createdAt: Date.now(),
        blockStartTime: blockStartTime,
        unblockTime: unblockTime,
        isPermanent: isPermanent,
        duration: blockDuration,
        delayDuration: delayDuration
    };
    
    // Save to storage
    try {
        const result = await chrome.storage.local.get(['blockedSites']);
        const blockedSites = result.blockedSites || {};
        blockedSites[website] = blockEntry;
        
        await chrome.storage.local.set({ blockedSites });
        
        // Notify background script
        chrome.runtime.sendMessage({
            action: 'blockWebsite',
            data: blockEntry
        });
        
        if (delayDuration > 0) {
            const delayText = delayHours > 0 ? `${delayHours}h ${delayMinutes}m` : `${delayMinutes}m`;
            showMessage(`Scheduled to block ${website} after ${delayText}`, 'success');
        } else {
            showMessage(`Successfully blocked ${website}`, 'success');
        }
        
        // Reset form
        websiteInput.value = '';
        delayHoursInput.value = 0;
        delayMinutesInput.value = 0;
        hoursInput.value = 0;
        minutesInput.value = 30;
        permanentCheckbox.checked = false;
        hoursInput.disabled = false;
        minutesInput.disabled = false;
        
        // Reload list
        loadBlockedWebsites();
    } catch (error) {
        showMessage('Error blocking website: ' + error.message, 'error');
    }
});

// Load and display blocked websites
async function loadBlockedWebsites() {
    try {
        const result = await chrome.storage.local.get(['blockedSites']);
        const blockedSites = result.blockedSites || {};
        
        if (Object.keys(blockedSites).length === 0) {
            blockedList.innerHTML = '<p class="empty-message">No websites blocked yet</p>';
            return;
        }
        
        const now = Date.now();
        let html = '';
        
        for (const [url, entry] of Object.entries(blockedSites)) {
            let timeDisplay = '';
            let badgeClass = '';
            
            if (entry.blockStartTime > now) {
                // Scheduled block - not active yet
                timeDisplay = 'Starts in: ' + getTimeRemaining(entry.blockStartTime, now);
                badgeClass = 'scheduled-badge';
            } else if (entry.isPermanent) {
                timeDisplay = 'Permanent';
                badgeClass = 'permanent-badge';
            } else {
                timeDisplay = getTimeRemaining(entry.unblockTime, now);
                badgeClass = 'timer-badge';
            }
            
            html += `
                <div class="blocked-item" data-url="${url}">
                    <div class="blocked-item-header">
                        <span class="website-url">${url}</span>
                    </div>
                    <div class="blocked-item-info">
                        <span class="${badgeClass}">${timeDisplay}</span>
                    </div>
                    <div class="blocked-item-actions">
                        <button class="btn btn-success extend-btn" data-url="${url}">Extend</button>
                        <button class="btn btn-danger unblock-btn" data-url="${url}">Unblock</button>
                    </div>
                </div>
            `;
        }
        
        blockedList.innerHTML = html;
        
        // Add event listeners
        document.querySelectorAll('.unblock-btn').forEach(btn => {
            btn.addEventListener('click', handleUnblock);
        });
        
        document.querySelectorAll('.extend-btn').forEach(btn => {
            btn.addEventListener('click', handleExtend);
        });
        
        // Update times every second
        setInterval(updateTimers, 1000);
    } catch (error) {
        console.error('Error loading blocked websites:', error);
    }
}

// Handle unblock button click
async function handleUnblock(e) {
    const url = e.target.dataset.url;
    
    try {
        const result = await chrome.storage.local.get(['blockedSites']);
        const blockedSites = result.blockedSites || {};
        
        delete blockedSites[url];
        await chrome.storage.local.set({ blockedSites });
        
        // Notify background script
        chrome.runtime.sendMessage({
            action: 'unblockWebsite',
            data: { url }
        });
        
        showMessage(`Unblocked ${url}`, 'success');
        loadBlockedWebsites();
    } catch (error) {
        showMessage('Error unblocking website: ' + error.message, 'error');
    }
}

// Handle extend button click
async function handleExtend(e) {
    const url = e.target.dataset.url;
    const additionalMinutes = prompt('How many additional minutes to extend?', '30');
    
    if (additionalMinutes === null || additionalMinutes.trim() === '') {
        return;
    }
    
    const minutes = parseInt(additionalMinutes);
    if (isNaN(minutes) || minutes <= 0) {
        showMessage('Please enter a valid number of minutes', 'error');
        return;
    }
    
    try {
        const result = await chrome.storage.local.get(['blockedSites']);
        const blockedSites = result.blockedSites || {};
        
        if (blockedSites[url]) {
            const additionalTime = minutes * 60 * 1000;
            
            if (blockedSites[url].isPermanent) {
                // Convert from permanent to timed block
                blockedSites[url].isPermanent = false;
                blockedSites[url].unblockTime = Date.now() + additionalTime;
                blockedSites[url].duration = additionalTime;
            } else {
                blockedSites[url].unblockTime += additionalTime;
                blockedSites[url].duration += additionalTime;
            }
            
            await chrome.storage.local.set({ blockedSites });
            
            // Notify background script
            chrome.runtime.sendMessage({
                action: 'updateWebsite',
                data: blockedSites[url]
            });
            
            showMessage(`Extended ${url} by ${minutes} minutes`, 'success');
            loadBlockedWebsites();
        }
    } catch (error) {
        showMessage('Error extending block time: ' + error.message, 'error');
    }
}

// Update timers in the UI
function updateTimers() {
    const now = Date.now();
    document.querySelectorAll('.blocked-item').forEach(async (item) => {
        const url = item.dataset.url;
        const result = await chrome.storage.local.get(['blockedSites']);
        const blockedSites = result.blockedSites || {};
        const entry = blockedSites[url];
        
        if (entry) {
            let badge = item.querySelector('.timer-badge, .scheduled-badge');
            
            if (entry.blockStartTime > now) {
                // Still scheduled
                if (badge) {
                    badge.className = 'scheduled-badge';
                    badge.textContent = 'Starts in: ' + getTimeRemaining(entry.blockStartTime, now);
                }
            } else if (!entry.isPermanent) {
                // Active block with timer
                if (badge) {
                    badge.className = 'timer-badge';
                    badge.textContent = getTimeRemaining(entry.unblockTime, now);
                }
            }
        }
    });
}

// Calculate time remaining
function getTimeRemaining(unblockTime, currentTime) {
    const remaining = unblockTime - currentTime;
    
    if (remaining <= 0) {
        return 'Expired';
    }
    
    const hours = Math.floor(remaining / (1000 * 60 * 60));
    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((remaining % (1000 * 60)) / 1000);
    
    if (hours > 0) {
        return `${hours}h ${minutes}m ${seconds}s`;
    } else if (minutes > 0) {
        return `${minutes}m ${seconds}s`;
    } else {
        return `${seconds}s`;
    }
}

// Normalize URL
function normalizeUrl(url) {
    // Remove protocol if present
    url = url.replace(/^(https?:\/\/)?(www\.)?/, '');
    // Remove trailing slash
    url = url.replace(/\/$/, '');
    // Remove path if present (keep only domain)
    url = url.split('/')[0];
    return url.toLowerCase();
}

// Show message to user
function showMessage(text, type) {
    messageDiv.textContent = text;
    messageDiv.className = `message show ${type}`;
    
    setTimeout(() => {
        messageDiv.classList.remove('show');
    }, 3000);
}
