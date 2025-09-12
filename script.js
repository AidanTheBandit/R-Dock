// Real-time Speech Transcription for Old AOSP Browsers// Real-time Speech Transcription for Old AOSP Browsers// Debug overlay functionality

// Optimized for limited Android Open Source Project browsers

// Optimized for limited Android Open Source Project browserslet debugLogs = [];

let recognition = null;

let isListening = false;let originalConsoleLog = console.log;

let transcriptBuffer = '';

let isInitialized = false;let recognition = null;let originalConsoleError = console.error;



// Initialize speech recognitionlet isListening = false;let originalConsoleWarn = console.warn;

function initSpeechTranscription() {

    if (isInitialized) return true;let transcriptBuffer = '';let originalConsoleInfo = console.info;



    console.log('Initializing speech transcription for AOSP browser...');let isInitialized = false;



    // Check for Web Speech API supportfunction initDebugOverlay() {

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

// Initialize speech recognition    const debugToggle = document.getElementById('debug-toggle');

    if (!SpeechRecognition) {

        console.error('Web Speech API not supported');function initSpeechTranscription() {    const debugOverlay = document.getElementById('debug-overlay');

        showTranscriptionStatus('Speech recognition not supported on this browser', 'error');

        return false;    if (isInitialized) return true;    const debugClose = document.getElementById('debug-close');

    }

    const debugContent = document.getElementById('debug-content');

    try {

        recognition = new SpeechRecognition();    console.log('Initializing speech transcription for AOSP browser...');



        // Configure for old AOSP browsers    // Override console methods to capture logs

        recognition.continuous = false; // Single sessions work better on old browsers

        recognition.interimResults = true; // Enable interim results for real-time feel    // Check for Web Speech API support    console.log = function(...args) {

        recognition.lang = 'en-US';

        recognition.maxAlternatives = 1;    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;        originalConsoleLog.apply(console, args);



        // Event handlers        addDebugLog('log', args.join(' '));

        recognition.onstart = function() {

            isListening = true;    if (!SpeechRecognition) {    };

            showTranscriptionStatus('Listening...', 'listening');

            console.log('Speech recognition started');        console.error('Web Speech API not supported');

        };

        showTranscriptionStatus('Speech recognition not supported on this browser', 'error');    console.error = function(...args) {

        recognition.onend = function() {

            isListening = false;        return false;        originalConsoleError.apply(console, args);

            showTranscriptionStatus('Ready', 'ready');

            console.log('Speech recognition ended');    }        addDebugLog('error', args.join(' '));



            // Auto-restart for continuous listening on old browsers    };

            setTimeout(() => {

                if (!isListening) {    try {

                    startTranscription();

                }        recognition = new SpeechRecognition();    console.warn = function(...args) {

            }, 500);

        };        originalConsoleWarn.apply(console, args);



        recognition.onresult = function(event) {        // Configure for old AOSP browsers        addDebugLog('warn', args.join(' '));

            let finalTranscript = '';

            let interimTranscript = '';        recognition.continuous = false; // Single sessions work better on old browsers    };



            // Process all results        recognition.interimResults = true; // Enable interim results for real-time feel

            for (let i = event.resultIndex; i < event.results.length; i++) {

                const transcript = event.results[i][0].transcript;        recognition.lang = 'en-US';    console.info = function(...args) {

                if (event.results[i].isFinal) {

                    finalTranscript += transcript;        recognition.maxAlternatives = 1;        originalConsoleInfo.apply(console, args);

                } else {

                    interimTranscript += transcript;        addDebugLog('info', args.join(' '));

                }

            }        // Event handlers    };



            // Update transcript display        recognition.onstart = function() {

            if (finalTranscript) {

                transcriptBuffer += finalTranscript;            isListening = true;    function addDebugLog(type, message) {

                updateTranscriptDisplay(transcriptBuffer, '');

            } else if (interimTranscript) {            showTranscriptionStatus('Listening...', 'listening');        const timestamp = new Date().toLocaleTimeString();

                updateTranscriptDisplay(transcriptBuffer, interimTranscript);

            }            console.log('Speech recognition started');        const logEntry = `[${timestamp}] ${message}`;

        };

        };        debugLogs.push({ type, message: logEntry });

        recognition.onerror = function(event) {

            console.error('Speech recognition error:', event.error);

            isListening = false;

        recognition.onend = function() {        // Keep only last 50 logs

            let errorMessage = 'Error: ' + event.error;

            let shouldRetry = true;            isListening = false;        if (debugLogs.length > 50) {



            switch(event.error) {            showTranscriptionStatus('Ready', 'ready');            debugLogs.shift();

                case 'not-allowed':

                    errorMessage = 'Microphone permission denied';            console.log('Speech recognition ended');        }

                    shouldRetry = false;

                    break;

                case 'no-speech':

                    errorMessage = 'No speech detected';            // Auto-restart for continuous listening on old browsers        updateDebugDisplay();

                    break;

                case 'audio-capture':            setTimeout(() => {    }

                    errorMessage = 'Audio capture failed';

                    break;                if (!isListening) {

                case 'network':

                    errorMessage = 'Network error';                    startTranscription();    function updateDebugDisplay() {

                    break;

                default:                }        debugContent.innerHTML = debugLogs.map(log => 

                    errorMessage = 'Recognition error: ' + event.error;

            }            }, 500);            `<div class="debug-log ${log.type}">${log.message}</div>`



            showTranscriptionStatus(errorMessage, shouldRetry ? 'error' : 'stopped');        };        ).join('');



            if (shouldRetry) {        debugContent.scrollTop = debugContent.scrollHeight;

                setTimeout(() => {

                    startTranscription();        recognition.onresult = function(event) {    }

                }, 2000);

            }            let finalTranscript = '';

        };

            let interimTranscript = '';    // Toggle debug overlay

        isInitialized = true;

        console.log('Speech transcription initialized successfully');    debugToggle.addEventListener('click', function() {

        return true;

            // Process all results        debugOverlay.style.display = debugOverlay.style.display === 'none' ? 'block' : 'none';

    } catch (error) {

        console.error('Failed to initialize speech recognition:', error);            for (let i = event.resultIndex; i < event.results.length; i++) {    });

        showTranscriptionStatus('Failed to initialize speech recognition', 'error');

        return false;                const transcript = event.results[i][0].transcript;

    }

}                if (event.results[i].isFinal) {    // Close debug overlay



// Start transcription                    finalTranscript += transcript;    debugClose.addEventListener('click', function() {

function startTranscription() {

    if (!recognition) {                } else {        debugOverlay.style.display = 'none';

        if (!initSpeechTranscription()) return;

    }                    interimTranscript += transcript;    });



    if (isListening) {                }

        console.log('Already listening');

        return;            }    // Add initial log

    }

    addDebugLog('info', 'Debug overlay initialized');

    try {

        recognition.start();            // Update transcript display}

        console.log('Started speech transcription');

    } catch (error) {            if (finalTranscript) {

        console.error('Failed to start transcription:', error);

        showTranscriptionStatus('Failed to start: ' + error.message, 'error');                transcriptBuffer += finalTranscript;// Voice Assistant Script for R-Dock



        // Try to reinitialize on error                updateTranscriptDisplay(transcriptBuffer, '');// Based on R1-Walky microphone access patterns

        setTimeout(() => {

            isInitialized = false;            } else if (interimTranscript) {// Continuous listening mode - no PTT required

            initSpeechTranscription();

        }, 1000);                updateTranscriptDisplay(transcriptBuffer, interimTranscript);

    }

}            }let recognition = null;



// Stop transcription        };let isListening = false;

function stopTranscription() {

    if (recognition && isListening) {let lastTranscript = '';

        try {

            recognition.stop();        recognition.onerror = function(event) {let permissionGranted = false;

            console.log('Stopped speech transcription');

        } catch (error) {            console.error('Speech recognition error:', event.error);let audioContext = null;

            console.error('Error stopping transcription:', error);

        }            isListening = false;let mediaStream = null;

    }

}let scriptProcessor = null;



// Clear transcript            let errorMessage = 'Error: ' + event.error;let isRecording = true; // Always recording in continuous mode

function clearTranscript() {

    transcriptBuffer = '';            let shouldRetry = true;let wakeWordDetected = false;

    updateTranscriptDisplay('', '');

    showTranscriptionStatus('Transcript cleared', 'ready');let lastWakeWordTime = 0;

}

            switch(event.error) {

// Update transcript display

function updateTranscriptDisplay(finalText, interimText) {                case 'not-allowed':// Request microphone permission and get audio stream (based on R1-Walky approach)

    const transcriptElement = document.getElementById('transcript');

    if (transcriptElement) {                    errorMessage = 'Microphone permission denied';async function requestMicrophonePermission() {

        transcriptElement.innerHTML = `

            <div class="final-transcript">${finalText}</div>                    shouldRetry = false;    try {

            <div class="interim-transcript">${interimText}</div>

        `;                    break;        console.log('Requesting microphone permission...');

    }

}                case 'no-speech':        console.log('User agent:', navigator.userAgent);



// Show status                    errorMessage = 'No speech detected';

function showTranscriptionStatus(message, type) {

    const statusElement = document.getElementById('transcription-status');                    break;        // Check if we already have permission

    if (statusElement) {

        statusElement.textContent = message;                case 'audio-capture':        if (permissionGranted && mediaStream) {

        statusElement.className = 'status-' + type;

    }                    errorMessage = 'Audio capture failed';            console.log('Microphone already granted');

    console.log('Status:', message);

}                    break;            return true;



// Request microphone permission                case 'network':        }

async function requestMicrophonePermission() {

    try {                    errorMessage = 'Network error';

        showTranscriptionStatus('Requesting microphone permission...', 'connecting');

                    break;        // Enhanced Android WebView detection for R1 device

        // Simple constraints for old AOSP browsers

        const constraints = {                default:        const isAndroidWebView = /Android.*Version\/[\d.]+/.test(navigator.userAgent) ||

            audio: {

                echoCancellation: false,                    errorMessage = 'Recognition error: ' + event.error;                                /Android.*wv/.test(navigator.userAgent) ||

                noiseSuppression: false,

                autoGainControl: false,            }                                (navigator.userAgent.includes('Android') && !navigator.userAgent.includes('Chrome'));

                sampleRate: 16000,

                channelCount: 1

            }

        };            showTranscriptionStatus(errorMessage, shouldRetry ? 'error' : 'stopped');        console.log('Android WebView detected:', isAndroidWebView);



        const stream = await navigator.mediaDevices.getUserMedia(constraints);

        console.log('Microphone permission granted');

            if (shouldRetry) {        // R1-optimized audio constraints

        // Clean up the stream since we don't need it for speech recognition

        stream.getTracks().forEach(track => track.stop());                setTimeout(() => {        const constraints = {



        return true;                    startTranscription();            audio: {

    } catch (error) {

        console.error('Microphone permission failed:', error);                }, 2000);                echoCancellation: true,

        showTranscriptionStatus('Microphone access failed: ' + error.message, 'error');

        return false;            }                noiseSuppression: true,

    }

}        };                autoGainControl: false,



// Create basic UI for transcription                // Lower sample rate for R1 compatibility

function createTranscriptionUI() {

    // Check if elements already exist        isInitialized = true;                sampleRate: isAndroidWebView ? 16000 : 44100,

    if (document.getElementById('transcription-container')) return;

        console.log('Speech transcription initialized successfully');                channelCount: 1

    const container = document.createElement('div');

    container.id = 'transcription-container';        return true;            }

    container.innerHTML = `

        <div id="transcription-status" class="status-ready">Initializing...</div>        };

        <div id="transcript" class="transcript-display"></div>

        <div class="controls">    } catch (error) {

            <button id="start-btn">Start</button>

            <button id="stop-btn">Stop</button>        console.error('Failed to initialize speech recognition:', error);        // For R1/Android WebView, use minimal constraints first

            <button id="clear-btn">Clear</button>

        </div>        showTranscriptionStatus('Failed to initialize speech recognition', 'error');        if (isAndroidWebView) {

    `;

        return false;            console.log('Using R1-optimized audio constraints');

    // Add some basic styles

    const style = document.createElement('style');    }            constraints.audio = {

    style.textContent = `

        #transcription-container {}                echoCancellation: false,  // Disable for better R1 compatibility

            font-family: Arial, sans-serif;

            max-width: 600px;                noiseSuppression: false,  // Disable for better R1 compatibility  

            margin: 20px auto;

            padding: 20px;// Start transcription                autoGainControl: false,

            border: 1px solid #ccc;

            border-radius: 8px;function startTranscription() {                sampleRate: 16000,        // Lower sample rate

        }

        #transcription-status {    if (!recognition) {                channelCount: 1,

            padding: 10px;

            margin-bottom: 10px;        if (!initSpeechTranscription()) return;                // Add latency hint for real-time processing

            border-radius: 4px;

            text-align: center;    }                latency: 0.1

        }

        .status-ready { background-color: #e8f5e8; color: #2e7d32; }            };

        .status-listening { background-color: #e3f2fd; color: #1565c0; }

        .status-error { background-color: #ffebee; color: #c62828; }    if (isListening) {        }

        .status-connecting { background-color: #fff3e0; color: #ef6c00; }

        .status-stopped { background-color: #f5f5f5; color: #616161; }        console.log('Already listening');

        #transcript {

            min-height: 100px;        return;        console.log('Using audio constraints:', constraints);

            padding: 10px;

            border: 1px solid #ddd;    }

            border-radius: 4px;

            margin-bottom: 10px;        const stream = await navigator.mediaDevices.getUserMedia(constraints);

            background-color: #fafafa;

        }    try {

        .final-transcript { color: #000; }

        .interim-transcript { color: #666; font-style: italic; }        recognition.start();        mediaStream = stream;

        .controls {

            display: flex;        console.log('Started speech transcription');        permissionGranted = true;

            gap: 10px;

            justify-content: center;    } catch (error) {

        }

        .controls button {        console.error('Failed to start transcription:', error);        // Log audio track information

            padding: 8px 16px;

            border: 1px solid #ccc;        showTranscriptionStatus('Failed to start: ' + error.message, 'error');        const audioTracks = stream.getAudioTracks();

            border-radius: 4px;

            background-color: #f5f5f5;        console.log('Audio tracks:', audioTracks.length);

            cursor: pointer;

        }        // Try to reinitialize on error        audioTracks.forEach((track, index) => {

        .controls button:hover {

            background-color: #e0e0e0;        setTimeout(() => {            console.log(`Track ${index}:`, track.label, track.enabled, track.readyState);

        }

    `;            isInitialized = false;        });



    document.head.appendChild(style);            initSpeechTranscription();

    document.body.appendChild(container);

        }, 1000);        // Enable audio tracks immediately for continuous listening (no PTT mode)

    // Add event listeners

    document.getElementById('start-btn').addEventListener('click', startTranscription);    }        stream.getAudioTracks().forEach(track => {

    document.getElementById('stop-btn').addEventListener('click', stopTranscription);

    document.getElementById('clear-btn').addEventListener('click', clearTranscript);}            track.enabled = true;

}

            console.log(`Enabled audio track for continuous listening: ${track.label} enabled=${track.enabled}, readyState=${track.readyState}`);

// Initialize on page load

document.addEventListener('DOMContentLoaded', async function() {// Stop transcription        });

    console.log('Page loaded, initializing speech transcription...');

function stopTranscription() {

    // Create UI elements if they don't exist

    createTranscriptionUI();    if (recognition && isListening) {        updateStatus('Microphone ready - continuously listening for wake words', 'listening');



    // Request microphone permission first        try {        console.log('Microphone permission granted - continuous listening mode enabled');

    const hasPermission = await requestMicrophonePermission();

            recognition.stop();

    if (hasPermission) {

        // Initialize speech recognition            console.log('Stopped speech transcription');        // Initialize audio processing immediately

        if (initSpeechTranscription()) {

            showTranscriptionStatus('Ready to start transcription', 'ready');        } catch (error) {        await initAudioProcessing();

        }

    } else {            console.error('Error stopping transcription:', error);

        showTranscriptionStatus('Microphone permission required', 'error');

    }        }        return true;

});

    }

// Export functions for external use

window.SpeechTranscription = {}    } catch (error) {

    init: initSpeechTranscription,

    start: startTranscription,        console.error('Permission request failed:', error);

    stop: stopTranscription,

    clear: clearTranscript// Clear transcript        console.error('Error name:', error.name);

};
function clearTranscript() {        console.error('Error message:', error.message);

    transcriptBuffer = '';

    updateTranscriptDisplay('', '');        let errorMessage = 'Microphone access required.';

    showTranscriptionStatus('Transcript cleared', 'ready');        if (error.name === 'NotAllowedError') {

}            errorMessage = 'Microphone permission denied. Please allow access.';

        } else if (error.name === 'NotFoundError') {

// Update transcript display            errorMessage = 'No microphone found.';

function updateTranscriptDisplay(finalText, interimText) {        } else if (error.name === 'NotReadableError') {

    const transcriptElement = document.getElementById('transcript');            errorMessage = 'Microphone is already in use.';

    if (transcriptElement) {        } else if (error.name === 'OverconstrainedError') {

        transcriptElement.innerHTML = `            errorMessage = 'Microphone constraints not supported. Trying fallback...';

            <div class="final-transcript">${finalText}</div>            // Try fallback without mandatory constraints

            <div class="interim-transcript">${interimText}</div>            return await requestMicrophonePermissionFallback();

        `;        }

    }

}        updateStatus(errorMessage, 'stopped');



// Show status        // Try to request permission again after a delay

function showTranscriptionStatus(message, type) {        setTimeout(() => {

    const statusElement = document.getElementById('transcription-status');            if (!permissionGranted) {

    if (statusElement) {                requestMicrophonePermission();

        statusElement.textContent = message;            }

        statusElement.className = 'status-' + type;        }, 3000);

    }

    console.log('Status:', message);        return false;

}    }

}

// Request microphone permission

async function requestMicrophonePermission() {// Fallback microphone request without mandatory constraints (R1-optimized)

    try {async function requestMicrophonePermissionFallback() {

        showTranscriptionStatus('Requesting microphone permission...', 'connecting');    try {

        console.log('Trying fallback microphone request...');

        // Simple constraints for old AOSP browsers

        const constraints = {        // Ultra-minimal constraints for R1 device

            audio: {        const stream = await navigator.mediaDevices.getUserMedia({

                echoCancellation: false,            audio: true  // Simplest possible constraint for maximum compatibility

                noiseSuppression: false,        });

                autoGainControl: false,

                sampleRate: 16000,        mediaStream = stream;

                channelCount: 1        permissionGranted = true;

            }

        };        stream.getAudioTracks().forEach(track => {

            track.enabled = true; // Always enabled for continuous listening

        const stream = await navigator.mediaDevices.getUserMedia(constraints);            console.log('Fallback audio track settings:', {

        console.log('Microphone permission granted');                label: track.label,

                enabled: track.enabled,

        // Clean up the stream since we don't need it for speech recognition                readyState: track.readyState,

        stream.getTracks().forEach(track => track.stop());                kind: track.kind,

                muted: track.muted

        return true;            });

    } catch (error) {        });

        console.error('Microphone permission failed:', error);

        showTranscriptionStatus('Microphone access failed: ' + error.message, 'error');        updateStatus('Microphone ready (R1 fallback) - continuously listening', 'listening');

        return false;        console.log('Microphone permission granted (R1 fallback) - continuous mode');

    }

}        // Initialize audio processing immediately

        await initAudioProcessing();

// Create basic UI for transcription

function createTranscriptionUI() {        return true;

    // Check if elements already exist

    if (document.getElementById('transcription-container')) return;    } catch (fallbackError) {

        console.error('R1 fallback permission request also failed:', fallbackError);

    const container = document.createElement('div');        console.error('Fallback error details:', {

    container.id = 'transcription-container';            name: fallbackError.name,

    container.innerHTML = `            message: fallbackError.message,

        <div id="transcription-status" class="status-ready">Initializing...</div>            constraint: fallbackError.constraint

        <div id="transcript" class="transcript-display"></div>        });

        <div class="controls">        updateStatus('All microphone access attempts failed for R1', 'stopped');

            <button id="start-btn">Start</button>        return false;

            <button id="stop-btn">Stop</button>    }

            <button id="clear-btn">Clear</button>}

        </div>

    `;// Initialize speech recognition (fallback for browsers that support it)

function initSpeechRecognition() {

    // Add some basic styles    console.log('=== R1 Speech Recognition Initialization ===');

    const style = document.createElement('style');    console.log('webkitSpeechRecognition available:', typeof window.webkitSpeechRecognition);

    style.textContent = `    console.log('SpeechRecognition available:', typeof window.SpeechRecognition);

        #transcription-container {    console.log('User agent:', navigator.userAgent);

            font-family: Arial, sans-serif;

            max-width: 600px;    // Enhanced Android WebView detection for R1 device

            margin: 20px auto;    const isAndroidWebView = /Android.*Version\/[\d.]+/.test(navigator.userAgent) ||

            padding: 20px;                            /Android.*wv/.test(navigator.userAgent) ||

            border: 1px solid #ccc;                            (navigator.userAgent.includes('Android') && !navigator.userAgent.includes('Chrome'));

            border-radius: 8px;

        }    console.log('Android WebView detected:', isAndroidWebView);

        #transcription-status {

            padding: 10px;    // Check for speech recognition API availability

            margin-bottom: 10px;    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {

            border-radius: 4px;        console.log('R1: Speech recognition API not available');

            text-align: center;        updateStatus('R1: Speech recognition not supported - using audio only', 'stopped');

        }        return false;

        .status-ready { background-color: #e8f5e8; color: #2e7d32; }    }

        .status-listening { background-color: #e3f2fd; color: #1565c0; }

        .status-error { background-color: #ffebee; color: #c62828; }    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

        .status-connecting { background-color: #fff3e0; color: #ef6c00; }    

        .status-stopped { background-color: #f5f5f5; color: #616161; }    // Test if we can actually create a recognition object

        #transcript {    try {

            min-height: 100px;        console.log('R1: Attempting to create SpeechRecognition object...');

            padding: 10px;        recognition = new SpeechRecognition();

            border: 1px solid #ddd;        console.log('R1: SpeechRecognition object created successfully');

            border-radius: 4px;    } catch (createError) {

            margin-bottom: 10px;        console.error('R1: Failed to create SpeechRecognition object:', createError);

            background-color: #fafafa;        updateStatus('R1: Speech recognition unavailable - ' + createError.message, 'stopped');

        }        return false;

        .final-transcript { color: #000; }    }

        .interim-transcript { color: #666; font-style: italic; }

        .controls {    // Test if the recognition object has required methods

            display: flex;    if (!recognition.start || !recognition.stop) {

            gap: 10px;        console.error('R1: SpeechRecognition object missing required methods');

            justify-content: center;        updateStatus('R1: Speech recognition object invalid', 'stopped');

        }        recognition = null;

        .controls button {        return false;

            padding: 8px 16px;    }

            border: 1px solid #ccc;

            border-radius: 4px;    // R1/Android WebView optimized settings

            background-color: #f5f5f5;    try {

            cursor: pointer;        if (isAndroidWebView) {

        }            console.log('R1: Configuring for R1/Android WebView...');

        .controls button:hover {            recognition.continuous = false; // Single recognition sessions work better on R1

            background-color: #e0e0e0;            recognition.interimResults = false; // Disable interim results for stability

        }            recognition.maxAlternatives = 1;

    `;            

            // Set language explicitly for R1

    document.head.appendChild(style);            recognition.lang = 'en-US';

    document.body.appendChild(container);            

            console.log('R1: Applied Android WebView optimizations');

    // Add event listeners        } else {

    document.getElementById('start-btn').addEventListener('click', startTranscription);            recognition.continuous = true;

    document.getElementById('stop-btn').addEventListener('click', stopTranscription);            recognition.interimResults = true;

    document.getElementById('clear-btn').addEventListener('click', clearTranscript);            recognition.lang = 'en-US';

}        }



// Initialize on page load        // Test setting properties worked

document.addEventListener('DOMContentLoaded', async function() {        console.log('R1: Recognition configured with:', {

    console.log('Page loaded, initializing speech transcription...');            continuous: recognition.continuous,

            interimResults: recognition.interimResults,

    // Create UI elements if they don't exist            lang: recognition.lang,

    createTranscriptionUI();            maxAlternatives: recognition.maxAlternatives

        });

    // Request microphone permission first

    const hasPermission = await requestMicrophonePermission();    } catch (configError) {

        console.error('R1: Failed to configure speech recognition:', configError);

    if (hasPermission) {        updateStatus('R1: Speech configuration failed - ' + configError.message, 'stopped');

        // Initialize speech recognition        recognition = null;

        if (initSpeechTranscription()) {        return false;

            showTranscriptionStatus('Ready to start transcription', 'ready');    }

        }

    } else {    recognition.onstart = function() {

        showTranscriptionStatus('Microphone permission required', 'error');        isListening = true;

    }        updateStatus('Listening...', 'listening');

});        console.log('Speech recognition started');

    };

// Export functions for external use

window.SpeechTranscription = {    recognition.onend = function() {

    init: initSpeechTranscription,        isListening = false;

    start: startTranscription,        console.log('Speech recognition ended');

    stop: stopTranscription,

    clear: clearTranscript        // R1-optimized restart logic

};        if (isAndroidWebView) {
            updateStatus('Recognition session ended - restarting...', 'connecting');
            
            // For R1/Android WebView, use longer restart delay and check permissions
            setTimeout(async () => {
                if (!isListening && permissionGranted && isRecording) {
                    // Double-check microphone permission before restart
                    try {
                        const permissionStatus = await navigator.permissions.query({name: 'microphone'});
                        if (permissionStatus.state === 'granted') {
                            console.log('Restarting speech recognition for R1 device');
                            startListening();
                        } else {
                            console.log('Microphone permission lost, requesting again');
                            updateStatus('Microphone permission lost - click to retry', 'stopped');
                        }
                    } catch (permError) {
                        console.log('Permission check failed, attempting restart anyway');
                        startListening();
                    }
                }
            }, 1000); // Longer delay for R1
        } else {
            // Standard browser behavior
            updateStatus('Restarting recognition...', 'connecting');
            const restartDelay = 100;

            if (permissionGranted && isRecording) {
                setTimeout(() => {
                    if (!isListening && permissionGranted) {
                        console.log('Restarting speech recognition for continuous listening');
                        startListening();
                    }
                }, restartDelay);
            }
        }
    };

    recognition.onerror = function(event) {
        console.error('Speech recognition error:', event.error, event.message);
        console.error('Full error event:', event);
        
        // Detailed error handling for R1 device
        let errorMessage = 'Recognition error: ' + event.error;
        let shouldRetry = true;
        let retryDelay = isAndroidWebView ? 3000 : 1000;

        switch(event.error) {
            case 'not-allowed':
                if (isAndroidWebView) {
                    console.log('R1/Android WebView microphone permission issue');
                    errorMessage = 'Microphone permission denied - please allow access';
                    shouldRetry = false;
                } else {
                    errorMessage = 'Microphone access denied';
                    shouldRetry = false;
                }
                break;
            case 'no-speech':
                errorMessage = 'No speech detected - continuing to listen';
                retryDelay = isAndroidWebView ? 500 : 200;
                break;
            case 'audio-capture':
                errorMessage = 'Audio capture failed - retrying';
                retryDelay = isAndroidWebView ? 2000 : 1000;
                break;
            case 'network':
                errorMessage = 'Network error - retrying';
                retryDelay = isAndroidWebView ? 5000 : 2000;
                break;
            case 'aborted':
                errorMessage = 'Recognition aborted - restarting';
                retryDelay = isAndroidWebView ? 1000 : 500;
                break;
            case 'service-not-allowed':
                errorMessage = 'Speech service not allowed';
                shouldRetry = false;
                break;
            default:
                errorMessage = 'Unknown error: ' + event.error + ' - retrying';
        }

        updateStatus(errorMessage, shouldRetry ? 'connecting' : 'stopped');

        // In continuous mode, retry after error (unless permission denied)
        if (shouldRetry) {
            setTimeout(() => {
                if (!isListening && permissionGranted && isRecording) {
                    console.log('Retrying speech recognition after error:', event.error);
                    startListening();
                }
            }, retryDelay);
        }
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
                sampleRate: 16000 // R1-optimized sample rate
            });
            console.log('Created audio context with sample rate:', audioContext.sampleRate);
        }

        if (audioContext.state === 'suspended') {
            console.log('Resuming suspended audio context for R1...');
            await audioContext.resume();
        }

        console.log('R1 audio context state:', audioContext.state);

        // Create audio processing nodes
        const source = audioContext.createMediaStreamSource(mediaStream);
        console.log('Created media stream source for R1');

        // Use smaller buffer size for lower latency on R1
        const bufferSize = 2048; // Smaller buffer for R1 device
        scriptProcessor = audioContext.createScriptProcessor(bufferSize, 1, 1);
        console.log('Created R1-optimized script processor with buffer size:', bufferSize);

        scriptProcessor.onaudioprocess = function(event) {
            // Always process audio for continuous listening (no PTT mode)
            const inputBuffer = event.inputBuffer;
            const inputData = inputBuffer.getChannelData(0);

            // Enhanced voice activity detection for R1
            let rms = 0;
            let peak = 0;
            for (let i = 0; i < inputData.length; i++) {
                const sample = Math.abs(inputData[i]);
                rms += inputData[i] * inputData[i];
                if (sample > peak) peak = sample;
            }
            rms = Math.sqrt(rms / inputData.length);

            // Log audio levels for R1 debugging
            if (Math.random() < 0.005) { // Log ~0.5% of the time to reduce spam
                console.log('R1 audio levels - RMS:', rms.toFixed(4), 'Peak:', peak.toFixed(4));
            }

            // Enhanced voice activity detection for R1
            const voiceThreshold = 0.005; // Lower threshold for R1
            const peakThreshold = 0.01;   // Additional peak detection
            
            if (rms > voiceThreshold || peak > peakThreshold) {
                // Voice activity detected - speech recognition should be running
                if (Math.random() < 0.02) { // Log voice activity occasionally
                    console.log('R1 voice activity detected - RMS:', rms.toFixed(4), 'Peak:', peak.toFixed(4), 'Speech active:', isListening);
                    
                    // If speech recognition isn't running but we have voice activity, try to restart it
                    if (!isListening && permissionGranted && recognition) {
                        console.log('Voice detected but speech recognition not active - attempting restart');
                        setTimeout(() => startListening(), 100);
                    }
                }
            }
        };

        source.connect(scriptProcessor);
        scriptProcessor.connect(audioContext.destination);
        console.log('Connected audio processing nodes');

        // R1 audio processing initialized - continuous recording always enabled
        isRecording = true;
        console.log('Audio processing initialized - continuous recording enabled');

        // If speech recognition is not available, set up wake word detection via audio analysis
        if (!recognition) {
            console.log('Setting up R1 audio-only wake word detection...');
            setupR1AudioWakeWordDetection();
        }

        return true;

    } catch (error) {
        console.error('Failed to initialize R1 audio processing:', error);
        console.error('R1 audio error details:', {
            name: error.name,
            message: error.message,
            stack: error.stack
        });
        return false;
    }
}

// R1-specific audio-only wake word detection when speech recognition fails
function setupR1AudioWakeWordDetection() {
    console.log('=== R1 Audio-Only Wake Word Detection ===');
    updateStatus('R1 listening (audio-only mode) - tap screen or use buttons', 'listening');
    
    // Since speech recognition failed, we'll use alternative wake word methods
    console.log('R1: Speech recognition unavailable, using fallback methods:');
    console.log('1. Manual trigger via screen tap');
    console.log('2. Physical button press (if available)');
    console.log('3. Voice activity detection with manual confirmation');
    
    // Add click listener to manually trigger AI interaction
    if (!document.getElementById('main-area')) {
        const mainArea = document.createElement('div');
        mainArea.id = 'main-area';
        mainArea.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 100px;
            background: rgba(0,0,0,0.1);
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            z-index: 1000;
        `;
        mainArea.innerHTML = '<div style="color: white; text-align: center; font-size: 14px;">Tap here to speak<br><small>Speech recognition unavailable</small></div>';
        
        mainArea.addEventListener('click', () => {
            console.log('R1: Manual wake word trigger activated');
            updateStatus('R1: Tap detected - listening for 5 seconds...', 'listening');
            
            // Start a short listening session
            startManualListeningSession();
        });
        
        document.body.appendChild(mainArea);
    }
}

// Manual listening session for R1 when speech recognition is limited
function startManualListeningSession() {
    if (!recognition) {
        // Fallback: Just show a prompt input
        const userInput = prompt('R1 Speech Recognition unavailable. Enter your command:');
        if (userInput && userInput.trim()) {
            console.log('R1: Manual input received:', userInput);
            sendToAI(userInput.trim());
        }
        return;
    }

    // Try a single recognition session
    try {
        console.log('R1: Starting manual listening session...');
        
        // Override the onresult temporarily for this session
        const originalOnResult = recognition.onresult;
        const originalOnEnd = recognition.onend;
        
        recognition.onresult = function(event) {
            console.log('R1: Manual session received result');
            let transcript = '';
            for (let i = 0; i < event.results.length; i++) {
                if (event.results[i].isFinal) {
                    transcript += event.results[i][0].transcript;
                }
            }
            
            if (transcript.trim()) {
                console.log('R1: Manual session transcript:', transcript);
                document.getElementById('transcript').textContent = transcript;
                sendToAI(transcript.trim());
                updateStatus('R1: Command sent to AI', 'listening');
            }
            
            // Restore original handlers
            recognition.onresult = originalOnResult;
            recognition.onend = originalOnEnd;
        };
        
        recognition.onend = function() {
            console.log('R1: Manual listening session ended');
            updateStatus('R1: Ready for next command (tap to speak)', 'listening');
            
            // Restore original handlers
            recognition.onresult = originalOnResult;
            recognition.onend = originalOnEnd;
        };
        
        if (!isListening) {
            recognition.start();
            console.log('R1: Manual listening session started');
            
            // Auto-stop after 5 seconds
            setTimeout(() => {
                if (isListening) {
                    try {
                        recognition.stop();
                        console.log('R1: Manual session auto-stopped after 5 seconds');
                    } catch (e) {
                        console.log('R1: Could not auto-stop session:', e.message);
                    }
                }
            }, 5000);
        }
        
    } catch (error) {
        console.error('R1: Manual listening session failed:', error);
        updateStatus('R1: Manual listening failed - ' + error.message, 'stopped');
        
        // Complete fallback to text input
        setTimeout(() => {
            const userInput = prompt('R1 Voice input failed. Type your command:');
            if (userInput && userInput.trim()) {
                sendToAI(userInput.trim());
            }
        }, 1000);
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
    console.log('=== Starting R1 Speech Recognition ===');
    
    // Validate speech recognition state before attempting to start
    if (!recognition) {
        console.log('No recognition object, attempting to initialize...');
        if (!initSpeechRecognition()) {
            console.error('Speech recognition initialization failed');
            updateStatus('Speech recognition not supported on this device', 'stopped');
            
            // Fallback to audio-only mode
            console.log('Falling back to audio-only wake word detection');
            setupR1AudioWakeWordDetection();
            return;
        }
    }

    // Check if already listening to avoid InvalidStateError
    if (isListening) {
        console.log('Speech recognition already active, skipping start');
        return;
    }

    // Validate recognition object state
    if (!recognition) {
        console.error('Recognition object is null after initialization');
        updateStatus('Speech recognition object invalid', 'stopped');
        return;
    }

    try {
        console.log('Attempting to start speech recognition...');
        console.log('Recognition state before start:', {
            continuous: recognition.continuous,
            interimResults: recognition.interimResults,
            lang: recognition.lang
        });

        // Add a small delay to ensure previous session is fully ended
        setTimeout(() => {
            try {
                recognition.start();
                console.log('Speech recognition start command sent');
            } catch (startError) {
                console.error('Failed to execute recognition.start():', startError);
                handleR1SpeechRecognitionError(startError);
            }
        }, 100);

    } catch (error) {
        console.error('R1: Failed to start recognition:', error);
        handleR1SpeechRecognitionError(error);
    }
}

// Enhanced error handler
function handleR1SpeechRecognitionError(error) {
    console.error('Speech Recognition Error Details:', {
        name: error.name,
        message: error.message,
        code: error.code,
        stack: error.stack
    });

    let errorMessage = 'Speech Error: ';
    let retryDelay = 3000;
    let shouldRetry = true;

    switch(error.name) {
        case 'InvalidStateError':
            errorMessage += 'Recognition already active or in invalid state';
            retryDelay = 1000;
            // Try to stop and restart
            if (recognition) {
                try {
                    recognition.stop();
                } catch (stopError) {
                    console.log('Could not stop recognition:', stopError.message);
                }
            }
            break;
        case 'NotAllowedError':
            errorMessage += 'Microphone permission denied';
            shouldRetry = false;
            break;
        case 'ServiceNotAllowedError':
            errorMessage += 'Speech service not available';
            shouldRetry = false;
            break;
        case 'NotSupportedError':
            errorMessage += 'Speech recognition not supported';
            shouldRetry = false;
            break;
        default:
            errorMessage += error.message || 'Unknown error';
            break;
    }

    updateStatus(errorMessage, shouldRetry ? 'connecting' : 'stopped');

    if (shouldRetry) {
        console.log(`Retrying speech recognition in ${retryDelay}ms...`);
        setTimeout(() => {
            if (!isListening && permissionGranted) {
                console.log('Attempting speech recognition retry...');
                startListening();
            }
        }, retryDelay);
    } else {
        console.log('Speech recognition failed permanently, switching to audio-only mode');
        setupR1AudioWakeWordDetection();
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

// Test microphone access function - enhanced for R1 device
async function testMicrophoneAccess() {
    try {
        console.log('=== R1 Microphone Test ===');
        console.log('Testing microphone access with various constraint strategies...');

        // Test 1: R1-optimized constraints
        console.log('Test 1: R1-optimized constraints...');
        try {
            const stream1 = await navigator.mediaDevices.getUserMedia({
                audio: {
                    echoCancellation: false,
                    noiseSuppression: false,
                    autoGainControl: false,
                    sampleRate: 16000,
                    channelCount: 1,
                    latency: 0.1
                }
            });
            console.log('✓ R1-optimized constraints successful');
            console.log('Stream tracks:', stream1.getAudioTracks().length);
            stream1.getTracks().forEach(track => track.stop());
        } catch (error1) {
            console.log('✗ R1-optimized constraints failed:', error1.message);
        }

        // Test 2: Ultra-minimal constraints
        console.log('Test 2: Ultra-minimal constraints...');
        try {
            const stream2 = await navigator.mediaDevices.getUserMedia({ audio: true });
            console.log('✓ Ultra-minimal constraints successful');
            console.log('Stream tracks:', stream2.getAudioTracks().length);
            stream2.getAudioTracks().forEach((track, index) => {
                console.log(`Track ${index} settings:`, {
                    label: track.label,
                    enabled: track.enabled,
                    readyState: track.readyState,
                    muted: track.muted
                });
            });
            stream2.getTracks().forEach(track => track.stop());
            return true;
        } catch (error2) {
            console.log('✗ Ultra-minimal constraints failed:', error2.message);
        }

        console.log('=== All R1 microphone tests failed ===');
        return false;

    } catch (error) {
        console.error('R1 microphone test completely failed:', error);
        console.error('Error details:', {
            name: error.name,
            message: error.message,
            constraint: error.constraint,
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
        console.log('=== Speech Recognition Test ===');
        updateStatus('Testing speech recognition...', 'connecting');

        if (!recognition) {
            console.error('Speech recognition not initialized');
            updateStatus('Speech recognition not available', 'stopped');
            return;
        }

        // Check if already listening to avoid InvalidStateError
        if (isListening) {
            console.log('Speech recognition already active, stopping first...');
            try {
                recognition.stop();
                updateStatus('Stopped existing recognition, starting test...', 'connecting');
                // Wait a moment then start test
                setTimeout(() => {
                    if (!isListening) {
                        startTestRecognition();
                    }
                }, 500);
            } catch (stopError) {
                console.error('Failed to stop existing recognition:', stopError);
                updateStatus('Failed to stop existing recognition', 'stopped');
            }
        } else {
            startTestRecognition();
        }
    });

    function startTestRecognition() {
        try {
            recognition.start();
            console.log('Started speech recognition test');
            updateStatus('Speech recognition test active - speak now', 'listening');
        } catch (error) {
            console.error('Failed to start speech recognition test:', error);
            updateStatus('Speech recognition test failed: ' + error.message, 'stopped');
        }
    }

    // Toggle recording button removed - continuous listening mode
});

// Initialize and start listening on page load
document.addEventListener('DOMContentLoaded', async function() {
    updateStatus('Initializing Voice Assistant...', 'connecting');

    // Enhanced device detection and logging
    console.log('=== Device Compatibility Check ===');
    console.log('User Agent:', navigator.userAgent);
    console.log('Platform:', navigator.platform);
    console.log('Language:', navigator.language);
    console.log('Vendor:', navigator.vendor);
    console.log('Web Speech API available:', typeof (window.SpeechRecognition || window.webkitSpeechRecognition));
    console.log('Web Audio API available:', typeof window.AudioContext || typeof window.webkitAudioContext);
    console.log('getUserMedia available:', typeof navigator.mediaDevices?.getUserMedia);
    console.log('Permissions API available:', typeof navigator.permissions);
    
    // Device detection
    const isAndroidWebView = /Android.*Version\/[\d.]+/.test(navigator.userAgent) ||
                            /Android.*wv/.test(navigator.userAgent) ||
                            (navigator.userAgent.includes('Android') && !navigator.userAgent.includes('Chrome'));
    
    console.log('Android WebView detected:', isAndroidWebView);
    console.log('R1 PluginMessageHandler available:', typeof PluginMessageHandler !== 'undefined');
    console.log('================================');

    // Check media devices
    if (navigator.mediaDevices) {
        try {
            const devices = await navigator.mediaDevices.enumerateDevices();
            const audioInputs = devices.filter(device => device.kind === 'audioinput');
            console.log('Available audio input devices:', audioInputs.length);
            audioInputs.forEach((device, index) => {
                console.log(`Audio device ${index}:`, {
                    deviceId: device.deviceId,
                    label: device.label,
                    kind: device.kind
                });
            });
        } catch (deviceError) {
            console.error('Failed to enumerate media devices:', deviceError);
        }
    }

    // Try multiple permission strategies for R1
    let permissionGranted = false;
    
    // Strategy 1: Try normal permission request
    console.log('=== Attempting Microphone Access ===');
    permissionGranted = await requestMicrophonePermission();
    
    // Strategy 2: If that fails and we're on R1, try ultra-minimal approach
    if (!permissionGranted && (isR1Device || isAndroidWebView)) {
        console.log('Primary permission failed, trying R1 ultra-minimal approach...');
        try {
            const minimalStream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaStream = minimalStream;
            permissionGranted = true;
            updateStatus('R1 minimal microphone access granted', 'listening');
            await initAudioProcessing();
        } catch (minimalError) {
            console.error('R1 minimal permission also failed:', minimalError);
        }
    }

    if (permissionGranted) {
        // Initialize speech recognition
        const speechInitialized = initSpeechRecognition();

        // Initialize audio processing for voice activity detection
        if (!mediaStream) {
            await initAudioProcessing();
        }

        // Start speech recognition immediately for continuous listening
        if (speechInitialized) {
            console.log('Starting speech recognition...');
            startListening();
        } else {
            console.log('Speech recognition not available on R1 - using audio processing only');
            updateStatus('Audio processing active - speech recognition unavailable', 'stopped');
        }
    } else {
        updateStatus('Microphone access failed - click Request Microphone', 'stopped');
        console.error('All R1 microphone access attempts failed');
    }
});

// Comprehensive R1 Speech Recognition Diagnostic
async function runR1SpeechDiagnostic() {
    console.log('=== R1 SPEECH RECOGNITION DIAGNOSTIC ===');
    updateStatus('Running R1 diagnostic...', 'connecting');
    
    const results = {
        device: {},
        apis: {},
        permissions: {},
        audio: {},
        speechRecognition: {},
        errors: []
    };
    
    try {
        // Device Detection
        results.device = {
            userAgent: navigator.userAgent,
            platform: navigator.platform,
            language: navigator.language,
            vendor: navigator.vendor,
            isR1: /rabbit|r1/i.test(navigator.userAgent),
            isAndroidWebView: /Android.*Version\/[\d.]+/.test(navigator.userAgent) ||
                            /Android.*wv/.test(navigator.userAgent) ||
                            (navigator.userAgent.includes('Android') && !navigator.userAgent.includes('Chrome'))
        };
        
        // API Availability
        results.apis = {
            speechRecognition: typeof (window.SpeechRecognition || window.webkitSpeechRecognition),
            webAudio: typeof (window.AudioContext || window.webkitAudioContext),
            getUserMedia: typeof navigator.mediaDevices?.getUserMedia,
            permissions: typeof navigator.permissions,
            pluginMessageHandler: typeof PluginMessageHandler !== 'undefined'
        };
        
        // Permission Testing
        if (navigator.permissions) {
            try {
                const micPermission = await navigator.permissions.query({name: 'microphone'});
                results.permissions.microphone = micPermission.state;
            } catch (permError) {
                results.permissions.microphone = 'query-failed: ' + permError.message;
            }
        } else {
            results.permissions.microphone = 'permissions-api-unavailable';
        }
        
        // Audio Testing
        results.audio = await testMicrophoneAccess();
        
        // Speech Recognition Testing
        if (typeof (window.SpeechRecognition || window.webkitSpeechRecognition) !== 'undefined') {
            try {
                const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
                const testRecognition = new SpeechRecognition();
                
                results.speechRecognition = {
                    canCreate: true,
                    hasMethods: {
                        start: typeof testRecognition.start === 'function',
                        stop: typeof testRecognition.stop === 'function'
                    },
                    properties: {
                        continuous: testRecognition.continuous,
                        interimResults: testRecognition.interimResults,
                        lang: testRecognition.lang
                    }
                };
                
                // Test if we can set properties
                try {
                    testRecognition.continuous = false;
                    testRecognition.lang = 'en-US';
                    results.speechRecognition.canSetProperties = true;
                } catch (propError) {
                    results.speechRecognition.canSetProperties = false;
                    results.speechRecognition.propertyError = propError.message;
                }
                
            } catch (srError) {
                results.speechRecognition = {
                    canCreate: false,
                    error: srError.message
                };
            }
        } else {
            results.speechRecognition = {
                canCreate: false,
                error: 'Speech Recognition API not available'
            };
        }
        
    } catch (diagnosticError) {
        results.errors.push('Diagnostic failed: ' + diagnosticError.message);
        console.error('R1 Diagnostic error:', diagnosticError);
    }
    
    // Display results
    console.log('=== R1 DIAGNOSTIC RESULTS ===');
    console.table(results.device);
    console.table(results.apis);
    console.table(results.permissions);
    console.log('Audio test result:', results.audio);
    console.table(results.speechRecognition);
    
    if (results.errors.length > 0) {
        console.error('Diagnostic errors:', results.errors);
    }
    
    // Provide recommendations
    let statusMessage = 'R1 Diagnostic complete - ';
    if (results.speechRecognition.canCreate && results.audio) {
        statusMessage += 'Speech recognition should work';
        updateStatus(statusMessage, 'listening');
    } else if (results.audio) {
        statusMessage += 'Audio works, speech recognition failed';
        updateStatus(statusMessage, 'stopped');
    } else {
        statusMessage += 'Audio and speech recognition failed';
        updateStatus(statusMessage, 'stopped');
    }
    
    // Store results globally for debugging
    window.r1DiagnosticResults = results;
    console.log('R1: Diagnostic results stored in window.r1DiagnosticResults');
    
    return results;
}