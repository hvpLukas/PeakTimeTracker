const { app, BrowserWindow, Tray, Menu, nativeImage, ipcMain, Notification } = require('electron');
const path = require('path');
const sharp = require('sharp');

let tray = null;
let trackerWindow = null; 
let genericWindow = null; 
let isTracking = false;
let isLoggedIn = false;
let isQuitting = false; 

function createGenericWindow(page) {
    if (genericWindow) {
        genericWindow.close();
    }
    genericWindow = new BrowserWindow({
        width: 600,
        height: 900,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
        }
    });

    const filePath = path.join(__dirname, 'Pages', `${page}.html`);
    genericWindow.loadFile(filePath);

    genericWindow.on('closed', () => {
        genericWindow = null;
    });
}

function startTracking() {
    if (trackerWindow) {
        trackerWindow.show();
    } else {
        trackerWindow = new BrowserWindow({
            width: 600,
            height: 900,
            webPreferences: {
                preload: path.join(__dirname, 'preload.js'),
                contextIsolation: true,
                nodeIntegration: false,
            }
        });
        const filePath = path.join(__dirname, 'Pages', 'startTimeTrackerPage.html');
        trackerWindow.loadFile(filePath);

        trackerWindow.on('close', (event) => {
            if (!isQuitting) {
                event.preventDefault();
                trackerWindow.hide();
                updateTray(); 
            }
        });

        trackerWindow.on('closed', () => {
            trackerWindow = null;
        });
    }
    isTracking = true;
    updateTray();
}

function stopTracking() {
    if (trackerWindow) {
        trackerWindow.destroy();
    }
    createGenericWindow('stopTimeTrackerPage');
    isTracking = false;
    updateTray();
}

function toggleTrackerWindowVisibility() {
    if (trackerWindow) {
        if (trackerWindow.isVisible()) {
            trackerWindow.hide();
        } else {
            trackerWindow.show();
        }
    }
    updateTray();
}


function updateTray() {
    let menuTemplate = [];
    if (isLoggedIn) {
        if (isTracking) {
            menuTemplate.push({
                label: trackerWindow && trackerWindow.isVisible() ? 'Hide Timer' : 'Show Timer',
                click: toggleTrackerWindowVisibility
            });
            menuTemplate.push({
                label: 'Stop TimeTracking',
                click: stopTracking
            });
        } else {
            menuTemplate.push({
                label: 'Start TimeTracking',
                click: startTracking
            });
        }
        menuTemplate.push({ type: 'separator' });
        menuTemplate.push({ label: 'Settings' })
        menuTemplate.push({ type: 'separator' });
        menuTemplate.push({ label: 'Quit', click: () => app.quit() });

    } else {
        menuTemplate.push({ label: 'Login', click: () => createGenericWindow('LoginPage') });
        menuTemplate.push({ type: 'separator' });
        menuTemplate.push({ label: 'Quit', click: () => app.quit() });
    }
    const contextMenu = Menu.buildFromTemplate(menuTemplate);
    tray.setContextMenu(contextMenu);
}

app.on('before-quit', () => {
    isQuitting = true;
});

app.whenReady().then(async () => {
    let icon;
    try {
        const iconPath = path.join(__dirname, 'Assets', 'monkeyIcon.png');
        const resizedIconBuffer = await sharp(iconPath)
            .resize(16, 16)
            .toBuffer();
        icon = nativeImage.createFromBuffer(resizedIconBuffer);
    } catch (error) {
        console.error('Failed to create custom tray icon:', error);
    }

    tray = new Tray(icon);
    tray.setToolTip('PeakTimeTracker');
    updateTray();
    createGenericWindow('LoginPage');
});

ipcMain.on('login-success', () => {
    isLoggedIn = true;
    updateTray();
    new Notification({ title: 'Login successful!', body: 'You can start tracking from the tray menu.' }).show();
    if (genericWindow) {
        genericWindow.close();
    }
});


app.on('window-all-closed', () => {
});

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0 && !isLoggedIn) {
        createGenericWindow('LoginPage');
    }
});
