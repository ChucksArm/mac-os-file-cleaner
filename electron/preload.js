const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  openDirectoryDialog: () => ipcRenderer.invoke('dialog:openDirectory'),
  scanDirectory: (path) => ipcRenderer.invoke('fs:scanDirectory', path),
  deleteFiles: (filePaths) => ipcRenderer.invoke('fs:deleteFiles', filePaths),
  moveFiles: (filePaths, destination) => ipcRenderer.invoke('fs:moveFiles', filePaths, destination)
});
