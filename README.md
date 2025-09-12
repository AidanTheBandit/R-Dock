# R-Dock
Docked+always listen mode for R1

## Voice Assistant Web App

This web app creates a voice-activated assistant for the R1 device that:

- **Always Listening**: Automatically starts listening when the page loads (docked mode)
- **Continuous Operation**: Automatically restarts if recognition stops or encounters errors
- **Wake Word Detection**: Responds to "hey rabbit" or "R1"
- **AI Integration**: Sends detected prompts to the R1's LLM
- **Persistent Mode**: Designed for continuous operation without manual intervention
- **R1-Walky Inspired**: Uses proven microphone access patterns from the R1-Walky project

## Features

- **Wake Word Detection**: Responds to "hey rabbit" or "R1"
- **Continuous Listening**: Always listening mode when started
- **R1 Integration**: Uses PluginMessageHandler for LLM communication
- **Fallback Mode**: Works in regular browsers for testing
- **Compact UI**: Fits within 240x282px R1 screen constraints

## Android WebView Compatibility

This app is specifically designed for Android WebView on AOSP and includes:

- **Automatic Permission Handling**: Requests microphone access on startup
- **Android WebView Detection**: Optimizes for Android WebView environment
- **Manual Permission Request**: "Request Microphone" button for manual permission granting
- **Robust Error Recovery**: Handles permission denials and WebView-specific issues
- **Optimized Audio Settings**: Lower sample rate and mono channel for better performance

## File Structure

```
R-Dock/
├── index.html      # Main HTML structure
├── styles.css      # CSS styles
├── script.js       # JavaScript functionality
├── README.md       # This documentation
└── docs.md         # R1 SDK documentation
```

## Usage

1. Open `index.html` in Android WebView or a compatible browser
2. The app automatically requests microphone permission
3. If permission is denied, click "Request Microphone" to try again
4. Once permission is granted, the app starts listening automatically
5. Say "hey rabbit" or "R1" followed by your question/command
6. The app will send your prompt to the AI and display/speak the response
7. Use "Clear" to reset the display if needed

## Technical Details

- Uses Web Speech API for speech recognition with Web Audio API fallback
- Integrates with R1 SDK via PluginMessageHandler
- Optimized for R1's limited hardware resources
- Hardware-accelerated CSS for smooth performance
- Auto-restart functionality for continuous operation
- **Android WebView Optimizations**:
  - Direct `getUserMedia()` calls (inspired by R1-Walky)
  - Voice activity detection using Web Audio API
  - Optimized audio constraints (16kHz mono)
  - Robust error handling for permission issues
  - Automatic permission status monitoring
  - PTT-style audio track management
