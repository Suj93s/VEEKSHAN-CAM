document.addEventListener('DOMContentLoaded', () => {
    const datetimeElement = document.querySelector('.datetime');
    const recordingStatusElement = document.querySelector('.recording-status');
    const videoElement = document.getElementById('webcamFeed');

    function updateDateTime() {
        const now = new Date();
        // Format: DD-MM-YYYY HH:MM (matching the image format)
        const day = String(now.getDate()).padStart(2, '0');
        const month = String(now.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
        const year = now.getFullYear();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');

        datetimeElement.textContent = `${day}-${month}-${year} ${hours}:${minutes}`;
    }

    // Update immediately and then every minute
    updateDateTime();
    setInterval(updateDateTime, 60000); // Update every minute

    // Add blinking effect to RECORDING status (CSS handles actual animation)
    recordingStatusElement.classList.add('blinking');

    // --- Webcam Access Logic ---
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        navigator.mediaDevices.getUserMedia({ video: true })
            .then(stream => {
                videoElement.srcObject = stream;
            })
            .catch(error => {
                console.error('Error accessing webcam:', error);
                // Optionally display an error message to the user
                videoElement.style.backgroundColor = 'red';
                videoElement.textContent = 'Error: Webcam access denied or not available.';
                videoElement.style.color = 'white';
                videoElement.style.textAlign = 'center';
            });
    } else {
        console.error('getUserMedia not supported on this browser!');
        videoElement.style.backgroundColor = 'red';
        videoElement.textContent = 'Error: Webcam not supported by your browser.';
        videoElement.style.color = 'white';
        videoElement.style.textAlign = 'center';
    }
});