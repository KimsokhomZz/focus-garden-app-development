const fs = require('fs');
const path = require('path');

// Components that need to be fixed
const components = [
  '/components/FocusView.tsx',
  '/components/GardenView.tsx', 
  '/components/AnalyticsView.tsx',
  '/components/HistoryView.tsx',
  '/components/SettingsView.tsx',
  '/components/UserProfileView.tsx',
  '/components/WellnessView.tsx',
  '/components/OnboardingView.tsx',
  '/components/MoodTracker.tsx',
  '/components/ConfidenceTracker.tsx'
];

components.forEach(componentPath => {
  try {
    const filePath = path.join(__dirname, componentPath);
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Extract the function name from export function
    const exportMatch = content.match(/export function (\w+)/);
    if (exportMatch) {
      const functionName = exportMatch[1];
      
      // Replace export function with regular function
      content = content.replace(/export function (\w+)/, 'function $1');
      
      // Add default export at the end if it doesn't exist
      if (!content.includes(`export default ${functionName}`)) {
        content += `\n\nexport default ${functionName};`;
      }
      
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`Fixed ${componentPath}`);
    } else {
      console.log(`No export function found in ${componentPath}`);
    }
  } catch (error) {
    console.log(`Error processing ${componentPath}: ${error.message}`);
  }
});

console.log('Done!');