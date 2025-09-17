---

# Auto-Clicker with Smart Detection

## ✨ Key Features

* **🧠 Smart Auto-Detect Mode**: Automatically identifies and clicks navigation buttons like "Next," "Continue," and "Proceed" on any site. No configuration is needed!
* **🎯 Manual Click Mode**: Set precise click coordinates on a page for traditional auto-clicking tasks. You can add multiple click areas.
* **🎛️ Draggable Control Panel**: An intuitive, movable on-screen panel to control all settings. You can also minimize it to keep your screen clear.
* **⚙️ Customizable Interval**: Manually adjust the click speed from a blistering 50ms to a slow 10,000ms (10 seconds).
* **💾 Persistent Settings**: Your configuration is automatically saved in your browser and loaded for your next session.

## 🚀 Installation

To use this script, you first need a user script manager extension for your browser.

1.  **Install a Script Manager**
    * Get **Tampermonkey** for [Chrome](https://chrome.google.com/webstore/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo), [Firefox](https://addons.mozilla.org/en-US/firefox/addon/tampermonkey/), [Edge](https://microsoftedge.microsoft.com/addons/detail/tampermonkey/iikmkjmpaadaobahmlepeloendndfphd), or [Safari](https://www.tampermonkey.net/?browser=safari).

2.  **Install the Auto-Clicker Script**
    * Open the `auto-clicker.user.js` file provided.
    * Copy the entire code.
    * Open the Tampermonkey dashboard in your browser.
    * Click the **`+`** tab to create a new script.
    * Paste the auto-clicker code.
    * Go to `File` -> `Save`. The script is now installed and active!

***

## 📖 How to Use

Once installed, the control panel will appear at the top-right of any webpage. You can drag it anywhere you like.

### Main Controls
* **Enable Auto-Clicker**: This is the main switch to turn the script on or off. The status indicator will change from `INACTIVE` (red) to `ACTIVE` (green).
* **Auto-detect Next buttons**: This is **enabled by default**. In this mode, the script automatically looks for and clicks progression buttons. For most uses (like online homework), you won't need to change anything else.

### Using Manual Mode
If you need to click on a specific spot that isn't a "Next" button:
1.  **Uncheck** the "Auto-detect Next buttons" box. The "Click Areas" section will appear.
2.  Click the **`Add Click Area`** button. The screen will dim, and your cursor will become a crosshair (`+`).
3.  Click anywhere on the page to set a coordinate. An alert will confirm the location has been added.
4.  You can add multiple areas. The script will click at all specified locations during its cycle.
5.  Manage your saved areas in the list. You can see details (URL, coordinates) or remove them individually. Use **`Clear All`** to remove every saved coordinate.

---

> Crafted with ❤ by **khiixar**

>© 2025 Senyo Solutions. All rights reserved.