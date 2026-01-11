# macOS File Cleaner - Electron Beta

## Overview

This is a native macOS utility for finding and managing large or old files, built with Electron and React. It provides a clean, modern, and intuitive interface for keeping your storage tidy.

**This is a beta application. While it features safety measures like moving files to the Trash instead of permanently deleting them, always be cautious when managing your files.**

---

## Features

- **Native Directory Picker:** Select any directory on your Mac, including internal and external drives.
- **Advanced Filtering:** Find files based on custom criteria:
    - File size (e.g., larger than 500 MB)
    - File age (e.g., older than 365 days)
    - Combined logic (`AND`/`OR`)
- **System File Protection:** The app actively prevents scanning of critical system directories (`/Applications`, `/System`, `/Library`, etc.) to protect system stability.
- **Real File Actions:**
    - **Copy to Local:** Zips the selected files and saves them to your Downloads folder.
    - **Delete:** Safely moves selected files to the system **Trash Bin**.
    - **Move:** (Beta) Moves selected files to the Trash Bin.
- **Mock Cloud Integration:**
    - Simulate logging in with a Google account and "uploading" files.
- **Modern & Responsive UI:**
    - A clean, pastel color scheme inspired by modern application design.
- **Persistent Settings:** Your filter criteria are saved locally.

---

## Tech Stack

- **Framework:** Electron
- **Frontend:** React, TypeScript
- **Styling:** Tailwind CSS

---

## How to Run (for Testing)

### Prerequisites
You need to have [Node.js](https://nodejs.org/) installed on your Mac. This will also install `npm` (Node Package Manager).

### Steps
1.  **Clone the repository (or download and unzip the files).**
2.  **Open the Terminal app.**
3.  **Navigate to the project directory:**
    ```bash
    cd /path/to/your/project/folder
    ```
4.  **Install dependencies:**
    ```bash
    npm install
    ```
5.  **Run the application:**
    ```bash
    npm start
    ```
The application window should now open.
