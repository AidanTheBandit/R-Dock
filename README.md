# R-Dock
Docked+always listen mode for R1

## Voice Assistant Web App

This web app creates a voice-activated assistant for the R1 device that:

- **Always Listening**: Automatically starts listening when the page loads (docked mode)
- **Continuous Operation**: Automatically restarts if recognition stops or encounters errors
- **Wake Word Detection**: Responds to "hey rabbit" or "R1"
- **AI Integration**: Sends detected prompts to the R1's LLM
- **Persistent Mode**: Designed for continuous operation without manual intervention

## Features

- **Wake Word Detection**: Responds to "hey rabbit" or "R1"
- **Continuous Listening**: Always listening mode when started
- **R1 Integration**: Uses PluginMessageHandler for LLM communication
- **Fallback Mode**: Works in regular browsers for testing
- **Compact UI**: Fits within 240x282px R1 screen constraints

## Usage

1. Open `index.html` in the R1 device browser or a compatible browser
2. The app automatically starts listening (no manual start required)
3. Say "hey rabbit" or "R1" followed by your question/command
4. The app will send your prompt to the AI and display/speak the response
5. Use "Clear" to reset the display if needed

## Technical Details

- Uses Web Speech API for speech recognition
- Integrates with R1 SDK via PluginMessageHandler
- Optimized for R1's limited hardware resources
- Hardware-accelerated CSS for smooth performance
- Auto-restart functionality for continuous operation
