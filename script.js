// Voice Assistant Script for R-Dock
// Based on R1-Walky microphone access patterns

let recognition = null;
let isListening = false;
let lastTranscript = '';
let permissionGranted = false;
let audioContext = null;
let mediaStream = null;
let scriptProcessor = null;
let isRecording = false;

// Request microphone permission and get audio stream (based on R1-Walky approach)
async function requestMicrophonePermission() {
    try {
        console.log('Requesting microphone permission...');

        // Get user media with specific constraints optimized for Android WebView
        const stream = await navigator.mediaDevices.getUserMedia({
            audio: {
                echoCancellation: true,
                noiseSuppression: true,
                autoGainControl: false,
                sampleRate: 16000, // Lower sample rate for better performance
                channelCount: 1
            }
        });

        mediaStream = stream;
        permissionGranted = true;

        // Disable audio tracks initially (PTT mode)
        stream.getAudioTracks().forEach(track => {
            track.enabled = false;
        });

        updateStatus('Microphone ready - listening for wake words', 'listening');
        console.log('Microphone permission granted');

        return true;

    } catch (error) {
        console.error('Permission request failed:', error);

        let errorMessage = 'Microphone access required.';
        if (error.name === 'NotAllowedError') {
            errorMessage = 'Microphone permission denied. Please allow access.';
        } else if (error.name === 'NotFoundError') {
            errorMessage = 'No microphone found.';
        } else if (error.name === 'NotReadableError') {
            errorMessage = 'Microphone is already in use.';
        }

        updateStatus(errorMessage, 'stopped');

        // Try to request permission again after a delay
        setTimeout(() => {
            if (!permissionGranted) {
                requestMicrophonePermission();
            }
        }, 3000);

        return false;
    }
}

// Initialize speech recognition (fallback for browsers that support it)
function initSpeechRecognition() {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        console.log('Speech recognition not supported, using audio processing only');
        return false;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRecognition();

    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = function() {
        isListening = true;
        updateStatus('Always Listening...', 'listening');
    };

    recognition.onend = function() {
        isListening = false;
        updateStatus('Reconnecting...', 'connecting');
        // Auto-restart after a short delay
        setTimeout(() => {
            if (!isListening && permissionGranted) {
                startListening();
            }
        }, 1000);
    };

    recognition.onerror = function(event) {
        console.error('Speech recognition error:', event.error);
        updateStatus('Error: ' + event.error + ' - Retrying...', 'stopped');
        // Auto-restart after error
        setTimeout(() => {
            if (!isListening && permissionGranted) {
                startListening();
            }
        }, 2000);
    };

    recognition.onresult = function(event) {
        let finalTranscript = '';
        let interimTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
                finalTranscript += transcript;
            } else {
                interimTranscript += transcript;
            }
        }

        // Update transcript display
        const currentTranscript = finalTranscript || interimTranscript;
        if (currentTranscript) {
            document.getElementById('transcript').textContent = currentTranscript;
            lastTranscript = currentTranscript;

            // Check for wake words
            const lowerTranscript = currentTranscript.toLowerCase();
            if (lowerTranscript.includes('hey rabbit') || lowerTranscript.includes('r1')) {
                // Extract the prompt after the wake word
                let prompt = currentTranscript;
                if (lowerTranscript.includes('hey rabbit')) {
                    prompt = currentTranscript.substring(currentTranscript.toLowerCase().indexOf('hey rabbit') + 10).trim();
                } else if (lowerTranscript.includes('r1')) {
                    prompt = currentTranscript.substring(currentTranscript.toLowerCase().indexOf('r1') + 2).trim();
                }

                if (prompt) {
                    sendToAI(prompt);
                }
            }
        }
    };

    return true;
}

// Initialize audio processing for wake word detection (based on R1-Walky)
async function initAudioProcessing() {
    try {
        if (!audioContext) {
            audioContext = new (window.AudioContext || window.webkitAudioContext)({
                sampleRate: 16000
            });
        }

        if (audioContext.state === 'suspended') {
            await audioContext.resume();
        }

        // Create audio processing nodes
        const source = audioContext.createMediaStreamSource(mediaStream);
        scriptProcessor = audioContext.createScriptProcessor(4096, 1, 1);

        scriptProcessor.onaudioprocess = function(event) {
            if (!isRecording) return;

            const inputBuffer = event.inputBuffer;
            const inputData = inputBuffer.getChannelData(0);

            // Simple voice activity detection
            let rms = 0;
            for (let i = 0; i < inputData.length; i++) {
                rms += inputData[i] * inputData[i];
            }
            rms = Math.sqrt(rms / inputData.length);

            // If we detect voice activity, enable speech recognition
            if (rms > 0.01 && recognition && !isListening) {
                console.log('Voice activity detected, starting speech recognition');
                recognition.start();
            }
        };

        source.connect(scriptProcessor);
        scriptProcessor.connect(audioContext.destination);

        console.log('Audio processing initialized');
        return true;

    } catch (error) {
        console.error('Failed to initialize audio processing:', error);
        return false;
    }
}

function startListening() {
    if (!permissionGranted) {
        updateStatus('Requesting microphone permission...', 'connecting');
        requestMicrophonePermission().then(granted => {
            if (granted) {
                startRecognition();
            }
        });
        return;
    }

    startRecognition();
}

function startRecognition() {
    if (!recognition) {
        if (!initSpeechRecognition()) return;
    }

    if (!isListening) {
        try {
            recognition.start();
        } catch (error) {
            console.error('Failed to start recognition:', error);
            updateStatus('Failed to start - Retrying...', 'stopped');
            setTimeout(() => startListening(), 2000);
        }
    }
}

function sendToAI(prompt) {
    if (typeof PluginMessageHandler !== 'undefined') {
        // Send to R1 LLM
        PluginMessageHandler.postMessage(JSON.stringify({
            message: prompt,
            useLLM: true,
            wantsR1Response: true,
            wantsJournalEntry: true
        }));

        // Show that we're sending to AI
        document.getElementById('response').textContent = 'Sending to AI: ' + prompt;
    } else {
        // Fallback for testing in regular browser
        document.getElementById('response').textContent = 'AI Response: This is a simulated response to: ' + prompt;
    }
}

function updateStatus(message, className) {
    const statusEl = document.getElementById('status');
    statusEl.textContent = message;
    statusEl.className = 'status ' + className;
}

// Handle AI responses
if (typeof window !== 'undefined') {
    window.onPluginMessage = function(data) {
        console.log('Received plugin message:', data);

        if (data.data) {
            try {
                const parsedData = JSON.parse(data.data);
                document.getElementById('response').textContent = 'AI: ' + JSON.stringify(parsedData);
            } catch (e) {
                document.getElementById('response').textContent = 'AI: ' + data.data;
            }
        } else {
            document.getElementById('response').textContent = 'AI: ' + data.message;
        }
    };
}

// Event listeners
document.addEventListener('DOMContentLoaded', function() {
    // Attach event listeners after DOM is ready
    document.getElementById('requestPermBtn').addEventListener('click', async function() {
        updateStatus('Requesting microphone permission...', 'connecting');
        const granted = await requestMicrophonePermission();
        if (granted && !isListening) {
            startListening();
        }
    });

    document.getElementById('clearBtn').addEventListener('click', function() {
        document.getElementById('transcript').textContent = 'Speech will appear here...';
        document.getElementById('response').textContent = 'AI responses will appear here...';
        lastTranscript = '';
    });
});

// Initialize and start listening on page load
document.addEventListener('DOMContentLoaded', async function() {
    updateStatus('Initializing Voice Assistant...', 'connecting');

    // Request microphone permission first
    const permissionGranted = await requestMicrophonePermission();
    if (permissionGranted) {
        // Initialize speech recognition
        initSpeechRecognition();

        // Initialize audio processing for voice activity detection
        await initAudioProcessing();

        // Start listening
        startListening();
    }
});