# 🚫 Website Blocker - Chrome Extension

A powerful yet simple Chrome extension that helps you stay focused by blocking distracting websites for a specified time period.

## ✨ Features

- **Delayed Blocking**: Schedule blocks to start after a specified delay (Block After)
- **Timed Blocking**: Block websites for a specific duration (hours and minutes)
- **Permanent Blocking**: Block websites indefinitely until manually unblocked
- **Timer Extension**: Extend the block time for any blocked website
- **Auto-Unblock**: Websites are automatically unblocked when the timer expires
- **Manual Unblock**: Unblock websites anytime from the popup or blocked page
- **Real-time Updates**: See live countdown timers for all blocked websites
- **Scheduled Blocks**: View upcoming scheduled blocks with countdown to activation
- **Clean Interface**: Beautiful, modern UI with gradient design
- **Easy Management**: View and manage all blocked websites in one place

## 📋 Requirements

- Google Chrome (or Chromium-based browser like Edge, Brave, Opera)
- Chrome version 88 or higher (for Manifest V3 support)

## 🚀 Installation

### Method 1: Load Unpacked Extension (Developer Mode)

1. **Download or Clone** this repository to your local machine

2. **Open Chrome Extensions Page**:
   - Open Google Chrome
   - Navigate to `chrome://extensions/`
   - Or click the three dots menu → More Tools → Extensions

3. **Enable Developer Mode**:
   - Toggle the "Developer mode" switch in the top-right corner

4. **Load the Extension**:
   - Click "Load unpacked"
   - Navigate to the folder containing this extension
   - Select the `blocker` folder
   - Click "Select Folder"

5. **Verify Installation**:
   - You should see the "Website Blocker" extension in your extensions list
   - The extension icon (🚫) should appear in your Chrome toolbar

### Method 2: Add Icons (Optional but Recommended)

Since this extension needs icons, you have two options:

**Option A**: Create simple icon images (16x16, 48x48, 128x128 pixels) and save them in the `icons` folder as:
- `icon16.png`
- `icon48.png`
- `icon128.png`

**Option B**: Use placeholder icons (the extension will work without icons, but Chrome will show a default puzzle piece icon)

## 📖 How to Use

### Blocking a Website

1. **Click the extension icon** in your Chrome toolbar
2. **Enter the website URL** you want to block (e.g., `facebook.com` or `youtube.com`)
3. **Set "Block After" delay** (optional):
   - Enter hours and/or minutes to delay when blocking starts
   - Leave at 0 to block immediately
4. **Set the block duration**:
   - Enter hours and/or minutes for how long to block
   - Or check "Block permanently" for indefinite blocking
5. **Click "Block Website"**

### Example Use Cases for "Block After"

- **Evening Focus**: Set social media to block after 2 hours to enjoy free browsing first, then focus on work
- **Study Schedule**: Block entertainment sites after 30 minutes to give yourself a warm-up period
- **Gradual Limitation**: Start blocking distracting sites after a grace period each day

### Managing Blocked Websites

The popup shows all your currently blocked websites with:
- The website URL
- Status badge:
  - **Orange "Scheduled"**: Shows countdown until blocking starts
  - **Blue "Timer"**: Shows time remaining on active block
  - **Red "Permanent"**: Permanently blocked
- **Extend button**: Add more time to the block
- **Unblock button**: Remove the block immediately

### When You Visit a Blocked Site

- You'll see a beautiful blocked page with:
  - The blocked website name
  - Time remaining until auto-unblock
  - Option to unblock immediately
  - Option to go back

### Automatic Unblocking

- The extension checks every minute for expired blocks
- When a timer expires, the website is automatically unblocked
- You can immediately access the website without any action needed

## 🎯 Use Cases

- **Productivity**: Block social media during work hours with a scheduled start time
- **Focus**: Block entertainment sites while studying after a short break
- **Self-Control**: Block addictive websites temporarily or permanently
- **Time Management**: Set limits on time-wasting websites with delayed activation
- **Habit Building**: Create healthy browsing habits with flexible scheduling
- **Evening Routine**: Schedule blocks to activate at specific times for better work-life balance

## 📁 Project Structure

```
blocker/
├── manifest.json          # Extension configuration
├── popup.html            # Extension popup interface
├── popup.css             # Popup styling
├── popup.js              # Popup functionality
├── background.js         # Background service worker
├── blocked.html          # Blocked page template
├── blocked.js            # Blocked page functionality
├── icons/                # Extension icons
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md             # This file
```

## 🔧 Technical Details

- **Manifest Version**: 3 (latest Chrome extension standard)
- **Permissions Used**:
  - `storage`: Save blocked websites and settings
  - `tabs`: Monitor and redirect blocked websites
  - `alarms`: Check for expired blocks periodically
  - `webNavigation`: Intercept navigation to blocked sites
  - `<all_urls>`: Access all websites for blocking

## 🐛 Troubleshooting

### Extension doesn't block websites
- Make sure the extension is enabled in `chrome://extensions/`
- Verify the website URL is entered correctly (without https:// or www.)
- Check that the block timer hasn't expired

### Timer not updating
- Refresh the extension popup by closing and reopening it
- The background service updates every minute automatically

### Can't unblock a website
- Try refreshing the blocked page
- Open the extension popup and use the Unblock button
- Check Chrome's console for any error messages

## 🔒 Privacy

This extension:
- ✅ Stores all data locally on your device
- ✅ Does NOT send any data to external servers
- ✅ Does NOT track your browsing history
- ✅ Only accesses websites you explicitly block
- ✅ Is completely open-source

## 🚧 Future Enhancements

Potential features for future versions:
- Schedule blocks for specific times of day
- Import/export blocked website lists
- Statistics and usage analytics
- Password protection for unblocking
- Whitelist certain paths on blocked domains
- Sync across devices

## 📝 License

This project is open-source and available for personal and educational use.

## 🤝 Contributing

Feel free to fork this project and submit pull requests for improvements!

## ⚠️ Notes

- The extension uses Chrome's local storage, so your blocked websites are device-specific
- Clearing browser data will remove your blocked websites list
- The extension cannot block Chrome's internal pages (chrome://, chrome-extension://)

## 📧 Support

If you encounter any issues or have suggestions, please create an issue in the repository.

---

**Stay focused, stay productive! 🎯**
