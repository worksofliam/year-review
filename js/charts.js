/**
 * Charts Module
 * Configures and creates Chart.js visualizations
 */

class Charts {
  constructor() {
    this.charts = {};
    this.defaultOptions = {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          labels: {
            color: '#cbd5e1',
            font: {
              family: 'Inter, sans-serif',
              size: 12
            }
          }
        },
        tooltip: {
          backgroundColor: '#1e293b',
          titleColor: '#f1f5f9',
          bodyColor: '#cbd5e1',
          borderColor: '#334155',
          borderWidth: 1,
          padding: 12,
          displayColors: true,
          callbacks: {}
        }
      },
      scales: {}
    };
  }

  /**
   * Create projects bar chart
   */
  createProjectsChart(projects) {
    const ctx = document.getElementById('projects-chart');
    if (!ctx) return;

    // Take top 10 projects
    const topProjects = projects.slice(0, 10);
    
    const data = {
      labels: topProjects.map(p => p.name),
      datasets: [{
        label: 'Hours',
        data: topProjects.map(p => p.hours),
        backgroundColor: this.generateGradients(topProjects.length),
        borderColor: '#6366f1',
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false
      }]
    };

    const config = {
      type: 'bar',
      data: data,
      options: {
        ...this.defaultOptions,
        indexAxis: 'y',
        plugins: {
          ...this.defaultOptions.plugins,
          legend: {
            display: false
          },
          tooltip: {
            ...this.defaultOptions.plugins.tooltip,
            callbacks: {
              label: (context) => {
                const project = topProjects[context.dataIndex];
                return [
                  `Time: ${project.formatted}`,
                  `Debugs: ${project.debugs}`,
                  `Branches: ${project.branches.length}`
                ];
              }
            }
          }
        },
        scales: {
          x: {
            grid: {
              color: '#334155'
            },
            ticks: {
              color: '#cbd5e1',
              font: {
                family: 'Inter, sans-serif'
              }
            }
          },
          y: {
            grid: {
              display: false
            },
            ticks: {
              color: '#cbd5e1',
              font: {
                family: 'Inter, sans-serif',
                size: 11
              }
            }
          }
        }
      }
    };

    this.charts.projects = new Chart(ctx, config);
  }

  /**
   * Create branches horizontal bar chart
   */
  createBranchesChart(branches) {
    const ctx = document.getElementById('branches-chart');
    if (!ctx) return;

    const data = {
      labels: branches.map(b => b.name),
      datasets: [{
        label: 'Days Worked',
        data: branches.map(b => b.count),
        backgroundColor: this.generateGradients(branches.length, '#8b5cf6'),
        borderColor: '#8b5cf6',
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false
      }]
    };

    const config = {
      type: 'bar',
      data: data,
      options: {
        ...this.defaultOptions,
        indexAxis: 'y',
        plugins: {
          ...this.defaultOptions.plugins,
          legend: {
            display: false
          },
          tooltip: {
            ...this.defaultOptions.plugins.tooltip,
            callbacks: {
              label: (context) => {
                return `Worked on ${context.parsed.x} days`;
              }
            }
          }
        },
        scales: {
          x: {
            grid: {
              color: '#334155'
            },
            ticks: {
              color: '#cbd5e1',
              font: {
                family: 'Inter, sans-serif'
              },
              stepSize: 1
            }
          },
          y: {
            grid: {
              display: false
            },
            ticks: {
              color: '#cbd5e1',
              font: {
                family: 'Inter, sans-serif',
                size: 11
              }
            }
          }
        }
      }
    };

    this.charts.branches = new Chart(ctx, config);
  }

  /**
   * Generate gradient colors for charts
   */
  generateGradients(count, baseColor = '#6366f1') {
    const colors = [];
    for (let i = 0; i < count; i++) {
      const opacity = 0.9 - (i * 0.05);
      colors.push(this.hexToRgba(baseColor, Math.max(opacity, 0.4)));
    }
    return colors;
  }

  /**
   * Convert hex color to rgba
   */
  hexToRgba(hex, alpha = 1) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  /**
   * Destroy all charts
   */
  destroyAll() {
    Object.values(this.charts).forEach(chart => {
      if (chart) chart.destroy();
    });
    this.charts = {};
  }
}

// Export for use in browser
if (typeof window !== 'undefined') {
  window.Charts = Charts;
}

// Made with Bob
