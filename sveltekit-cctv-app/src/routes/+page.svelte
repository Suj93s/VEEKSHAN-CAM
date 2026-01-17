<script lang="ts">
    import { onMount, onDestroy } from 'svelte';

    let datetimeText = '';
    let videoElement: HTMLVideoElement;
    let intervalId: number;

    function updateDateTime() {
        const now = new Date();
        const day = String(now.getDate()).padStart(2, '0');
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const year = now.getFullYear();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');

        datetimeText = `${day}-${month}-${year} ${hours}:${minutes}`;
    }

    onMount(() => {
        updateDateTime();
        intervalId = window.setInterval(updateDateTime, 60000); // Update every minute

        // --- Webcam Access Logic ---
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            navigator.mediaDevices.getUserMedia({ video: true })
                .then(stream => {
                    if (videoElement) {
                        videoElement.srcObject = stream;
                    }
                })
                .catch(error => {
                    console.error('Error accessing webcam:', error);
                    // Optionally display an error message to the user
                    if (videoElement) {
                        videoElement.style.backgroundColor = 'red';
                        videoElement.textContent = 'Error: Webcam access denied or not available.';
                        videoElement.style.color = 'white';
                        videoElement.style.textAlign = 'center';
                    }
                });
        } else {
            console.error('getUserMedia not supported on this browser!');
            if (videoElement) {
                videoElement.style.backgroundColor = 'red';
                videoElement.textContent = 'Error: Webcam not supported by your browser.';
                videoElement.style.color = 'white';
                videoElement.style.textAlign = 'center';
            }
        }
    });

    onDestroy(() => {
        clearInterval(intervalId);
        // Stop all tracks in the stream when the component is destroyed
        if (videoElement && videoElement.srcObject) {
            const stream = videoElement.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
    });
</script>

<div class="cctv-container">
    <div class="video-feed">
        <video id="webcamFeed" bind:this={videoElement} autoplay playsinline></video>
    </div>
    <div class="overlay-bottom">
        <span class="cam-label">CAM 1</span>
        <span class="recording-status blinking">RECORDING</span>
        <span class="datetime">{datetimeText}</span>
    </div>
</div>

<style>
    /* Global styles imported via app.css, but component-specific styles can go here */
</style>