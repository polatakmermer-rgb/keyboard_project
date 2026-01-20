const { app, BrowserWindow } = require('electron');
const path = require('path');
const { uIOhook, UiohookKey } = require('uiohook-napi');

let mainWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 800,
        height: 600,
        frame: true, // Keep frame for now so user can move/minimize
        transparent: false,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false // Simpler for this small project to allow IPC
        },
        icon: path.join(__dirname, 'icon.png') // Optional
    });

    mainWindow.loadFile('index.html');

    // Uncomment to debug
    // mainWindow.webContents.openDevTools();

    mainWindow.on('closed', function () {
        mainWindow = null;
    });
}

app.whenReady().then(() => {
    createWindow();

    // Initialize Global Hook
    uIOhook.on('keydown', (e) => {
        if (mainWindow && !mainWindow.isDestroyed()) {
            // Send keycode to renderer
            mainWindow.webContents.send('global-keydown', {
                keycode: e.keycode,
                // Map some common keys if needed, but renderer just needs a trigger
                rawCode: e.keycode
            });
        }
    });

    uIOhook.on('keyup', (e) => {
        if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send('global-keyup', {
                keycode: e.keycode
            });
        }
    });

    uIOhook.start();
});

app.on('window-all-closed', function () {
    if (process.platform !== 'darwin') app.quit();
});

app.on('activate', function () {
    if (mainWindow === null) createWindow();
});
