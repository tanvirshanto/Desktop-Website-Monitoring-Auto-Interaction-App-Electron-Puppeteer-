# Real-Time Website Monitor & Auto-Click Automation Tool

A desktop automation tool built with **Electron** and **Puppeteer** that monitors webpages in real time and automatically performs actions when specific conditions are met.

The application continuously checks a webpage for predefined triggers (such as button availability or specific text) and automatically clicks the desired element when the condition is satisfied.

---

## Features

- Real-time website monitoring
- Automatic button click when trigger conditions are met
- Configurable via `config.json`
- Supports **headless** and **visible** browser modes
- Runs as a **desktop application using Electron**
- System tray support for background monitoring
- Easy to customize for different websites

---

## Technologies Used

- Node.js
- Electron
- Puppeteer
- JavaScript

---

## Installation

Clone the repository:

```bash
git clone https://github.com/yourusername/website-monitor.git
cd website-monitor

npm install
npm start

Config Fields

Field	Description
url	Target webpage to monitor
checkInterval	Time between checks (milliseconds)
triggerSelector	CSS selector for the element to monitor
triggerText	Text to detect within the element
buttonSelector	Button to click when condition is met
headless	Run browser in background if true

## Exmaple Json

{
  "url": "https://example.com/product",
  "checkInterval": 35000,
  "triggerSelector": "#add-to-cart",
  "triggerText": "Add to Cart",
  "buttonSelector": "#add-to-cart",
  "headless": false
}
