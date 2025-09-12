// Simple Speech Transcription - Just Works

let recognition = null;
let transcript = '';

// Initialize speech recognition
function initSpeech() {
    try {
        // Try to create speech recognition
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            console.log('Speech recognition not available');
            return false;
        }

        recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = function(event) {
            let finalTranscript = '';
            let interimTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const result = event.results[i];
                if (result.isFinal) {
                    finalTranscript += result[0].transcript;
                } else {
                    interimTranscript += result[0].transcript;
                }
            }

            if (finalTranscript) {
                transcript += finalTranscript;
                updateDisplay();
            } else if (interimTranscript) {
                updateDisplay(interimTranscript);
            }
        };

        recognition.onstart = function() {
            console.log('Speech recognition started');
            updateStatus('Listening...');
        };

        recognition.onend = function() {
            console.log('Speech recognition ended');
            updateStatus('Ready');
            // Auto restart
            setTimeout(() => {
                if (recognition) startSpeech();
            }, 1000);
        };

        recognition.onerror = function(event) {
            console.log('Speech error:', event.error);
            updateStatus('Error: ' + event.error);
        };

        return true;
    } catch (error) {
        console.log('Failed to initialize speech:', error);
        return false;
    }
}

// Start speech recognition
function startSpeech() {
    try {
        if (recognition) {
            recognition.start();
        }
    } catch (error) {
        console.log('Failed to start speech:', error);
    }
}

// Stop speech recognition
function stopSpeech() {
    try {
        if (recognition) {
            recognition.stop();
        }
    } catch (error) {
        console.log('Failed to stop speech:', error);
    }
}

// Clear transcript
function clearTranscript() {
    transcript = '';
    updateDisplay();
    updateStatus('Cleared');
}

// Update display
function updateDisplay(interim = '') {
    const display = document.getElementById('transcript-display');
    if (display) {
        display.innerHTML = `
            <div style="color: black; margin-bottom: 10px;">${transcript}</div>
            <div style="color: gray; font-style: italic;">${interim}</div>
        `;
    }
}

// Update status
function updateStatus(message) {
    const status = document.getElementById('status-display');
    if (status) {
        status.textContent = message;
    }
}

// Create simple UI
function createUI() {
    const container = document.createElement('div');
    container.innerHTML = `
        <h2>Speech Transcription</h2>
        <div id="status-display" style="padding: 10px; background: #f0f0f0; margin: 10px 0; border-radius: 4px;">Initializing...</div>
        <div id="transcript-display" style="min-height: 100px; padding: 10px; border: 1px solid #ccc; border-radius: 4px; margin: 10px 0; background: white;"></div>
        <div style="display: flex; gap: 10px; margin: 10px 0;">
            <button onclick="startSpeech()" style="padding: 8px 16px;">Start</button>
            <button onclick="stopSpeech()" style="padding: 8px 16px;">Stop</button>
            <button onclick="clearTranscript()" style="padding: 8px 16px;">Clear</button>
        </div>
    `;

    document.body.appendChild(container);
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    createUI();

    // Try to initialize speech recognition
    if (initSpeech()) {
        updateStatus('Ready - click Start to begin');
    } else {
        updateStatus('Speech recognition not supported');
    }
});
