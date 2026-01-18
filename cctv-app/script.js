import { StatusBar } from '@capacitor/status-bar';

document.addEventListener('DOMContentLoaded', () => {
    // Hide the status bar for fullscreen experience
    StatusBar.hide().catch(err => {
        console.log("StatusBar hide failed or not available in browser", err);
    });

    const datetimeElement = document.querySelector('.datetime');
    const recordingStatusElement = document.querySelector('.recording-status');
    const videoElement = document.getElementById('webcamFeed');

    let manualOverride = false;

    function updateColorMode(hours) {
        if (manualOverride) return;

        // Night time: 7PM (19) to 7AM (7)
        const isNight = hours >= 19 || hours < 7;
        
        if (isNight) {
            videoElement.classList.add('grayscale');
        } else {
            videoElement.classList.remove('grayscale');
        }
    }

    function updateDateTime() {
        const now = new Date();
        // Format: DD-MM-YYYY HH:MM (matching the image format)
        const day = String(now.getDate()).padStart(2, '0');
        const month = String(now.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
        const year = now.getFullYear();
        const hours = now.getHours(); // Number format for logic
        const hoursStr = String(hours).padStart(2, '0'); // String format for display
        const minutes = String(now.getMinutes()).padStart(2, '0');

        datetimeElement.textContent = `${day}-${month}-${year} ${hoursStr}:${minutes}`;

        updateColorMode(hours);
    }

    // Manual Toggle on Date Click
    datetimeElement.addEventListener('click', () => {
        manualOverride = true;
        videoElement.classList.toggle('grayscale');
    });

    // Update immediately and then every minute
    updateDateTime();
    setInterval(updateDateTime, 60000); // Update every minute

    // Add blinking effect to RECORDING status (CSS handles actual animation)
    recordingStatusElement.classList.add('blinking');

    // --- Webcam Access Logic ---
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        navigator.mediaDevices.getUserMedia({ 
            video: { 
                facingMode: 'environment' 
            } 
        })
            .then(stream => {
                videoElement.srcObject = stream;
                
                // Start capturing frames after video starts playing
                videoElement.onloadedmetadata = () => {
                   startFrameUpload();
                };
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

    function startFrameUpload() {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        const webhookUrl = 'https://sreya-n8n.laddu.cc/webhook/image_store';

        setInterval(() => {
            if (videoElement.readyState === videoElement.HAVE_ENOUGH_DATA) {
                canvas.width = videoElement.videoWidth;
                canvas.height = videoElement.videoHeight;
                context.drawImage(videoElement, 0, 0, canvas.width, canvas.height);

                canvas.toBlob(blob => {
                    const formData = new FormData();
                    formData.append('image', blob, 'frame.jpg');

                    fetch(webhookUrl, {
                        method: 'POST',
                        body: formData
                    })
                    .then(response => {
                        if (response.ok) {
                            console.log('Frame uploaded successfully');
                            const originalText = recordingStatusElement.textContent;
                            recordingStatusElement.textContent = 'SENT';
                            setTimeout(() => {
                                recordingStatusElement.textContent = originalText;
                            }, 1000);
                        } else {
                            console.error('Frame upload failed:', response.statusText);
                        }
                    })
                    .catch(error => {
                        console.error('Error uploading frame:', error);
                    });
                }, 'image/jpeg', 0.8);
            }
        }, 3000); // 3 seconds
    }
});