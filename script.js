// Debug overlay functionality
let debugLogs = [];
let originalConsoleLog = console.log;
let originalConsoleError = console.error;
let originalConsoleWarn = console.warn;
let originalConsoleInfo = console.info;

function initDebugOverlay() {
    const debugToggle = document.getElementById('debug-toggle');
    const debugOverlay = document.getElementById('debug-overlay');
    const debugClose = document.getElementById('debug-close');
    const debugContent = document.getElementById('debug-content');

    // Override console methods to capture logs
    console.log = function(...args) {
        originalConsoleLog.apply(console, args);
        addDebugLog('log', args.join(' '));
    };

    console.error = function(...args) {
        originalConsoleError.apply(console, args);
        addDebugLog('error', args.join(' '));
    };

    console.warn = function(...args) {
        originalConsoleWarn.apply(console, args);
        addDebugLog('warn', args.join(' '));
    };

    console.info = function(...args) {
        originalConsoleInfo.apply(console, args);
        addDebugLog('info', args.join(' '));
    };

    function addDebugLog(type, message) {
        const timestamp = new Date().toLocaleTimeString();
        const logEntry = `[${timestamp}] ${message}`;
        debugLogs.push({ type, message: logEntry });

        // Keep only last 50 logs
        if (debugLogs.length > 50) {
            debugLogs.shift();
        }

        updateDebugDisplay();
    }

    function updateDebugDisplay() {
        debugContent.innerHTML = debugLogs.map(log => 
            `<div class="debug-log ${log.type}">${log.message}</div>`
        ).join('');
        debugContent.scrollTop = debugContent.scrollHeight;
    }

    // Toggle debug overlay
    debugToggle.addEventListener('click', function() {
        debugOverlay.style.display = debugOverlay.style.display === 'none' ? 'block' : 'none';
    });

    // Close debug overlay
    debugClose.addEventListener('click', function() {
        debugOverlay.style.display = 'none';
    });

    // Add initial log
    addDebugLog('info', 'Debug overlay initialized');
}

// Voice Assistant Script for R-Dock
// Based on R1-Walky microphone access patterns
// Continuous listening mode - no PTT required

let recognition = null;
let isListening = false;
let lastTranscript = '';
let permissionGranted = false;
let audioContext = null;
let mediaStream = null;
let scriptProcessor = null;
let isRecording = true; // Always recording in continuous mode
let wakeWordDetected = false;
let lastWakeWordTime = 0;

// Request microphone permission and get audio stream (based on R1-Walky approach)
async function requestMicrophonePermission() {
    try {
        console.log('Requesting microphone permission...');

        // Check if we already have permission
        if (permissionGranted && mediaStream) {
            console.log('Microphone already granted');
            return true;
        }

        // Use R1-Walky audio constraints for better Android WebView compatibility
        const constraints = {
            audio: {
                echoCancellation: true,
                noiseSuppression: true,
                autoGainControl: false,
                sampleRate: 44100, // Match R1-Walky sample rate
                channelCount: 1
            }
        };

        console.log('Using R1-Walky style constraints:', constraints);

        const stream = await navigator.mediaDevices.getUserMedia(constraints);

        mediaStream = stream;
        permissionGranted = true;

        // Log audio track information
        const audioTracks = stream.getAudioTracks();
        console.log('Audio tracks:', audioTracks.length);
        audioTracks.forEach((track, index) => {
            console.log(`Track ${index}:`, track.label, track.enabled, track.readyState);
        });

        // Enable audio tracks immediately for continuous listening (no PTT mode)
        stream.getAudioTracks().forEach(track => {
            track.enabled = true;
            console.log(`Enabled audio track for continuous listening: ${track.label} enabled=${track.enabled}, readyState=${track.readyState}`);
        });

        updateStatus('Microphone ready - continuously listening for wake words', 'listening');
        console.log('Microphone permission granted - continuous listening mode enabled');

        // Initialize audio processing immediately
        await initAudioProcessing();

        return true;

    } catch (error) {
        console.error('Permission request failed:', error);
        console.error('Error name:', error.name);
        console.error('Error message:', error.message);

        let errorMessage = 'Microphone access required.';
        if (error.name === 'NotAllowedError') {
            errorMessage = 'Microphone permission denied. Please allow access.';
        } else if (error.name === 'NotFoundError') {
            errorMessage = 'No microphone found.';
        } else if (error.name === 'NotReadableError') {
            errorMessage = 'Microphone is already in use.';
        } else if (error.name === 'OverconstrainedError') {
            errorMessage = 'Microphone constraints not supported. Trying fallback...';
            // Try fallback without mandatory constraints
            return await requestMicrophonePermissionFallback();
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

// Fallback microphone request without mandatory constraints (R1-Walky style)
async function requestMicrophonePermissionFallback() {
    try {
        console.log('Trying R1-Walky fallback microphone request...');

        const stream = await navigator.mediaDevices.getUserMedia({
            audio: {
                echoCancellation: true,
                noiseSuppression: true,
                autoGainControl: false,
                sampleRate: 44100, // Match R1-Walky sample rate
                channelCount: 1
            }
        });

        mediaStream = stream;
        permissionGranted = true;

        stream.getAudioTracks().forEach(track => {
            track.enabled = true; // Always enabled for continuous listening
        });

        updateStatus('Microphone ready (fallback) - continuously listening', 'listening');
        console.log('Microphone permission granted (fallback) - continuous mode');

        // Initialize audio processing immediately
        await initAudioProcessing();

        return true;

    } catch (fallbackError) {
        console.error('Fallback permission request also failed:', fallbackError);
        updateStatus('Microphone access failed completely', 'stopped');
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
        console.log('Speech recognition started');
    };

    recognition.onend = function() {
        isListening = false;
        console.log('Speech recognition ended');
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
        console.log('Initializing audio processing...');

        if (!mediaStream) {
            console.error('No media stream available for audio processing');
            return false;
        }

        if (!audioContext) {
            audioContext = new (window.AudioContext || window.webkitAudioContext)({
                sampleRate: 44100 // Match R1-Walky sample rate
            });
            console.log('Created audio context with R1-Walky sample rate:', audioContext.sampleRate);
        }

        if (audioContext.state === 'suspended') {
            console.log('Resuming suspended audio context...');
            await audioContext.resume();
        }

        console.log('Audio context state:', audioContext.state);

        // Create audio processing nodes
        const source = audioContext.createMediaStreamSource(mediaStream);
        console.log('Created media stream source');

        scriptProcessor = audioContext.createScriptProcessor(4096, 1, 1);
        console.log('Created script processor');

        scriptProcessor.onaudioprocess = function(event) {
            // Always process audio for continuous listening (no PTT mode)
            const inputBuffer = event.inputBuffer;
            const inputData = inputBuffer.getChannelData(0);

            // RMS-based voice activity detection (R1-Walky style)
            let rms = 0;
            for (let i = 0; i < inputData.length; i++) {
                rms += inputData[i] * inputData[i];
            }
            rms = Math.sqrt(rms / inputData.length);

            // Log RMS values occasionally for debugging (continuous mode)
            if (Math.random() < 0.01) { // Log ~1% of the time
                console.log('RMS level:', rms.toFixed(4), 'continuous listening active');
            }

            // Voice activity detection threshold (R1-Walky style)
            const voiceThreshold = 0.01;
            const currentTime = Date.now();

            if (rms > voiceThreshold) {
                // Voice activity detected
                if (!wakeWordDetected && (currentTime - lastWakeWordTime) > 2000) { // Prevent rapid retriggering
                    console.log('Voice activity detected, checking for wake words (RMS:', rms.toFixed(4), ')');

                    // Start speech recognition to detect wake words
                    if (recognition && !isListening) {
                        try {
                            recognition.start();
                            console.log('Started speech recognition for wake word detection');
                        } catch (error) {
                            console.error('Failed to start recognition on voice activity:', error);
                        }
                    }
                }
            }
        };

        source.connect(scriptProcessor);
        scriptProcessor.connect(audioContext.destination);
        console.log('Connected audio processing nodes');

        // Set recording to true by default for continuous listening
        isRecording = true;
        console.log('Audio processing initialized - continuous recording enabled');

        return true;

    } catch (error) {
        console.error('Failed to initialize audio processing:', error);
        console.error('Error details:', error.message);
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
        if (!initSpeechRecognition()) {
            console.error('Speech recognition not available');
            updateStatus('Speech recognition not supported', 'stopped');
            return;
        }
    }

    if (!isListening) {
        try {
            // Enable microphone recording (R1-Walky style)
            enableRecording(true);
            recognition.start();
            console.log('Started speech recognition with R1-Walky audio setup');
        } catch (error) {
            console.error('Failed to start recognition:', error);
            updateStatus('Failed to start - Retrying...', 'stopped');
            setTimeout(() => startListening(), 2000);
        }
    }
}

// Enable or disable microphone recording (R1-Walky style PTT mode)
function enableRecording(enable) {
    if (!mediaStream) {
        console.error('No media stream available to enable/disable recording');
        return;
    }

    const audioTracks = mediaStream.getAudioTracks();
    console.log(`Enabling recording: ${enable}, found ${audioTracks.length} audio tracks`);

    audioTracks.forEach((track, index) => {
        const wasEnabled = track.enabled;
        track.enabled = enable;
        console.log(`Track ${index}: ${track.label} | ${wasEnabled} → ${track.enabled} | readyState: ${track.readyState}`);
    });

    isRecording = enable;
    console.log(`Recording ${enable ? 'ENABLED' : 'DISABLED'} - audioContext state: ${audioContext?.state}`);

    // Update button state if it exists
    const btn = document.getElementById('toggleRecordingBtn');
    if (btn) {
        if (enable) {
            btn.textContent = 'Stop Recording';
            btn.classList.add('recording');
        } else {
            btn.textContent = 'Start Recording';
            btn.classList.remove('recording');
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

// Test microphone access function
async function testMicrophoneAccess() {
    try {
        console.log('Testing microphone access with R1-Walky constraints...');

        // Use the same constraints as R1-Walky
        const testStream = await navigator.mediaDevices.getUserMedia({
            audio: {
                echoCancellation: true,
                noiseSuppression: true,
                autoGainControl: false,
                sampleRate: 44100,
                channelCount: 1
            }
        });

        console.log('Test microphone access successful');
        console.log('Test stream tracks:', testStream.getAudioTracks().length);

        // Stop the test stream immediately
        testStream.getTracks().forEach(track => track.stop());

        return true;
    } catch (error) {
        console.error('Test microphone access failed:', error);
        console.error('Error details:', {
            name: error.name,
            message: error.message,
            stack: error.stack
        });
        return false;
    }
}

// Event listeners
document.addEventListener('DOMContentLoaded', function() {
    // Initialize debug overlay
    initDebugOverlay();

    // Attach event listeners after DOM is ready
    document.getElementById('requestPermBtn').addEventListener('click', async function() {
        updateStatus('Requesting microphone permission...', 'connecting');
        const granted = await requestMicrophonePermission();
        if (granted && !isListening) {
            startListening();
        }
    });

    document.getElementById('toggleRecordingBtn').addEventListener('click', function() {
        const btn = document.getElementById('toggleRecordingBtn');
        if (isRecording) {
            enableRecording(false);
            btn.textContent = 'Start Recording';
            btn.classList.remove('recording');
            console.log('Manually stopped recording');
        } else {
            enableRecording(true);
            btn.textContent = 'Stop Recording';
            btn.classList.add('recording');
            console.log('Manually started recording');
        }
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