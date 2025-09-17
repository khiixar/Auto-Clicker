// ==UserScript==
// @name         Auto-Clicker 
// @namespace    http://tampermonkey.net/
// @version      1.1
// @description  Auto-clicker with ability to automatically detect Next buttons on any site, such as school assignment platforms. Includes a draggable control panel with various settings.
// @author       khiixar
// @match        *://*/*
// @grant        none
// @run-at       document-start
// ==/UserScript==

(function() {
    'use strict';

    // Configuration
    let config = {
        enabled: false,
        autoDetectMode: true, // Auto-detect mode is enabled by default
        clickAreas: [],
        checkInterval: 1000, // Checks every 1 second
        lightSpeedMode: false, // Ultra-fast clicking mode
        nextButtonSelectors: [
            'button:contains("Next")',
            'button:contains("Continue")',
            'input[value*="Next"]',
            'input[value*="Continue"]',
            '.next-button',
            '.continue-button',
            '[data-action="next"]',
            '[data-action="continue"]'
        ]
    };
    
    // Google Fonts for script font
    function addGoogleFonts() {
        const fontLink = document.createElement('link');
        fontLink.rel = 'stylesheet';
        fontLink.href = 'https://fonts.googleapis.com/css2?family=Dancing+Script:wght@700&display=swap';
        document.head.appendChild(fontLink);
    }

    // Load saved configurations
    function loadConfig() {
        const saved = localStorage.getItem('autoClickerConfig');
        if (saved) {
            config = {...config, ...JSON.parse(saved)};
        }
    }

    // Save configuration
    function saveConfig() {
        localStorage.setItem('autoClickerConfig', JSON.stringify(config));
    }

    // control panel
    function createControlPanel() {
        const panel = document.createElement('div');
        panel.id = 'auto-clicker-panel';
        panel.style.cssText = `
            position: fixed;
            top: 10px;
            right: 10px;
            width: 300px;
            background: #1e3a5f;
            color: white;
            border: 2px solid #0a1f35;
            border-radius: 8px;
            padding: 15px;
            z-index: 999999;
            font-family: Arial, sans-serif;
            font-size: 14px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.5);
            cursor: move;
        `;

        panel.innerHTML = `
            <div class="drag-handle" style="padding: 5px; margin: -15px -15px 10px -15px; background: #0a1f35; border-top-left-radius: 8px; border-top-right-radius: 8px; cursor: move; display: flex; justify-content: space-between; align-items: center;">
                <span style="font-weight: bold; padding-left: 10px;">Auto-Clicker Control</span>
                <button id="toggle-panel" style="background: none; border: none; color: white; cursor: pointer; font-size: 16px;">−</button>
            </div>
            
            <div style="margin-bottom: 15px;">
                <label style="display: flex; align-items: center; margin-bottom: 10px;">
                    <input type="checkbox" id="enable-clicker" ${config.enabled ? 'checked' : ''}>
                    <span style="margin-left: 8px;">Enable Auto-Clicker</span>
                </label>
                <label style="display: flex; align-items: center;">
                    <input type="checkbox" id="auto-detect-mode" ${config.autoDetectMode ? 'checked' : ''}>
                    <span style="margin-left: 8px;">Auto-detect Next buttons</span>
                </label>
                <div style="font-size: 12px; color: #a8c6f0; margin-top: 5px;">
                    ${config.autoDetectMode ? 'Will automatically find and click Next buttons' : 'Will click at your specified coordinates'}
                </div>
            </div>
            
            <div id="click-areas-section" style="margin-bottom: 15px; ${config.autoDetectMode ? 'display: none;' : ''}">
                <h4 style="margin: 0 0 8px 0; color: #a8c6f0;">Click Areas (${config.clickAreas.length})</h4>
                <button id="add-click-area" style="padding: 5px 10px; margin-right: 5px; background: #2d5f9e; color: white; border: none; border-radius: 4px;">Add Click Area</button>
                <button id="clear-areas" style="padding: 5px 10px; background: #2d5f9e; color: white; border: none; border-radius: 4px;">Clear All</button>
                <div id="click-areas-list" style="margin-top: 10px;"></div>
            </div>
            
            <div style="margin-bottom: 15px;">
                <label style="display: block; margin-bottom: 5px;">Check Interval (ms):</label>
                <input type="number" id="check-interval" value="${config.checkInterval}" min="50" max="10000" style="width: 100px; background: #0a1f35; color: white; border: 1px solid #2d5f9e; padding: 4px;">
                <label style="display: flex; align-items: center; margin-top: 8px;">
                    <input type="checkbox" id="light-speed-mode" ${config.lightSpeedMode ? 'checked' : ''}>
                    <span style="margin-left: 8px;">⚡ Light Speed (50ms)</span>
                </label>
            </div>
            
            <div style="margin-bottom: 5px; display: flex; align-items: center;">
                <span id="status" style="font-weight: bold; color: ${config.enabled ? '#4eff4e' : '#ff6b6b'};">
                    ${config.enabled ? 'ACTIVE' : 'INACTIVE'}
                </span>
            </div>
            
            <div style="text-align: center; margin-top: 15px; border-top: 1px solid #2d5f9e; padding-top: 10px;">
                <span style="font-family: 'Dancing Script', cursive; font-size: 18px;">made with ❤ by Khiixar</span>
            </div>
        `;

        return panel;
    }

    // click areas display
    function updateClickAreasDisplay() {
        const list = document.getElementById('click-areas-list');
        if (!list) return;

        list.innerHTML = config.clickAreas.map((area, index) => `
            <div style="background: #2d5f9e; padding: 8px; margin: 5px 0; border-radius: 4px;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <span>Area ${index + 1}: (${area.x}, ${area.y})</span>
                    <div>
                        <button onclick="toggleAreaDetails(${index})" style="padding: 2px 6px; font-size: 12px; margin-right: 4px; background: #1e3a5f; color: white; border: none; border-radius: 3px;">Details</button>
                        <button onclick="removeClickArea(${index})" style="padding: 2px 6px; font-size: 12px; background: #1e3a5f; color: white; border: none; border-radius: 3px;">Remove</button>
                    </div>
                </div>
                <div id="area-details-${index}" style="font-size: 12px; color: #a8c6f0; margin-top: 5px; display: none;">${area.url}</div>
            </div>
        `).join('');
    }
    
    // click areas counter
    function updateClickAreasCounter() {
        const counterElement = document.querySelector('h4');
        if (counterElement && counterElement.textContent.includes('Click Areas')) {
            counterElement.textContent = `Click Areas (${config.clickAreas.length})`;
        }
    }
    
    // Toggle area details display
    window.toggleAreaDetails = function(index) {
        const details = document.getElementById(`area-details-${index}`);
        if (details) {
            details.style.display = details.style.display === 'none' ? 'block' : 'none';
        }
    };

    // click area selection mode
    function enterClickSelectionMode() {
        const overlay = document.createElement('div');
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,255,0.1);
            z-index: 999998;
            cursor: crosshair;
        `;

        const instruction = document.createElement('div');
        instruction.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: #1e3a5f;
            color: white;
            padding: 20px;
            border-radius: 8px;
            border: 2px solid #0a1f35;
            box-shadow: 0 4px 12px rgba(0,0,0,0.5);
            z-index: 999999;
            text-align: center;
            font-family: Arial, sans-serif;
        `;
        instruction.innerHTML = `
            <h3>Click Area Selection</h3>
            <p>Click anywhere on the page to set a click area.<br>
            The script will monitor this area for buttons or perform clicks.</p>
            <button id="cancel-selection" style="background: #2d5f9e; color: white; border: none; padding: 8px 16px; border-radius: 4px;">Cancel</button>
        `;

        document.body.appendChild(overlay);
        document.body.appendChild(instruction);

        // click selection
        function handleClick(e) {
            // clicks dont get captured on the instruction dialog or auto-clicker panel
            if (e.target.closest('#auto-clicker-panel') || e.target.closest('#cancel-selection') || e.target === instruction) {
                return;
            }
            
            e.preventDefault();
            e.stopPropagation();

            const clickArea = {
                x: e.clientX,
                y: e.clientY,
                url: window.location.href,
                domain: window.location.hostname
            };

            config.clickAreas.push(clickArea);
            saveConfig();
            updateClickAreasDisplay();
            updateClickAreasCounter();

            // Cleanup
            document.body.removeChild(overlay);
            document.body.removeChild(instruction);
            document.removeEventListener('click', handleClick, true);

            alert(`Click area added at (${clickArea.x}, ${clickArea.y})`);
        }

        // Handle cancel
        document.getElementById('cancel-selection').onclick = function(e) {
            e.preventDefault();
            e.stopPropagation();
            document.body.removeChild(overlay);
            document.body.removeChild(instruction);
            document.removeEventListener('click', handleClick, true);
        };

        // click listener with a small delay
        setTimeout(() => {
            document.addEventListener('click', handleClick, true);
        }, 200);
    }

    // Remove click area
    window.removeClickArea = function(index) {
        config.clickAreas.splice(index, 1);
        saveConfig();
        updateClickAreasDisplay();
        updateClickAreasCounter();
    };

    // Next button finder (multiple ways to find it)
    function findNextButtons() {
        const buttons = [];

        // Way 1: Text content matching
        const allElements = document.querySelectorAll('button, input[type="button"], input[type="submit"], a, div[onclick], span[onclick]');
        allElements.forEach(el => {
            const text = el.textContent || el.value || el.title || el.alt || '';
            const lowerText = text.toLowerCase().trim();
            
            if (lowerText.includes('next') || 
                lowerText.includes('continue') || 
                lowerText.includes('proceed') ||
                lowerText.includes('forward') ||
                lowerText === '>') {
                buttons.push(el);
            }
        });

        // Way 2: CSS selectors
        config.nextButtonSelectors.forEach(selector => {
            try {
                const found = document.querySelectorAll(selector);
                found.forEach(el => {
                    if (!buttons.includes(el)) {
                        buttons.push(el);
                    }
                });
            } catch (e) {
                // Ignores invalid selectors
            }
        });

        // Way 3: ARIA labels and roles
        const ariaElements = document.querySelectorAll('[aria-label*="next" i], [aria-label*="continue" i], [role="button"]');
        ariaElements.forEach(el => {
            const ariaLabel = el.getAttribute('aria-label') || '';
            if (ariaLabel.toLowerCase().includes('next') || ariaLabel.toLowerCase().includes('continue')) {
                if (!buttons.includes(el)) {
                    buttons.push(el);
                }
            }
        });

        return buttons.filter(btn => {
            // Filters out hidden or disabled buttons
            const style = window.getComputedStyle(btn);
            return style.display !== 'none' && 
                   style.visibility !== 'hidden' && 
                   !btn.disabled && 
                   btn.offsetParent !== null;
        });
    }

    // Checks for buttons in click areas or auto-detects them
    function checkForButtons() {
        if (!config.enabled) return;

        const nextButtons = findNextButtons();
        
        // In auto-detect mode, clicks any found Next button
        if (config.autoDetectMode && nextButtons.length > 0) {
            // Finds the most visible button 
            let bestButton = nextButtons[0];
            let bestVisibility = 0;
            
            nextButtons.forEach(button => {
                const rect = button.getBoundingClientRect();
                
                // Calculates how visible the button is
                const visibleArea = Math.max(0, Math.min(rect.right, window.innerWidth) - Math.max(rect.left, 0)) * 
                                    Math.max(0, Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0));
                
                if (visibleArea > bestVisibility) {
                    bestVisibility = visibleArea;
                    bestButton = button;
                }
            });
            
            console.log('Auto-clicking Next button (auto-detect):', bestButton);
            
            // Simulates a real click
            const clickEvent = new MouseEvent('click', {
                bubbles: true,
                cancelable: true,
                view: window
            });
            
            bestButton.dispatchEvent(clickEvent);
            
            // Tries direct click if the element supports it
            if (typeof bestButton.click === 'function') {
                setTimeout(() => bestButton.click(), 100);
            }
            
            return;
        }

        // Manual click areas mode - functions as regular auto-clicker
        config.clickAreas.forEach((area, index) => {
            // Checks if auto-clicker is on the right domain/URL
            if (area.domain && area.domain !== window.location.hostname) return;

            console.log(`Auto-clicking at Area ${index + 1}: (${area.x}, ${area.y})`);
            
            // First tries to find Next buttons in the area
            let buttonClicked = false;
            nextButtons.forEach(button => {
                const rect = button.getBoundingClientRect();
                const buttonCenterX = rect.left + rect.width / 2;
                const buttonCenterY = rect.top + rect.height / 2;

                // Checks if button is within reasonable click area
                const distance = Math.sqrt(
                    Math.pow(buttonCenterX - area.x, 2) + 
                    Math.pow(buttonCenterY - area.y, 2)
                );

                if (distance < 100 && !buttonClicked) { // Within 100 pixels
                    console.log('Clicking Next button at area:', button);
                    
                    // Simulates a real click on the button
                    const clickEvent = new MouseEvent('click', {
                        bubbles: true,
                        cancelable: true,
                        view: window
                    });
                    
                    button.dispatchEvent(clickEvent);
                    
                    // Tries direct click if element supports it
                    if (typeof button.click === 'function') {
                        setTimeout(() => button.click(), 100);
                    }
                    
                    buttonClicked = true;
                }
            });
            
            // If no button is found in the area, it performs regular auto-clicking at selected area
            if (!buttonClicked) {
                // Gets element at the specified area
                const elementAtPoint = document.elementFromPoint(area.x, area.y);
                
                if (elementAtPoint) {
                    console.log('Regular auto-click at coordinates:', elementAtPoint);
                    
                    // Creates click events at the exact area
                    const mouseEvents = ['mousedown', 'mouseup', 'click'];
                    
                    mouseEvents.forEach(eventType => {
                        const event = new MouseEvent(eventType, {
                            bubbles: true,
                            cancelable: true,
                            view: window,
                            clientX: area.x,
                            clientY: area.y,
                            button: 0,
                            buttons: 1
                        });
                        
                        elementAtPoint.dispatchEvent(event);
                    });
                    
                    // Tries direct click if it's a clickable element
                    if (typeof elementAtPoint.click === 'function') {
                        setTimeout(() => elementAtPoint.click(), 50);
                    }
                }
            }
        });
    }

    // Makes panel draggable
    function makeDraggable(element) {
        let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
        let isDragging = false;
        const dragHandle = element.querySelector('.drag-handle');
        
        if (dragHandle) {
            // Uses drag handle if available
            dragHandle.onmousedown = dragMouseDown;
        } else {
            // Otherwise it uses the entire element
            element.onmousedown = dragMouseDown;
        }
        
        function dragMouseDown(e) {
            // Only starts dragging if clicking on the drag handle or background, not on buttons/inputs
            if (e.target.tagName === 'BUTTON' || e.target.tagName === 'INPUT' || e.target.tagName === 'SPAN') {
                return;
            }
            
            e.preventDefault();
            e.stopPropagation();
            isDragging = true;
            
            // Gets the cursor position at startup
            pos3 = e.clientX;
            pos4 = e.clientY;

            // Uses capture phase to make sure we get all events
            document.addEventListener('mousemove', elementDrag, true);
            document.addEventListener('mouseup', closeDragElement, true);
        }
        
        function elementDrag(e) {
            if (!isDragging) return;
            
            e.preventDefault();
            e.stopPropagation();
            
            // Calculates the new cursor position
            pos1 = pos3 - e.clientX;
            pos2 = pos4 - e.clientY;
            pos3 = e.clientX;
            pos4 = e.clientY;
            
            // Sets the element's new position
            element.style.top = (element.offsetTop - pos2) + "px";
            element.style.left = (element.offsetLeft - pos1) + "px";
            
            // If it was previously anchored right, changes to left positioning
            if (element.style.right) {
                element.style.right = '';
            }
        }
        
        function closeDragElement(e) {
            e.preventDefault();
            e.stopPropagation();
            
            isDragging = false;
            
            // Removes event listeners
            document.removeEventListener('mousemove', elementDrag, true);
            document.removeEventListener('mouseup', closeDragElement, true);
        }
    }

    // Initializesthe script
    function init() {
        loadConfig();
        addGoogleFonts();

        // Wait for page to load
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', init);
            return;
        }

        // Creates and adds control panel
        const panel = createControlPanel();
        document.body.appendChild(panel);
        makeDraggable(panel);

        // Sets up event listeners
        document.getElementById('enable-clicker').onchange = function() {
            config.enabled = this.checked;
            saveConfig();
            document.getElementById('status').textContent = config.enabled ? 'ACTIVE' : 'INACTIVE';
            document.getElementById('status').style.color = config.enabled ? '#4eff4e' : '#ff6b6b';
        };
        
        document.getElementById('auto-detect-mode').onchange = function() {
            config.autoDetectMode = this.checked;
            saveConfig();
            document.getElementById('click-areas-section').style.display = config.autoDetectMode ? 'none' : 'block';
        };
        
        document.getElementById('light-speed-mode').onchange = function() {
            config.lightSpeedMode = this.checked;
            if (config.lightSpeedMode) {
                config.checkInterval = 50; // Sets to 50ms for lightning speed
                document.getElementById('check-interval').value = 50;
                document.getElementById('check-interval').disabled = true;
            } else {
                document.getElementById('check-interval').disabled = false;
            }
            saveConfig();
            restartMonitoring();
        };

        document.getElementById('add-click-area').onclick = enterClickSelectionMode;

        document.getElementById('clear-areas').onclick = function() {
            if (confirm('Clear all click areas?')) {
                config.clickAreas = [];
                saveConfig();
                updateClickAreasDisplay();
                updateClickAreasCounter();
            }
        };

        document.getElementById('check-interval').onchange = function() {
            if (!config.lightSpeedMode) {
                config.checkInterval = parseInt(this.value) || 1000;
                saveConfig();
                restartMonitoring();
            }
        };

        document.getElementById('toggle-panel').onclick = function() {
            const panel = document.getElementById('auto-clicker-panel');
            const panelContent = Array.from(panel.children).filter(el => !el.classList.contains('drag-handle'));
            const isMinimized = panelContent[0].style.display === 'none';
            
            if (isMinimized) {
                panelContent.forEach(el => el.style.display = '');
                this.textContent = '−'; // Minus sign
            } else {
                panelContent.forEach(el => el.style.display = 'none');
                this.textContent = '+'; // Plus sign
            }
        };

        updateClickAreasDisplay();
        startMonitoring();
    }

    // Starts monitoring for buttons
    let monitoringInterval;
    function startMonitoring() {
        if (monitoringInterval) clearInterval(monitoringInterval);
        monitoringInterval = setInterval(checkForButtons, config.checkInterval);
    }

    function restartMonitoring() {
        startMonitoring();
    }

    // Initializes when ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();