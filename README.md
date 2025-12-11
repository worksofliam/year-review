# 🎯 VS Code Year in Review 2025

A beautiful, interactive web application that visualizes your VS Code activity throughout the year. Analyze your coding patterns, discover your most-worked projects, and celebrate your development journey!

![VS Code Year in Review](https://img.shields.io/badge/Year-2025-blue) ![Status](https://img.shields.io/badge/Status-Ready-success)

## ✨ Features

### 📊 Key Insights

- **🏆 Top Project** - Discover which project consumed most of your time
- **🌿 Branch Activity** - See your most active branches (excluding main)
- **🐛 Debug Champion** - Find out which project needed the most debugging
- **⏰ Peak Day** - Identify your most productive day in VS Code
- **📅 Activity Calendar** - GitHub-style heatmap of your daily activity

### 🎨 Design Features

- Modern dark theme with gradient accents
- Smooth animations and transitions
- Interactive charts powered by Chart.js
- Fully responsive (mobile, tablet, desktop)
- Clean, professional typography

## 🚀 Quick Start

### Prerequisites

- Node.js installed on your system
- VS Code Tracker data in `/Users/barry/.vscode-tracker`

### Installation & Usage

1. **Clone or download this repository**
   ```bash
   cd /Users/barry/Downloads/year-review
   ```

2. **Process your VS Code tracker data**
   ```bash
   node process-data.js
   ```
   
   This will:
   - Read all JSON files from your `.vscode-tracker` directory
   - Filter out projects with no branch activity
   - Consolidate everything into `year-data.json`
   - Display processing statistics

3. **Open the web app**
   
   **Option A: Using a local server (recommended)**
   ```bash
   # Using Python 3
   python3 -m http.server 8080
   
   # Or using Node.js http-server
   npx http-server -p 8080
   ```
   Then open: http://localhost:8080

   **Option B: Direct file access**
   - Simply open `index.html` in your browser
   - Note: Some browsers may restrict local file access

## 📁 Project Structure

```
year-review/
├── index.html              # Main web application
├── process-data.js         # Data consolidation script
├── year-data.json          # Generated consolidated data (165 KB)
├── package.json            # Project metadata
├── README.md               # This file
├── css/
│   └── styles.css          # All styling and animations
└── js/
    ├── analytics.js        # Analytics calculations
    ├── charts.js           # Chart.js configurations
    └── app.js              # Main application logic
```

## 📊 Data Processing

The `process-data.js` script:

- ✅ Reads all `.vscode-tracker-*.json` files
- ✅ Filters projects with empty branches (no actual work)
- ✅ Aggregates data across all days
- ✅ Handles malformed JSON files gracefully
- ✅ Generates a single consolidated file

### Processing Results

From your data:
- **Total files found**: 228
- **Valid days processed**: 209
- **Date range**: January 30, 2025 - December 11, 2025
- **Output size**: 165.65 KB

## 🎨 Customization

### Changing Colors

Edit `css/styles.css` and modify the CSS variables:

```css
:root {
  --primary: #6366f1;        /* Main accent color */
  --secondary: #8b5cf6;      /* Secondary accent */
  --bg-primary: #0f172a;     /* Background color */
  /* ... more variables ... */
}
```

### Adjusting Chart Limits

Edit `js/charts.js` to change how many items are displayed:

```javascript
// Show top 10 projects (default)
const topProjects = projects.slice(0, 10);
```

## 🔧 Troubleshooting

### "Failed to load data" Error

**Solution**: Make sure you've run the preprocessing script:
```bash
node process-data.js
```

### Charts Not Displaying

**Solution**: Ensure you're using a local server, not opening the file directly:
```bash
npx http-server -p 8080
```

### Data Not Updating

**Solution**: 
1. Delete `year-data.json`
2. Run `node process-data.js` again
3. Hard refresh your browser (Cmd+Shift+R on Mac, Ctrl+Shift+R on Windows)

### Malformed JSON Files

The script automatically handles and skips corrupted JSON files. Check the console output for details about skipped files.

## 📈 Understanding Your Data

### Projects
- Only projects with non-empty branches are included
- Time is measured in seconds and converted to hours
- Debug sessions count each time you started debugging

### Branches
- "main" and "master" branches are excluded from the branch activity chart
- Branch counts represent the number of days you worked on each branch

### Activity Calendar
- Darker colors indicate more hours spent coding
- Hover over any day to see exact hours
- Empty days (no activity) are shown in the lightest shade

## 🛠️ Technologies Used

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Charts**: Chart.js v4
- **Data Processing**: Node.js (built-in modules only)
- **Fonts**: Inter (Google Fonts)

## 📝 NPM Scripts

```bash
# Process VS Code tracker data
npm run process

# Start local server and open in browser
npm run serve
```

## 🎯 Future Enhancements

Potential features for future versions:
- Monthly/quarterly breakdowns
- Project comparison views
- Export reports as PDF
- Time-of-day activity analysis
- Language-specific statistics
- Commit correlation (if git data available)

## 📄 License

MIT License - Feel free to use and modify as needed!

## 🙏 Acknowledgments

Built with data from VS Code Tracker extension. Designed to celebrate your coding journey and provide insights into your development patterns.

---

**Enjoy exploring your year in code! 🚀**