document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Element Variables ---
    const startCameraBtn = document.getElementById('startCameraBtn');
    const stopCameraBtn = document.getElementById('stopCameraBtn');
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    const webcam = document.getElementById('webcam');
    const placeholder = document.getElementById('placeholder');
    const placeholderIcon = document.getElementById('placeholder-icon');
    const placeholderText = document.getElementById('placeholder-text');
    const loader = document.getElementById('loader');
    const videoContainer = document.getElementById('video-container');
    const scannerOverlay = document.querySelector('.scanner-overlay');

    // --- IMPORTANT: PASTE YOUR TEACHABLE MACHINE MODEL LINK HERE ---
    // Ensure this is your actual link, not the placeholder.
    const URL = "https://teachablemachine.withgoogle.com/models/X05HFM-Hq/";
    //newhttps://teachablemachine.withgoogle.com/models/X05HFM-Hq/
    //oldhttps://teachablemachine.withgoogle.com/models/PMbZQKorq/
    
    // --- State Variables ---
    let model, webcamStream, requestID;
    let isShowingResult = false;

    // --- Data for Result Cards ---
    const wasteInfo = {
        "Biodegradable": {
            color: "#28a745", // Green
            icon: "icons/leaf.png",
            description: "This includes food scraps, fruit peels, and garden waste. It can be composted.",
            bin: "icons/green-bin.png"
        },
        "Non-Biodegradable": {
            color: "#0d6efd", // Blue
            icon: "icons/plastic-bottle.png",
            description: "This includes plastic, glass, and metal. Please rinse before recycling.",
            bin: "icons/blue-bin.png"
        },
        "Hazardous": {
            color: "#dc3545", // Red
            icon: "icons/hazard.png",
            description: "Includes batteries, chemicals, and paint. Do not mix with other waste.",
            bin: "icons/red-bin.png"
        },
        "E-Waste": {
            color: "#6f42c1", // Purple
            icon: "icons/e-waste.png",
            description: "Electronic items like chargers and phones. Dispose at a dedicated e-waste center.",
            bin: "icons/red-bin.png"
        },
        "Sanitary": {
            color: "#fd7e14", // Orange
            icon: "icons/sanitary.png",
            description: "Includes used masks and sanitary pads. Wrap securely before disposal.",
            bin: "icons/red-bin.png"
        }
    };

    /**
     * Initializes the application by setting up event listeners.
     */
    function init() {
        startCameraBtn.addEventListener('click', startCamera);
        stopCameraBtn.addEventListener('click', stopCamera);
        themeToggleBtn.addEventListener('click', toggleTheme);
        updatePlaceholder("Click 'Start Camera' to begin scanning", "fa-camera");
    }

    /**
     * Starts the camera, loads the model, and begins the prediction loop.
     */
    async function startCamera() {
        // CORRECTED: This check now correctly looks for the placeholder link.
        if (!URL || URL === "YOUR_MODEL_LINK_HERE") {
            alert("CRITICAL ERROR: The Teachable Machine model link has not been set in script.js.");
            return;
        }

        updatePlaceholder("Loading AI Model...", null, true);
        startCameraBtn.classList.add('d-none');

        try {
            const modelPromise = tmImage.load(URL + "model.json", URL + "metadata.json");
            const streamPromise = navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
            
            [model, webcamStream] = await Promise.all([modelPromise, streamPromise]);
            
            webcam.srcObject = webcamStream;
            await webcam.play();

            videoContainer.classList.add('active');
            scannerOverlay.classList.remove('d-none');
            placeholder.classList.add('d-none');
            stopCameraBtn.classList.remove('d-none');
            
            requestID = requestAnimationFrame(loop);
        } catch (error) {
            console.error("Error starting camera or loading model:", error);
            alert("Could not start the camera or load the model. Please check permissions and the model link.");
            stopCamera();
        }
    }

    /**
     * Stops the camera feed and resets the UI to its initial state.
     */
    function stopCamera() {
        if (webcamStream) {
            webcamStream.getTracks().forEach(track => track.stop());
        }
        cancelAnimationFrame(requestID);
        webcam.srcObject = null;
        
        videoContainer.classList.remove('active');
        scannerOverlay.classList.add('d-none');
        placeholder.classList.remove('d-none');
        updatePlaceholder("Click 'Start Camera' to begin scanning", "fa-camera");
        startCameraBtn.classList.remove('d-none');
        stopCameraBtn.classList.add('d-none');
        
        hideResult();
    }

    /**
     * The main prediction loop, running on every animation frame.
     */
    async function loop() {
        await predict();
        requestID = requestAnimationFrame(loop);
    }

    /**
     * Predicts the content of the webcam frame and displays the result if confidence is high.
     */
    async function predict() {
        if (isShowingResult || !model) return;

        const prediction = await model.predict(webcam);
        const highestPrediction = prediction.reduce((prev, current) => (prev.probability > current.probability) ? prev : current);

        if (highestPrediction.probability > 0.85) { // Confidence threshold
            showResult(highestPrediction.className, highestPrediction.probability);
            isShowingResult = true;
            setTimeout(() => {
                hideResult();
                isShowingResult = false;
            }, 4000);
        }
    }

    /**
     * Displays the result card with dynamic information based on the detected category.
     * @param {string} category The detected waste category name.
     * @param {number} probability The model's confidence score.
     */
    function showResult(category, probability) {
        const info = wasteInfo[category];
        if (!info) return;

        const confidenceBar = document.getElementById('confidenceBar');
        const confidencePercentage = Math.round(probability * 100);
        confidenceBar.style.width = confidencePercentage + '%';
        confidenceBar.setAttribute('aria-valuenow', confidencePercentage);
        confidenceBar.style.backgroundColor = info.color;

        document.getElementById('resultHeader').style.backgroundColor = info.color;
        document.getElementById('resultCategory').innerText = category;
        document.getElementById('resultIcon').src = info.icon;
        document.getElementById('resultDescription').innerText = info.description;
        document.getElementById('resultBin').src = info.bin;

        document.getElementById('resultCard').classList.remove('d-none');
    }

    /**
     * Hides the result card and resets the confidence bar.
     */
    function hideResult() {
        document.getElementById('resultCard').classList.add('d-none');
        const confidenceBar = document.getElementById('confidenceBar');
        if (confidenceBar) {
            confidenceBar.style.width = '0%';
        }
    }

    /**
     * Toggles the UI between light and dark themes.
     */
    function toggleTheme() {
        const html = document.documentElement;
        const newTheme = html.getAttribute('data-bs-theme') === 'dark' ? 'light' : 'dark';
        html.setAttribute('data-bs-theme', newTheme);
        themeToggleBtn.innerHTML = newTheme === 'dark' ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
    }

    /**
     * Helper function to update the placeholder content.
     */
    function updatePlaceholder(text, iconClass, isLoading = false) {
        placeholderText.innerText = text;
        placeholderIcon.className = `fa-4x text-muted ${iconClass || ''}`;
        loader.style.display = isLoading ? 'block' : 'none';
        placeholderIcon.style.display = isLoading ? 'none' : 'block';
    }

    // Start the application
    init();
});