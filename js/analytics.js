/**
 * Analytics Module
 * Calculates insights from consolidated VS Code tracker data
 */

class Analytics {
  constructor(data) {
    this.data = data;
    this.days = data.days || [];
  }

  /**
   * Calculate total time spent in VS Code across all days
   */
  getTotalTime() {
    let totalSeconds = 0;
    this.days.forEach(day => {
      // Calculate time based on first and last activity timestamps
      if (day.updated && day.updated.first && day.updated.last) {
        const firstTime = new Date(day.updated.first).getTime();
        const lastTime = new Date(day.updated.last).getTime();
        totalSeconds += (lastTime - firstTime) / 1000;
      }
    });
    return {
      seconds: totalSeconds,
      hours: Math.round(totalSeconds / 3600),
      formatted: this.formatTime(totalSeconds)
    };
  }

  /**
   * Find the project with the most time spent
   */
  getTopProject() {
    const projectTotals = {};
    
    this.days.forEach(day => {
      Object.entries(day.projects).forEach(([name, data]) => {
        if (!projectTotals[name]) {
          projectTotals[name] = {
            name,
            seconds: 0,
            debugs: 0,
            tasks: 0,
            branches: new Set()
          };
        }
        projectTotals[name].seconds += data.seconds || 0;
        projectTotals[name].debugs += data.debugs || 0;
        projectTotals[name].tasks += data.tasks || 0;
        
        // Collect unique branches
        if (data.branches) {
          data.branches.forEach(branch => projectTotals[name].branches.add(branch));
        }
      });
    });

    // Convert to array and sort by time
    const projects = Object.values(projectTotals).map(p => ({
      ...p,
      branches: Array.from(p.branches),
      hours: Math.round(p.seconds / 3600),
      formatted: this.formatTime(p.seconds)
    }));

    projects.sort((a, b) => b.seconds - a.seconds);

    return projects[0] || null;
  }

  /**
   * Get all projects sorted by time
   */
  getAllProjects() {
    const projectTotals = {};
    
    this.days.forEach(day => {
      Object.entries(day.projects).forEach(([name, data]) => {
        if (!projectTotals[name]) {
          projectTotals[name] = {
            name,
            seconds: 0,
            debugs: 0,
            tasks: 0,
            branches: new Set()
          };
        }
        projectTotals[name].seconds += data.seconds || 0;
        projectTotals[name].debugs += data.debugs || 0;
        projectTotals[name].tasks += data.tasks || 0;
        
        if (data.branches) {
          data.branches.forEach(branch => projectTotals[name].branches.add(branch));
        }
      });
    });

    const projects = Object.values(projectTotals).map(p => ({
      ...p,
      branches: Array.from(p.branches),
      hours: Math.round(p.seconds / 3600),
      formatted: this.formatTime(p.seconds)
    }));

    projects.sort((a, b) => b.seconds - a.seconds);
    return projects;
  }

  /**
   * Get most worked-on branches (excluding main)
   */
  getTopBranches(limit = 10) {
    const branchCounts = {};
    
    this.days.forEach(day => {
      Object.values(day.projects).forEach(project => {
        if (project.branches) {
          project.branches.forEach(branch => {
            // Exclude main/master branches
            if (branch.toLowerCase() !== 'main' && branch.toLowerCase() !== 'master') {
              branchCounts[branch] = (branchCounts[branch] || 0) + 1;
            }
          });
        }
      });
    });

    // Convert to array and sort
    const branches = Object.entries(branchCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, limit);

    return branches;
  }

  /**
   * Get file type statistics
   */
  getFileTypeStats() {
    const fileTypeTotals = {};
    
    this.days.forEach(day => {
      if (day.saves) {
        Object.entries(day.saves).forEach(([ext, count]) => {
          fileTypeTotals[ext] = (fileTypeTotals[ext] || 0) + count;
        });
      }
    });

    // Convert to array and sort
    const fileTypes = Object.entries(fileTypeTotals)
      .map(([extension, saves]) => ({ extension, saves }))
      .sort((a, b) => b.saves - a.saves);

    const totalSaves = fileTypes.reduce((sum, ft) => sum + ft.saves, 0);

    return fileTypes.map(ft => ({
      ...ft,
      percentage: ((ft.saves / totalSaves) * 100).toFixed(1)
    }));
  }

  /**
   * Find project that needed the most debugging
   */
  getDebugChampion() {
    const projectDebugs = {};
    
    this.days.forEach(day => {
      Object.entries(day.projects).forEach(([name, data]) => {
        projectDebugs[name] = (projectDebugs[name] || 0) + (data.debugs || 0);
      });
    });

    const projects = Object.entries(projectDebugs)
      .map(([name, debugs]) => ({ name, debugs }))
      .sort((a, b) => b.debugs - a.debugs);

    return projects[0] || null;
  }

  /**
   * Find the day with most VS Code activity
   */
  getPeakDay() {
    const dayTotals = this.days.map(day => {
      let totalSeconds = 0;
      const projectList = [];
      
      // Calculate time based on first and last activity timestamps
      if (day.updated && day.updated.first && day.updated.last) {
        const firstTime = new Date(day.updated.first).getTime();
        const lastTime = new Date(day.updated.last).getTime();
        totalSeconds = (lastTime - firstTime) / 1000;
      }
      
      Object.entries(day.projects).forEach(([name, data]) => {
        projectList.push(name);
      });

      return {
        date: day.date,
        seconds: totalSeconds,
        hours: Math.round(totalSeconds / 3600),
        formatted: this.formatTime(totalSeconds),
        projects: projectList,
        projectCount: projectList.length
      };
    });

    dayTotals.sort((a, b) => b.seconds - a.seconds);
    return dayTotals[0] || null;
  }

  /**
   * Get activity data for calendar heatmap
   */
  getCalendarData() {
    return this.days.map(day => {
      // Calculate time based on first and last activity timestamps
      let totalSeconds = 0;
      
      if (day.updated && day.updated.first && day.updated.last) {
        const firstTime = new Date(day.updated.first).getTime();
        const lastTime = new Date(day.updated.last).getTime();
        totalSeconds = (lastTime - firstTime) / 1000; // Convert ms to seconds
      }

      return {
        date: day.date,
        hours: Math.round(totalSeconds / 3600),
        seconds: totalSeconds
      };
    });
  }

  /**
   * Get total debug sessions
   */
  getTotalDebugs() {
    let total = 0;
    this.days.forEach(day => {
      Object.values(day.projects).forEach(project => {
        total += project.debugs || 0;
      });
    });
    return total;
  }

  /**
   * Get total file saves
   */
  getTotalSaves() {
    let total = 0;
    this.days.forEach(day => {
      if (day.saves) {
        Object.values(day.saves).forEach(count => {
          total += count;
        });
      }
    });
    return total;
  }

  /**
   * Format seconds into human-readable time
   */
  formatTime(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  }

  /**
   * Format date for display
   */
  formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  /**
   * Get comprehensive statistics
   */
  getStats() {
    return {
      totalTime: this.getTotalTime(),
      totalDays: this.days.length,
      totalDebugs: this.getTotalDebugs(),
      totalSaves: this.getTotalSaves(),
      topProject: this.getTopProject(),
      allProjects: this.getAllProjects(),
      topBranches: this.getTopBranches(),
      fileTypes: this.getFileTypeStats(),
      debugChampion: this.getDebugChampion(),
      peakDay: this.getPeakDay(),
      calendarData: this.getCalendarData(),
      dateRange: this.data.metadata?.dateRange || {}
    };
  }
}

// Export for use in browser
if (typeof window !== 'undefined') {
  window.Analytics = Analytics;
}

// Made with Bob
