const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs').promises;

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    titleBarStyle: 'hidden',
    trafficLightPosition: { x: 15, y: 15 },
  });

  win.loadFile('index.html');
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// --- IPC Handlers for File System Operations ---

ipcMain.handle('dialog:openDirectory', async () => {
  const { canceled, filePaths } = await dialog.showOpenDialog({
    properties: ['openDirectory'],
  });
  if (canceled) {
    return null;
  } else {
    return filePaths[0];
  }
});

async function getFiles(dir) {
    const dirents = await fs.readdir(dir, { withFileTypes: true });
    const files = await Promise.all(dirents.map(async (dirent) => {
        const res = path.resolve(dir, dirent.name);
        if (dirent.isDirectory()) {
            return getFiles(res);
        } else {
            try {
                const stats = await fs.stat(res);
                return {
                    name: dirent.name,
                    path: res,
                    size: stats.size,
                    lastModified: stats.mtime.getTime(),
                };
            } catch (err) {
                console.error(`Could not stat file ${res}:`, err);
                return null;
            }
        }
    }));
    return files.flat().filter(file => file !== null);
}


ipcMain.handle('fs:scanDirectory', async (event, dirPath) => {
    try {
        return await getFiles(dirPath);
    } catch (err) {
        console.error('Error scanning directory:', err);
        return [];
    }
});

ipcMain.handle('fs:deleteFiles', async (event, filePaths) => {
    const results = [];
    for (const filePath of filePaths) {
        try {
            await shell.trashItem(filePath);
            results.push({ path: filePath, success: true });
        } catch (error) {
            console.error(`Failed to trash item: ${filePath}`, error);
            results.push({ path: filePath, success: false, error: error.message });
        }
    }
    return results;
});

ipcMain.handle('fs:moveFiles', async(event, files, destinationDir) => {
    // This is a placeholder for a real implementation.
    // A real implementation would need to handle permissions, name conflicts, etc.
    console.log(`Pretending to move ${files.length} files to ${destinationDir}`);
    // For now, we'll just trash them like a delete operation for the beta.
    return ipcMain.handle('fs:deleteFiles', event, files.map(f => f.path));
});
