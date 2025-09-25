document.addEventListener("DOMContentLoaded", () => {
    // --- Configuration Variables ---
    const totalStages = 17;
    const frameRate = 450; // Time in milliseconds for each frame (e.g., 100ms for a 10 FPS animation)
    
    // --- State Variable ---
    let currentStage = 0;
    let images = [];

    // --- DOM Element Reference ---
    const treeImage = document.getElementById("tree-image");

    /**
     * Preloads all image paths into an array.
     * This is crucial for a smooth animation as it prevents loading delays.
     */
    function preloadImages() {
        for (let i = 1; i <= totalStages; i++) {
            const img = new Image();
            img.src = `images/tree${i}.png`;
            images.push(img.src);
        }
    }

    /**
     * Animates the tree by cycling through the preloaded images.
     */
    function animateTree() {
        // Check if the animation has reached the end.
        if (currentStage >= images.length) {
            // Optional: reset to create a loop
            // currentStage = 0;
            return;
        }

        // Update the image source instantly.
        // Because images are preloaded, this happens without any lag.
        treeImage.src = images[currentStage];
        
        // Move to the next frame.
        currentStage++;
    }

    // First, preload all images to ensure no loading delays during the animation.
    preloadImages();
    
    // Start the animation loop.
    // The fast frameRate creates a natural, seamless animation. 
    setInterval(animateTree, frameRate);
});