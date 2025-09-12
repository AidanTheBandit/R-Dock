// Ultra-simple speech transcription for embedded webviews

let recognition = null;
let isListening = false;

// Initialize speech recognition
function initSpeech() {
    console.log('Initializing speech recognition...');

    try {
        // Check for speech recognition support
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            console.log('Speech recognition not supported');
            updateStatus('Speech recognition not supported');
            return false;
        }

        recognition = new SpeechRecognition();

        // Simple settings for embedded webviews
        recognition.continuous = false; // Single session mode
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        // Handle results
        recognition.onresult = function(event) {
            console.log('Speech result received');
            let transcript = '';

            for (let i = 0; i < event.results.length; i++) {
                transcript += event.results[i][0].transcript;
            }

            updateTranscript(transcript);
        };

        // Handle start
        recognition.onstart = function() {
            console.log('Speech recognition started');
            isListening = true;
            updateStatus('Listening...');
        };

        // Handle end
        recognition.onend = function() {
            console.log('Speech recognition ended');
            isListening = false;
            updateStatus('Ready');
        };

        // Handle errors
        recognition.onerror = function(event) {
            console.log('Speech error:', event.error);
            isListening = false;
            updateStatus('Error: ' + event.error);
        };

        console.log('Speech recognition initialized');
        return true;

    } catch (error) {
        console.log('Failed to initialize:', error);
        updateStatus('Failed to initialize');
        return false;
    }
}

// Start listening
function startListening() {
    if (!recognition) {
        if (!initSpeech()) return;
    }

    if (isListening) {
        console.log('Already listening');
        return;
    }

    try {
        console.log('Starting speech recognition...');
        recognition.start();
    } catch (error) {
        console.log('Failed to start:', error);
        updateStatus('Failed to start: ' + error.message);
    }
}

// Stop listening
function stopListening() {
    if (recognition && isListening) {
        try {
            recognition.stop();
        } catch (error) {
            console.log('Failed to stop:', error);
        }
    }
}

// Clear transcript
function clearTranscript() {
    updateTranscript('');
    updateStatus('Cleared');
}

// Update transcript display
function updateTranscript(text) {
    const transcriptElement = document.getElementById('transcript');
    if (transcriptElement) {
        transcriptElement.textContent = text || 'Speech will appear here...';
    }
}

// Update status
function updateStatus(message) {
    const statusElement = document.getElementById('status');
    if (statusElement) {
        statusElement.textContent = message;
        statusElement.className = 'status connecting'; // Simple status
    }
}

// Request microphone permission
async function requestMicrophone() {
    try {
        console.log('Requesting microphone permission...');
        updateStatus('Requesting permission...');

        const stream = await navigator.mediaDevices.getUserMedia({
            audio: {
                echoCancellation: false,
                noiseSuppression: false
            }
        });

        console.log('Permission granted');
        stream.getTracks().forEach(track => track.stop()); // Clean up

        updateStatus('Permission granted - click Test Speech');
        return true;

    } catch (error) {
        console.log('Permission denied:', error);
        updateStatus('Microphone permission denied');
        return false;
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    console.log('Page loaded');

    // Set up button listeners
    const requestBtn = document.getElementById('requestPermBtn');
    const testBtn = document.getElementById('testSpeechBtn');
    const clearBtn = document.getElementById('clearBtn');

    if (requestBtn) {
        requestBtn.addEventListener('click', requestMicrophone);
    }

    if (testBtn) {
        testBtn.addEventListener('click', startListening);
    }

    if (clearBtn) {
        clearBtn.addEventListener('click', clearTranscript);
    }

    updateStatus('Click Request Microphone');
});
