// Get blocked site from URL parameter
const urlParams = new URLSearchParams(window.location.search);
const blockedSite = urlParams.get('site');

// DOM elements
const blockedSiteElement = document.getElementById('blockedSite');
const timeRemainingElement = document.getElementById('timeRemaining');
const timeInfoElement = document.getElementById('timeInfo');
const unblockBtn = document.getElementById('unblockBtn');
const goBackBtn = document.getElementById('goBackBtn');

// Display blocked site
if (blockedSite) {
    blockedSiteElement.textContent = blockedSite;
} else {
    blockedSiteElement.textContent = 'Unknown Site';
}

// Update time remaining
async function updateTimeRemaining() {
    try {
        const result = await chrome.storage.local.get(['blockedSites']);
        const blockedSites = result.blockedSites || {};
        const now = Date.now();
        
        // Find the matching blocked entry
        let matchingEntry = null;
        for (const [domain, entry] of Object.entries(blockedSites)) {
            if (blockedSite && (blockedSite.includes(domain) || domain.includes(blockedSite))) {
                matchingEntry = entry;
                break;
            }
        }
        
        if (matchingEntry) {
            // Check if block hasn't started yet (scheduled for future)
            if (matchingEntry.blockStartTime > now) {
                // Redirect back - block not active yet
                window.location.href = 'https://' + blockedSite;
                return;
            }
            
            if (matchingEntry.isPermanent) {
                timeInfoElement.innerHTML = `
                    <div class="time-label">Block Status</div>
                    <div class="permanent-message">Permanently Blocked</div>
                `;
            } else {
                const remaining = matchingEntry.unblockTime - now;
                
                if (remaining <= 0) {
                    // Block has expired, redirect back
                    window.location.href = 'https://' + blockedSite;
                } else {
                    const hours = Math.floor(remaining / (1000 * 60 * 60));
                    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
                    const seconds = Math.floor((remaining % (1000 * 60)) / 1000);
                    
                    let timeString = '';
                    if (hours > 0) {
                        timeString = `${hours}h ${minutes}m ${seconds}s`;
                    } else if (minutes > 0) {
                        timeString = `${minutes}m ${seconds}s`;
                    } else {
                        timeString = `${seconds}s`;
                    }
                    
                    timeRemainingElement.textContent = timeString;
                }
            }
        } else {
            // Site is not blocked anymore
            window.location.href = 'https://' + blockedSite;
        }
    } catch (error) {
        console.error('Error updating time:', error);
    }
}

// Initial update and set interval
updateTimeRemaining();
setInterval(updateTimeRemaining, 1000);

// Handle unblock button
unblockBtn.addEventListener('click', async () => {
    const confirmed = confirm(`Are you sure you want to unblock ${blockedSite}?`);
    
    if (confirmed) {
        try {
            const result = await chrome.storage.local.get(['blockedSites']);
            const blockedSites = result.blockedSites || {};
            
            // Find and remove the matching entry
            for (const domain in blockedSites) {
                if (blockedSite && (blockedSite.includes(domain) || domain.includes(blockedSite))) {
                    delete blockedSites[domain];
                    break;
                }
            }
            
            await chrome.storage.local.set({ blockedSites });
            
            // Notify background script
            chrome.runtime.sendMessage({
                action: 'unblockWebsite',
                data: { url: blockedSite }
            });
            
            // Redirect to the unblocked site
            window.location.href = 'https://' + blockedSite;
        } catch (error) {
            alert('Error unblocking website: ' + error.message);
        }
    }
});

// Handle go back button
goBackBtn.addEventListener('click', () => {
    window.history.back();
});
