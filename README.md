# 🚀 Productivity Dashboard

A clean, modern productivity dashboard built with vanilla HTML, CSS, and JavaScript. Features a greeting system, focus timer, to-do list, and quick links—all stored locally in your browser.

![Dashboard Preview](https://via.placeholder.com/800x400/6c63ff/ffffff?text=Productivity+Dashboard)

## ✨ Features

### Core Features (MVP)
- **Dynamic Greeting** - Shows current time, date, and personalized greeting based on time of day
- **Focus Timer** - 25-minute Pomodoro timer with start, pause, and reset controls
- **To-Do List** - Add, edit, mark complete, and delete tasks
- **Quick Links** - Customizable shortcut buttons to your favorite websites
- **Local Storage** - All data persists across browser sessions

### 🎯 Bonus Challenges (5/5 Implemented)
1. ✅ **Light/Dark Mode** - Toggle between themes with preference saved
2. ✅ **Custom Name** - Personalize your greeting message
3. ✅ **Custom Pomodoro Time** - Adjust timer duration (1-120 minutes)
4. ✅ **Prevent Duplicate Tasks** - Case-insensitive duplicate detection
5. ✅ **Sort Tasks** - Toggle sorting (incomplete tasks first)

## 🛠️ Technology Stack

- **HTML5** - Semantic structure
- **CSS3** - Modern styling with CSS custom properties
- **Vanilla JavaScript** - No frameworks or libraries
- **Local Storage API** - Client-side data persistence

## 📁 Project Structure

```
productivity-dashboard/
├── index.html          # Main HTML structure
├── css/
│   └── styles.css      # All styling (single file)
├── js/
│   └── app.js          # All JavaScript logic (single file)
└── README.md           # Documentation
```

## 🚀 Getting Started

### Option 1: Local Setup
1. Clone or download this repository
2. Open `index.html` in a modern browser (Chrome, Firefox, Edge, Safari)
3. Start being productive!

### Option 2: GitHub Pages
1. Fork this repository
2. Go to Settings → Pages
3. Select branch `main` and root folder `/`
4. Visit your deployed site at `https://yourusername.github.io/productivity-dashboard`

## 📖 Usage Guide

### Greeting & Time
- The greeting changes based on the current time:
  - 5am-12pm: "Good morning"
  - 12pm-5pm: "Good afternoon"
  - 5pm-9pm: "Good evening"
  - 9pm-5am: "Good night"
- Click the **⚙️ settings** or **✏️ edit** icon to set your name

### Focus Timer
- Default timer is 25 minutes (Pomodoro technique)
- Click **⚙️** next to timer to customize duration (1-120 min)
- **Start** begins countdown
- **Pause** stops timer (resume with Start)
- **Reset** returns to default duration
- Timer state persists if you refresh the page
- Desktop notifications when timer completes (if permission granted)

### To-Do List
- Type a task and press **Enter** or click **+**
- Check the box to mark complete
- Click **✏️** to edit a task (press Enter to save, Esc to cancel)
- Click **🗑️** to delete a task
- Click **↕️** to toggle task sorting (incomplete → completed)
- Duplicate tasks (case-insensitive) are prevented with a warning

### Quick Links
- Click any link button to open in a new tab
- Click **+ Add Link** to create a new shortcut
- Click **✕** on a link to remove it
- Default links: Gmail, GitHub, YouTube

### Theme
- Click **🌙/☀️** icon in the top-right to toggle dark/light mode
- Your preference is saved automatically

## 💾 Data Storage

All data is stored in your browser's Local Storage:

```javascript
{
  "userName": "Your Name",
  "theme": "light" | "dark",
  "timerDuration": 25,
  "timerState": { timeRemaining: 1500, isRunning: false },
  "tasks": [
    { id: "abc123", text: "Complete project", completed: false, createdAt: 1234567890 }
  ],
  "quickLinks": [
    { id: "def456", label: "Gmail", url: "https://gmail.com" }
  ],
  "tasksSorted": false
}
```

**Note**: Clearing browser data will erase all stored information.

## 🎨 Customization

### Changing Colors
Edit CSS custom properties in `css/styles.css`:

```css
:root {
    --accent: #6c63ff;        /* Primary color */
    --bg-primary: #f0f4ff;    /* Background */
    --text-primary: #1a1a2e;  /* Text color */
    /* ... more variables */
}
```

### Adding Features
The code is modular with clear sections:
- **Theme Module** - Line ~40
- **Greeting Module** - Line ~60
- **Timer Module** - Line ~120
- **Todo Module** - Line ~230
- **QuickLinks Module** - Line ~400

## 🌐 Browser Compatibility

Works on all modern browsers:
- ✅ Chrome/Edge 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Opera 76+

**Required browser features**:
- CSS Custom Properties
- ES6+ JavaScript
- LocalStorage API

## 📱 Responsive Design

Fully responsive with breakpoints:
- Desktop: 700px+ (optimal)
- Tablet: 481-700px
- Mobile: 320-480px

## 🔒 Privacy

- **100% client-side** - No data is sent to any server
- **No tracking** - No analytics or third-party scripts
- **No cookies** - Uses LocalStorage only
- **No accounts** - No sign-up required

## 🐛 Known Issues

- Timer doesn't run in background on mobile browsers (browser limitation)
- Notifications require permission grant
- LocalStorage has ~5-10MB limit (sufficient for this app)

## 🚧 Future Enhancements

Possible improvements:
- [ ] Export/import tasks as JSON
- [ ] Task categories/tags
- [ ] Multiple timer presets (short break, long break)
- [ ] Sound notification when timer completes
- [ ] Task statistics and history
- [ ] Drag-and-drop task reordering
- [ ] Background images

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- Font: System fonts for fast loading
- Icons: Unicode emoji characters
- Design inspiration: Modern productivity apps

## 💬 Support

If you encounter issues:
1. Check browser console for errors (F12)
2. Try clearing LocalStorage: `localStorage.clear()`
3. Ensure JavaScript is enabled
4. Test in an incognito/private window

---

**Made with ❤️ for productivity enthusiasts**

⭐ Star this repo if you find it helpful!
