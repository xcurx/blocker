// Background service worker for handling website blocking

// Initialize when extension is installed or updated
chrome.runtime.onInstalled.addListener(() => {
    console.log('Website Blocker extension installed');
    initializeExtension();
});

// Initialize when browser starts
chrome.runtime.onStartup.addListener(() => {
    console.log('Website Blocker extension started');
    initializeExtension();
});

// Initialize extension
async function initializeExtension() {
    // Clean up expired blocks
    await cleanupExpiredBlocks();
    
    // Set up alarm to check expired blocks every minute
    chrome.alarms.create('checkExpiredBlocks', { periodInMinutes: 1 });
}

// Listen for alarm events
chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === 'checkExpiredBlocks') {
        cleanupExpiredBlocks();
    }
});

// Clean up expired blocks
async function cleanupExpiredBlocks() {
    try {
        const result = await chrome.storage.local.get(['blockedSites']);
        const blockedSites = result.blockedSites || {};
        const now = Date.now();
        let hasChanges = false;
        
        for (const [url, entry] of Object.entries(blockedSites)) {
            // Only clean up blocks that have started and expired (not scheduled future blocks)
            if (!entry.isPermanent && entry.blockStartTime <= now && entry.unblockTime <= now) {
                delete blockedSites[url];
                hasChanges = true;
                console.log(`Automatically unblocked ${url}`);
            }
        }
        
        if (hasChanges) {
            await chrome.storage.local.set({ blockedSites });
        }
    } catch (error) {
        console.error('Error cleaning up expired blocks:', error);
    }
}

// Listen for web navigation events
chrome.webNavigation.onBeforeNavigate.addListener(async (details) => {
    // Only handle main frame navigation
    if (details.frameId !== 0) return;
    
    const url = new URL(details.url);
    const domain = url.hostname.replace(/^www\./, '');
    
    // Check if this domain is blocked
    const result = await chrome.storage.local.get(['blockedSites']);
    const blockedSites = result.blockedSites || {};
    const now = Date.now();
    
    for (const [blockedDomain, entry] of Object.entries(blockedSites)) {
        if (domain.includes(blockedDomain) || blockedDomain.includes(domain)) {
            // Check if block is active (not scheduled for future)
            if (entry.blockStartTime <= now) {
                // Check if block is still active (not expired)
                if (entry.isPermanent || entry.unblockTime > now) {
                    // Redirect to blocked page
                    chrome.tabs.update(details.tabId, {
                        url: chrome.runtime.getURL('blocked.html') + '?site=' + encodeURIComponent(domain)
                    });
                    break;
                }
            }
        }
    }
});

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'blockWebsite') {
        console.log('Website blocked:', request.data.url);
        sendResponse({ success: true });
    } else if (request.action === 'unblockWebsite') {
        console.log('Website unblocked:', request.data.url);
        sendResponse({ success: true });
    } else if (request.action === 'updateWebsite') {
        console.log('Website block updated:', request.data.url);
        sendResponse({ success: true });
    }
    return true;
});

// Handle tab updates to check for blocked sites
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
    // Only check when URL changes and page is loading
    if (changeInfo.url) {
        try {
            const url = new URL(changeInfo.url);
            const domain = url.hostname.replace(/^www\./, '');
            
            // Check if this domain is blocked
            const result = await chrome.storage.local.get(['blockedSites']);
            const blockedSites = result.blockedSites || {};
            const now = Date.now();
            
            for (const [blockedDomain, entry] of Object.entries(blockedSites)) {
                if (domain.includes(blockedDomain) || blockedDomain.includes(domain)) {
                    // Check if block is active (not scheduled for future)
                    if (entry.blockStartTime <= now) {
                        // Check if block is still active (not expired)
                        if (entry.isPermanent || entry.unblockTime > now) {
                            // Redirect to blocked page
                            chrome.tabs.update(tabId, {
                                url: chrome.runtime.getURL('blocked.html') + '?site=' + encodeURIComponent(domain)
                            });
                            break;
                        }
                    }
                }
            }
        } catch (error) {
            // Ignore invalid URLs
        }
    }
});
