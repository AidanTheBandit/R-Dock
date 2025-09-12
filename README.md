# R-Dock
Docked+always listen mode for R1

## Voice Assistant Web App

This web app creates a voice-activated assistant for the R1 device that:

- Continuously listens for speech using the Web Speech API
- Detects wake words: "hey rabbit" or "R1"
- Sends the following speech as a prompt to the R1's LLM
- Displays AI responses on screen
- Speaks responses through the R1 device speaker

## Features

- **Wake Word Detection**: Responds to "hey rabbit" or "R1"
- **Continuous Listening**: Always listening mode when started
- **R1 Integration**: Uses PluginMessageHandler for LLM communication
- **Fallback Mode**: Works in regular browsers for testing
- **Compact UI**: Fits within 240x282px R1 screen constraints

## Usage

1. Open `index.html` in the R1 device browser or a compatible browser
2. Click "Start Listening" to begin voice recognition
3. Say "hey rabbit" or "R1" followed by your question/command
4. The app will send your prompt to the AI and display/speak the response

## Technical Details

- Uses Web Speech API for speech recognition
- Integrates with R1 SDK via PluginMessageHandler
- Optimized for R1's limited hardware resources
- Hardware-accelerated CSS for smooth performance
