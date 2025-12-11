/**
 * Main Application
 * Loads data, calculates analytics, and renders visualizations
 */

class App {
  constructor() {
    this.data = null;
    this.analytics = null;
    this.charts = null;
    this.stats = null;
  }

  /**
   * Initialize the application
   */
  async init() {
    try {
      console.log('🚀 Initializing VS Code Year in Review...');
      
      // Load data
      await this.loadData();
      
      // Calculate analytics
      this.calculateAnalytics();
      
      // Render UI
      this.render();
      
      // Hide loading screen
      this.hideLoading();
      
      console.log('✅ Application initialized successfully');
    } catch (error) {
      console.error('❌ Error initializing application:', error);
      this.showError(error.message);
    }
  }

  /**
   * Load consolidated data
   */
  async loadData() {
    try {
      const response = await fetch('year-data.json');
      if (!response.ok) {
        throw new Error('Failed to load data. Make sure you have run process-data.js first.');
      }
      this.data = await response.json();
      console.log(`📊 Loaded data for ${this.data.metadata.totalDays} days`);
    } catch (error) {
      throw new Error(`Data loading failed: ${error.message}`);
    }
  }

  /**
   * Calculate analytics from data
   */
  calculateAnalytics() {
    this.analytics = new Analytics(this.data);
    this.stats = this.analytics.getStats();
    console.log('📈 Analytics calculated:', this.stats);
  }

  /**
   * Render all UI components
   */
  render() {
    this.renderOverview();
    this.renderTopProject();
    this.renderDebugChampion();
    this.renderPeakDay();
    this.renderCalendarHeatmap();
    this.renderCharts();
    this.renderFooter();
  }

  /**
   * Render overview statistics
   */
  renderOverview() {
    document.getElementById('total-hours').textContent = this.stats.totalTime.hours.toLocaleString();
    document.getElementById('total-days').textContent = this.stats.totalDays.toLocaleString();
    document.getElementById('total-saves').textContent = this.stats.totalSaves.toLocaleString();
    document.getElementById('total-debugs').textContent = this.stats.totalDebugs.toLocaleString();
  }

  /**
   * Render top project card
   */
  renderTopProject() {
    const project = this.stats.topProject;
    if (!project) return;

    const card = document.getElementById('top-project');
    card.querySelector('.project-name').textContent = project.name;
    card.querySelector('.project-time').textContent = project.formatted;
    
    document.getElementById('top-project-debugs').textContent = project.debugs.toLocaleString();
    document.getElementById('top-project-branches').textContent = project.branches.length;
    document.getElementById('top-project-tasks').textContent = project.tasks.toLocaleString();

    // Render branch tags
    const branchList = document.getElementById('top-project-branch-list');
    branchList.innerHTML = project.branches
      .slice(0, 10)
      .map(branch => `<span class="branch-tag">${this.escapeHtml(branch)}</span>`)
      .join('');
  }

  /**
   * Render debug champion card
   */
  renderDebugChampion() {
    const champion = this.stats.debugChampion;
    if (!champion) return;

    const card = document.getElementById('debug-champion');
    card.querySelector('.champion-name').textContent = champion.name;
    card.querySelector('.champion-value').textContent = `${champion.debugs.toLocaleString()} debug sessions`;
  }

  /**
   * Render peak day card
   */
  renderPeakDay() {
    const peak = this.stats.peakDay;
    if (!peak) return;

    const card = document.getElementById('peak-day');
    card.querySelector('.peak-day-date').textContent = this.analytics.formatDate(peak.date);
    card.querySelector('.peak-day-time').textContent = peak.formatted;

    // Render project tags
    const projectsContainer = document.getElementById('peak-day-projects');
    projectsContainer.innerHTML = peak.projects
      .map(project => `<span class="project-tag">${this.escapeHtml(project)}</span>`)
      .join('');
  }

  /**
   * Render calendar heatmap
   */
  renderCalendarHeatmap() {
    const container = document.getElementById('calendar-heatmap');
    const calendarData = this.stats.calendarData;

    // Calculate max hours for scaling
    const maxHours = Math.max(...calendarData.map(d => d.hours));
    
    // Create calendar days
    container.innerHTML = calendarData
      .map(day => {
        const level = this.getActivityLevel(day.hours, maxHours);
        return `
          <div class="calendar-day" 
               data-level="${level}" 
               data-date="${day.date}"
               data-hours="${day.hours}"
               title="${day.date}: ${day.hours}h">
          </div>
        `;
      })
      .join('');

    // Add click interactions
    setTimeout(() => {
      this.addCalendarInteractions();
    }, 100);
  }

  /**
   * Get activity level for calendar heatmap (0-4)
   */
  getActivityLevel(hours, maxHours) {
    if (hours === 0) return 0;
    const percentage = (hours / maxHours) * 100;
    if (percentage <= 20) return 1;
    if (percentage <= 40) return 2;
    if (percentage <= 70) return 3;
    return 4;
  }

  /**
   * Add interactions to calendar days
   */
  addCalendarInteractions() {
    const days = document.querySelectorAll('.calendar-day');
    const placeholder = document.querySelector('.calendar-info-placeholder');
    const infoContent = document.getElementById('calendar-info-content');

    if (days.length === 0) return;

    days.forEach(day => {
      day.addEventListener('click', () => {
        const date = day.dataset.date;
        
        // Remove active class from all days
        days.forEach(d => d.classList.remove('active'));
        
        // Add active class to clicked day
        day.classList.add('active');
        
        // Show day info
        this.showDayInfo(date);
        
        // Hide placeholder, show content
        if (placeholder) placeholder.style.display = 'none';
        if (infoContent) infoContent.style.display = 'block';
      });
    });
  }

  /**
   * Show detailed info for a specific day
   */
  showDayInfo(date) {
    // Find the day data
    const dayData = this.data.days.find(d => d.date === date);
    if (!dayData) return;

    // Calculate metrics
    let totalSeconds = 0;
    let totalDebugs = 0;
    let totalSaves = 0;
    const projects = [];

    // Calculate total time based on first and last activity timestamps
    if (dayData.updated && dayData.updated.first && dayData.updated.last) {
      const firstTime = new Date(dayData.updated.first).getTime();
      const lastTime = new Date(dayData.updated.last).getTime();
      totalSeconds = (lastTime - firstTime) / 1000;
    }

    Object.entries(dayData.projects).forEach(([name, data]) => {
      totalDebugs += data.debugs || 0;
      projects.push({
        name,
        seconds: data.seconds || 0,
        formatted: this.analytics.formatTime(data.seconds || 0)
      });
    });

    if (dayData.saves) {
      Object.values(dayData.saves).forEach(count => {
        totalSaves += count;
      });
    }

    // Sort projects by time
    projects.sort((a, b) => b.seconds - a.seconds);

    // Update info panel
    document.getElementById('info-date').textContent = this.analytics.formatDate(date);
    document.getElementById('info-time').textContent = this.analytics.formatTime(totalSeconds);
    document.getElementById('info-projects').textContent = projects.length;
    document.getElementById('info-debugs').textContent = totalDebugs.toLocaleString();
    document.getElementById('info-saves').textContent = totalSaves.toLocaleString();

    // Render project list
    const projectList = document.getElementById('info-project-list');
    if (projects.length > 0) {
      projectList.innerHTML = `
        <h5>Projects (${projects.length})</h5>
        ${projects.map(p => `
          <div class="info-project-item">
            <span class="info-project-name">${this.escapeHtml(p.name)}</span>
            <span class="info-project-time">${p.formatted}</span>
          </div>
        `).join('')}
      `;
    } else {
      projectList.innerHTML = '';
    }
  }

  /**
   * Render all charts
   */
  renderCharts() {
    this.charts = new Charts();
    
    // Create charts
    this.charts.createProjectsChart(this.stats.allProjects);
    this.charts.createBranchesChart(this.stats.topBranches);
  }

  /**
   * Render footer with date range
   */
  renderFooter() {
    const dateRange = this.stats.dateRange;
    if (dateRange.start && dateRange.end) {
      const startDate = new Date(dateRange.start).toLocaleDateString('en-US', { 
        month: 'long', 
        day: 'numeric', 
        year: 'numeric' 
      });
      const endDate = new Date(dateRange.end).toLocaleDateString('en-US', { 
        month: 'long', 
        day: 'numeric', 
        year: 'numeric' 
      });
      document.getElementById('date-range').textContent = `${startDate} - ${endDate}`;
    }
  }

  /**
   * Hide loading screen and show app
   */
  hideLoading() {
    const loading = document.getElementById('loading');
    const app = document.getElementById('app');
    
    setTimeout(() => {
      loading.style.opacity = '0';
      setTimeout(() => {
        loading.style.display = 'none';
        app.style.display = 'block';
        
        // Trigger animations
        setTimeout(() => {
          app.style.opacity = '1';
        }, 50);
      }, 300);
    }, 500);
  }

  /**
   * Show error message
   */
  showError(message) {
    const loading = document.getElementById('loading');
    loading.innerHTML = `
      <div style="text-align: center; max-width: 600px; padding: 2rem;">
        <div style="font-size: 4rem; margin-bottom: 1rem;">❌</div>
        <h2 style="color: #ef4444; margin-bottom: 1rem;">Error Loading Data</h2>
        <p style="color: #cbd5e1; margin-bottom: 2rem;">${this.escapeHtml(message)}</p>
        <div style="background: #1e293b; border: 1px solid #334155; border-radius: 8px; padding: 1rem; text-align: left;">
          <p style="color: #94a3b8; font-size: 0.9rem; margin-bottom: 0.5rem;">To fix this:</p>
          <ol style="color: #cbd5e1; font-size: 0.9rem; margin-left: 1.5rem;">
            <li>Make sure you have run: <code style="background: #0f172a; padding: 0.2rem 0.5rem; border-radius: 4px;">node process-data.js</code></li>
            <li>Check that year-data.json exists in the same directory as index.html</li>
            <li>Ensure your browser allows loading local files (try using a local server)</li>
          </ol>
        </div>
      </div>
    `;
  }

  /**
   * Escape HTML to prevent XSS
   */
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const app = new App();
  app.init();
});

// Made with Bob
