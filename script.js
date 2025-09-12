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
        console.log('User agent:', navigator.userAgent);

        // Check if we already have permission
        if (permissionGranted && mediaStream) {
            console.log('Microphone already granted');
            return true;
        }

        // Android WebView specific constraints
        const isAndroidWebView = /Android.*Version\/[\d.]+/.test(navigator.userAgent) ||
                                /Android.*wv/.test(navigator.userAgent) ||
                                navigator.userAgent.includes('Android') && !navigator.userAgent.includes('Chrome');

        console.log('Android WebView detected:', isAndroidWebView);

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

        // For Android WebView, try simpler constraints first
        if (isAndroidWebView) {
            console.log('Using simplified constraints for Android WebView');
            constraints.audio = {
                echoCancellation: false,
                noiseSuppression: false,
                autoGainControl: false
            };
        }

        console.log('Using audio constraints:', constraints);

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
    console.log('Checking for speech recognition support...');
    console.log('webkitSpeechRecognition available:', typeof window.webkitSpeechRecognition);
    console.log('SpeechRecognition available:', typeof window.SpeechRecognition);
    console.log('User agent:', navigator.userAgent);

    // Check for Android WebView specific limitations
    const isAndroidWebView = /Android.*Version\/[\d.]+/.test(navigator.userAgent) ||
                            /Android.*wv/.test(navigator.userAgent) ||
                            navigator.userAgent.includes('Android') && !navigator.userAgent.includes('Chrome');

    console.log('Detected Android WebView:', isAndroidWebView);

    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        console.log('Speech recognition not supported, using audio processing only');
        updateStatus('Speech recognition not supported - audio processing only', 'stopped');
        return false;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRecognition();

    // Android WebView specific settings
    if (isAndroidWebView) {
        console.log('Configuring for Android WebView...');
        recognition.continuous = false; // WebView might not support continuous well
        recognition.interimResults = false; // Disable interim results for WebView
        recognition.maxAlternatives = 1;
    } else {
        recognition.continuous = true;
        recognition.interimResults = true;
    }

    recognition.lang = 'en-US';

    recognition.onstart = function() {
        isListening = true;
        updateStatus('Listening...', 'listening');
        console.log('Speech recognition started');
    };

    recognition.onend = function() {
        isListening = false;
        console.log('Speech recognition ended');

        // In continuous listening mode, restart immediately
        updateStatus('Restarting recognition...', 'connecting');

        // For Android WebView, use a slightly longer delay
        const restartDelay = isAndroidWebView ? 500 : 100;

        // Restart speech recognition immediately for continuous listening
        if (permissionGranted && isRecording) {
            setTimeout(() => {
                if (!isListening && permissionGranted) {
                    console.log('Restarting speech recognition for continuous listening');
                    startListening();
                }
            }, restartDelay);
        }
    };

    recognition.onerror = function(event) {
        console.error('Speech recognition error:', event.error, event.message);
        updateStatus('Recognition error: ' + event.error, 'stopped');

        // Handle Android WebView specific errors
        if (isAndroidWebView && event.error === 'not-allowed') {
            console.log('Android WebView microphone permission issue');
            updateStatus('Microphone permission required', 'stopped');
            return;
        }

        // In continuous mode, retry after error
        const retryDelay = isAndroidWebView ? 2000 : 1000;
        setTimeout(() => {
            if (!isListening && permissionGranted && isRecording) {
                console.log('Retrying speech recognition after error');
                startListening();
            }
        }, retryDelay);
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

            console.log('Transcript received:', currentTranscript);

            // Check for wake words in continuous listening mode
            const lowerTranscript = currentTranscript.toLowerCase();
            if (lowerTranscript.includes('hey rabbit') || lowerTranscript.includes('r1')) {
                const currentTime = Date.now();

                // Prevent wake word spam (shorter delay for WebView)
                const minDelay = isAndroidWebView ? 1000 : 2000;
                if ((currentTime - lastWakeWordTime) > minDelay) {
                    lastWakeWordTime = currentTime;
                    wakeWordDetected = true;

                    console.log('Wake word detected:', lowerTranscript);

                    // Extract the prompt after the wake word
                    let prompt = currentTranscript;
                    if (lowerTranscript.includes('hey rabbit')) {
                        prompt = currentTranscript.substring(currentTranscript.toLowerCase().indexOf('hey rabbit') + 10).trim();
                    } else if (lowerTranscript.includes('r1')) {
                        prompt = currentTranscript.substring(currentTranscript.toLowerCase().indexOf('r1') + 2).trim();
                    }

                    if (prompt) {
                        console.log('Sending prompt to AI:', prompt);
                        sendToAI(prompt);
                        updateStatus('Wake word detected - sending to AI', 'listening');
                    } else {
                        console.log('Wake word detected but no prompt found');
                        updateStatus('Wake word detected - waiting for command', 'listening');
                    }

                    // Reset wake word detection after processing
                    setTimeout(() => {
                        wakeWordDetected = false;
                    }, 1000);
                }
            }
        }
    };

    console.log('Speech recognition initialized for', isAndroidWebView ? 'Android WebView' : 'standard browser');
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

            // Voice activity detection for logging only (speech recognition runs continuously)
            const voiceThreshold = 0.01;
            if (rms > voiceThreshold) {
                // Voice activity detected - speech recognition should already be running
                if (Math.random() < 0.05) { // Log voice activity occasionally
                    console.log('Voice activity detected (RMS:', rms.toFixed(4), '), speech recognition active:', isListening);
                }
            }
        };

        source.connect(scriptProcessor);
        scriptProcessor.connect(audioContext.destination);
        console.log('Connected audio processing nodes');

        // Recording is always enabled in continuous listening mode
        isRecording = true;
        console.log('Audio processing initialized - continuous recording always enabled');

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
            // Microphone is always enabled in continuous listening mode
            recognition.start();
            console.log('Started speech recognition for wake word detection');
        } catch (error) {
            console.error('Failed to start recognition:', error);
            updateStatus('Failed to start - Retrying...', 'stopped');
            setTimeout(() => startListening(), 2000);
        }
    }
}

// Enable or disable microphone recording (R1-Walky style PTT mode) - REMOVED
// Continuous listening mode always keeps microphone enabled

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

    document.getElementById('testSpeechBtn').addEventListener('click', function() {
        console.log('Testing speech recognition...');
        updateStatus('Testing speech recognition...', 'connecting');

        if (!recognition) {
            console.error('Speech recognition not initialized');
            updateStatus('Speech recognition not available', 'stopped');
            return;
        }

        try {
            recognition.start();
            console.log('Started speech recognition test');
        } catch (error) {
            console.error('Failed to start speech recognition test:', error);
            updateStatus('Speech recognition test failed', 'stopped');
        }
    });

    // Toggle recording button removed - continuous listening mode
});

// Initialize and start listening on page load
document.addEventListener('DOMContentLoaded', async function() {
    updateStatus('Initializing Voice Assistant...', 'connecting');

    // Log browser capabilities for debugging
    console.log('=== Browser Capability Check ===');
    console.log('User Agent:', navigator.userAgent);
    console.log('Web Speech API available:', typeof (window.SpeechRecognition || window.webkitSpeechRecognition));
    console.log('Web Audio API available:', typeof window.AudioContext || typeof window.webkitAudioContext);
    console.log('getUserMedia available:', typeof navigator.mediaDevices?.getUserMedia);
    console.log('================================');

    // Request microphone permission first
    const permissionGranted = await requestMicrophonePermission();
    if (permissionGranted) {
        // Initialize speech recognition
        const speechInitialized = initSpeechRecognition();

        // Initialize audio processing for voice activity detection
        await initAudioProcessing();

        // Start speech recognition immediately for continuous listening
        if (speechInitialized) {
            startListening();
        } else {
            updateStatus('Speech recognition not available - audio processing only', 'stopped');
        }
    }
});