# Tides Information Web Application

A modern, responsive web application that provides users with real-time tide information for their nearest coastal location. The app automatically detects your location and displays the next high and low tide times with additional smart features.

## Features

### Core Functionality
- **Automatic Location Detection**: Uses browser geolocation to find your current position
- **Nearest Coast Identification**: Determines the closest coastal point to your location
- **Real-time Tide Data**: Shows next high and low tide times with heights
- **Current Time Display**: Live clock with timezone information
- **Time Until Next Tide**: Countdown to the next tide event

### Smart Features (Novel)
- **Fishing Recommendations**: Suggests optimal fishing times based on tide patterns
- **Beach Activity Insights**: Provides beach condition information based on tide levels
- **Sunrise/Sunset Times**: Displays daily sun times for better planning
- **24-Hour Tide Timeline**: Interactive chart showing tide patterns

### Additional Features
- **Local Storage**: Remembers your location for faster loading on return visits
- **Interactive Map**: Mini map showing your location and nearest coast
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile devices
- **Error Handling**: Graceful handling of location and network errors
- **Offline Support**: Basic functionality works without internet connection

## Technologies Used

- **HTML5**: Semantic markup with modern features
- **CSS3**: Advanced styling with gradients, animations, and responsive design
- **JavaScript (ES6+)**: Modern JavaScript with async/await and modules
- **Leaflet.js**: Interactive maps for location visualization
- **Moment.js**: Advanced date and time manipulation
- **Chart.js**: Beautiful tide timeline visualization
- **Font Awesome**: Professional icons throughout the interface

## Setup Instructions

### Option 1: Direct File Opening
1. Download all files to a folder on your computer
2. Open `index.html` in a modern web browser
3. Allow location access when prompted
4. The app will automatically load your tide information

### Option 2: Local Web Server (Recommended)
1. Download all files to a folder
2. Start a local web server in the folder:
   ```bash
   # Using Python 3
   python -m http.server 8000
   
   # Using Node.js (if you have http-server installed)
   npx http-server
   
   # Using PHP
   php -S localhost:8000
   ```
3. Open `http://localhost:8000` in your browser

### Option 3: Live Server (VS Code)
1. Install the "Live Server" extension in VS Code
2. Right-click on `index.html` and select "Open with Live Server"

## API Configuration

The app currently uses mock data for demonstration purposes. To use real tide data:

1. Sign up for a free API key at [WorldTides API](https://www.worldtides.info/api)
2. Replace `YOUR_API_KEY_HERE` in `script.js` with your actual API key
3. Uncomment the real API functions and comment out the mock data functions

## File Structure

```
tides-app/
├── index.html          # Main HTML file
├── styles.css          # CSS styling and responsive design
├── script.js           # JavaScript functionality
└── README.md           # This file
```

## Browser Compatibility

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Privacy & Security

- Location data is only stored locally in your browser
- No personal information is sent to external servers
- All data processing happens client-side
- You can clear stored location data anytime using the "Clear Saved Location" button

## Troubleshooting

### Location Not Working
- Ensure location services are enabled in your browser
- Check that you've granted location permission
- Try refreshing the page and allowing location access again

### No Tide Data
- Check your internet connection
- Verify the API key is correctly configured (if using real data)
- Try the refresh button to reload data

### Map Not Loading
- Ensure you have an internet connection (maps require external tiles)
- Check browser console for any JavaScript errors

## Future Enhancements

- Weather integration for comprehensive coastal conditions
- Tide prediction for multiple days ahead
- Favorite locations management
- Push notifications for tide changes
- Integration with fishing and surfing apps
- Historical tide data and trends

## License

This project is open source and available under the MIT License.

## Support

For issues or questions, please check the browser console for error messages and ensure all files are properly downloaded and accessible.
