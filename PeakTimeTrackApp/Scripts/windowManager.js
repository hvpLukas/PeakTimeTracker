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

