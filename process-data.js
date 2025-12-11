#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Configuration
const TRACKER_DIR = '/Users/barry/.vscode-tracker';
const OUTPUT_FILE = path.join(__dirname, 'year-data.json');

console.log('🔍 VS Code Year-in-Review Data Processor\n');

// Read all JSON files from the tracker directory
function getAllTrackerFiles() {
  try {
    const files = fs.readdirSync(TRACKER_DIR);
    return files
      .filter(file => file.startsWith('.vscode-tracker-') && file.endsWith('.json'))
      .map(file => path.join(TRACKER_DIR, file));
  } catch (error) {
    console.error(`❌ Error reading directory ${TRACKER_DIR}:`, error.message);
    process.exit(1);
  }
}

// Parse date from filename (format: .vscode-tracker-DD-MM-YYYY.json)
function parseDateFromFilename(filename) {
  const match = filename.match(/\.vscode-tracker-(\d+)-(\d+)-(\d+)\.json$/);
  if (match) {
    const [, day, month, year] = match;
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }
  return null;
}

// Process all tracker files
function processTrackerFiles(files) {
  const consolidatedData = {
    metadata: {
      totalDays: 0,
      dateRange: { start: null, end: null },
      processedAt: new Date().toISOString()
    },
    days: []
  };

  let validDays = 0;
  let skippedDays = 0;

  files.forEach(file => {
    try {
      const content = fs.readFileSync(file, 'utf8');
      const data = JSON.parse(content);
      const date = parseDateFromFilename(path.basename(file));

      if (!date) {
        console.warn(`⚠️  Could not parse date from: ${path.basename(file)}`);
        skippedDays++;
        return;
      }

      // Filter projects: only include those with non-empty branches
      const filteredProjects = {};
      let hasValidProjects = false;
      let totalDaySeconds = 0;

      if (data.day && data.day.projects) {
        Object.entries(data.day.projects).forEach(([projectName, projectData]) => {
          if (projectData.branches && projectData.branches.length > 0) {
            filteredProjects[projectName] = projectData;
            hasValidProjects = true;
            totalDaySeconds += projectData.seconds || 0;
          }
        });
      }

      // Check if day exceeds 24 hours (86400 seconds) and adjust if needed
      const maxSecondsPerDay = 86400; // 24 hours
      if (totalDaySeconds > maxSecondsPerDay) {
        const adjustmentFactor = 0.5; // Divide by 2
        console.warn(`⚠️  ${date} exceeds 24 hours (${Math.round(totalDaySeconds / 3600)}h). Adjusting by factor of ${adjustmentFactor}...`);
        
        // Adjust all project times
        Object.keys(filteredProjects).forEach(projectName => {
          filteredProjects[projectName].seconds *= adjustmentFactor;
        });
      }

      // Only include days with valid projects
      if (hasValidProjects) {
        consolidatedData.days.push({
          date,
          projects: filteredProjects,
          saves: data.day.saves || {},
          updated: data.day.updated || {}
        });
        validDays++;
      } else {
        skippedDays++;
      }
    } catch (error) {
      console.error(`❌ Error processing ${path.basename(file)}:`, error.message);
      skippedDays++;
    }
  });

  // Sort days by date
  consolidatedData.days.sort((a, b) => a.date.localeCompare(b.date));

  // Update metadata
  consolidatedData.metadata.totalDays = validDays;
  if (consolidatedData.days.length > 0) {
    consolidatedData.metadata.dateRange.start = consolidatedData.days[0].date;
    consolidatedData.metadata.dateRange.end = consolidatedData.days[consolidatedData.days.length - 1].date;
  }

  console.log(`✅ Processed ${files.length} files`);
  console.log(`   Valid days: ${validDays}`);
  console.log(`   Skipped days: ${skippedDays}`);
  console.log(`   Date range: ${consolidatedData.metadata.dateRange.start} to ${consolidatedData.metadata.dateRange.end}\n`);

  return consolidatedData;
}

// Main execution
function main() {
  console.log(`📂 Reading from: ${TRACKER_DIR}`);
  
  const files = getAllTrackerFiles();
  console.log(`📄 Found ${files.length} tracker files\n`);

  if (files.length === 0) {
    console.error('❌ No tracker files found!');
    process.exit(1);
  }

  console.log('⚙️  Processing files...\n');
  const consolidatedData = processTrackerFiles(files);

  console.log('💾 Writing consolidated data...');
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(consolidatedData, null, 2));
  
  const stats = fs.statSync(OUTPUT_FILE);
  const sizeKB = (stats.size / 1024).toFixed(2);
  
  console.log(`✅ Successfully created: ${OUTPUT_FILE}`);
  console.log(`   File size: ${sizeKB} KB`);
  console.log(`   Total days with activity: ${consolidatedData.metadata.totalDays}\n`);
  console.log('🎉 Done! You can now open index.html in your browser.\n');
}

main();

// Made with Bob
