// Simple Speech Transcription - Works with existing UI

let recognition = null;
let transcript = '';

// Initialize speech recognition
function initSpeech() {
    try {
        // Try to create speech recognition
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            console.log('Speech recognition not available');
            updateStatus('Speech recognition not supported');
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
                updateTranscript();
            } else if (interimTranscript) {
                updateTranscript(interimTranscript);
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
        updateStatus('Failed to initialize speech recognition');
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
        updateStatus('Failed to start: ' + error.message);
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
    updateTranscript();
    updateStatus('Transcript cleared');
}

// Update transcript display (works with existing #transcript element)
function updateTranscript(interim = '') {
    const transcriptElement = document.getElementById('transcript');
    if (transcriptElement) {
        transcriptElement.innerHTML = `
            <div style="color: black; margin-bottom: 5px;">${transcript}</div>
            <div style="color: gray; font-style: italic;">${interim}</div>
        `;
    }
}

// Update status (works with existing #status element)
function updateStatus(message) {
    const statusElement = document.getElementById('status');
    if (statusElement) {
        statusElement.textContent = message;
        // Update class based on message
        if (message.includes('Listening')) {
            statusElement.className = 'status listening';
        } else if (message.includes('Error') || message.includes('Failed')) {
            statusElement.className = 'status error';
        } else if (message.includes('Ready')) {
            statusElement.className = 'status ready';
        } else {
            statusElement.className = 'status connecting';
        }
    }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    console.log('Initializing speech transcription...');

    // Set up button event listeners
    const requestPermBtn = document.getElementById('requestPermBtn');
    const testSpeechBtn = document.getElementById('testSpeechBtn');
    const clearBtn = document.getElementById('clearBtn');

    if (requestPermBtn) {
        requestPermBtn.addEventListener('click', async function() {
            updateStatus('Requesting microphone permission...');
            try {
                await navigator.mediaDevices.getUserMedia({ audio: true });
                updateStatus('Microphone permission granted');
                // Try to initialize speech recognition
                if (initSpeech()) {
                    updateStatus('Ready - click Test Speech to begin');
                }
            } catch (error) {
                updateStatus('Microphone permission denied');
                console.log('Microphone permission error:', error);
            }
        });
    }

    if (testSpeechBtn) {
        testSpeechBtn.addEventListener('click', function() {
            if (!recognition) {
                if (!initSpeech()) {
                    updateStatus('Speech recognition not available');
                    return;
                }
            }
            startSpeech();
        });
    }

    if (clearBtn) {
        clearBtn.addEventListener('click', clearTranscript);
    }

    // Initial status
    updateStatus('Click "Request Microphone" to begin');
});
