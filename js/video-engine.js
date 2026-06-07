/**
 * PixelForge - Video Processing Engine
 * Core video loading, playback, rendering and export functionality
 */

'use strict';

const VideoEngine = (() => {
    // State
    let video = null;
    let canvas = null;
    let ctx = null;
    let offscreenCanvas = null;
    let offscreenCtx = null;
    let animFrameId = null;
    let isPlaying = false;
    let isLoaded = false;

    // Trim points (in seconds)
    let trimStart = 0;
    let trimEnd = 0;

    // Playback volume
    let volume = 1;

    // Mixin for events
    const emitter = PixelUtils.createEventEmitter();

    /**
     * Initialize the video engine with canvas element
     * @param {HTMLCanvasElement} canvasEl
     */
    function init(canvasEl) {
        canvas = canvasEl;
        ctx = canvas.getContext('2d');

        // Create offscreen canvas for frame processing
        offscreenCanvas = document.createElement('canvas');
        offscreenCtx = offscreenCanvas.getContext('2d');

        // Create hidden video element
        video = document.createElement('video');
        video.preload = 'auto';
        video.playsInline = true;
        video.crossOrigin = 'anonymous';
        video.volume = volume;

        video.addEventListener('loadedmetadata', onMetadataLoaded);
        video.addEventListener('ended', onPlaybackEnded);
        video.addEventListener('error', onVideoError);
        video.addEventListener('timeupdate', onTimeUpdate);
        video.addEventListener('seeked', onSeeked);
    }

    /**
     * Load a video file
     * @param {File} file
     * @returns {Promise<void>}
     */
    function loadFile(file) {
        return new Promise((resolve, reject) => {
            if (!PixelUtils.isSupportedVideo(file.type)) {
                reject(new Error(`Unsupported video format: ${file.type}`));
                return;
            }

            stop();
            isLoaded = false;

            const url = URL.createObjectURL(file);
            video.src = url;
            video.load();

            video.onloadeddata = () => {
                isLoaded = true;
                trimStart = 0;
                trimEnd = video.duration;
                resizeCanvas();
                renderFrame(video.currentTime);
                emitter.emit('loaded', {
                    duration: video.duration,
                    width: video.videoWidth,
                    height: video.videoHeight,
                    name: file.name,
                    size: file.size
                });
                resolve();
            };

            video.onerror = () => {
                reject(new Error('Failed to load video file'));
            };
        });
    }

    /**
     * Resize canvas to match video dimensions (capped for performance)
     */
    function resizeCanvas() {
        if (!video || !video.videoWidth || !video.videoHeight) return;

        // Cap resolution for performance
        const maxDim = 1280;
        let w = video.videoWidth;
        let h = video.videoHeight;

        if (w > maxDim || h > maxDim) {
            const scale = maxDim / Math.max(w, h);
            w = Math.round(w * scale);
            h = Math.round(h * scale);
        }

        canvas.width = w;
        canvas.height = h;
        offscreenCanvas.width = w;
        offscreenCanvas.height = h;
    }

    /**
     * Render a single frame at the given time
     * @param {number} time - Time in seconds
     */
    function renderFrame(time) {
        if (!isLoaded || !video) return;

        // Clamp time to trim range
        time = PixelUtils.clamp(time, trimStart, trimEnd);
        video.currentTime = time;
    }

    /**
     * Draw the current video frame to canvas with effects
     */
    function drawFrame() {
        if (!isLoaded || !video || !canvas) return;

        const w = canvas.width;
        const h = canvas.height;

        // Clear canvas
        ctx.clearRect(0, 0, w, h);

        // Apply filters to context
        PixelFilters.applyToContext(ctx);

        // Draw video frame
        ctx.drawImage(video, 0, 0, w, h);

        // Reset filter for subsequent drawing
        ctx.filter = 'none';

        // Draw text overlays
        if (typeof TextOverlay !== 'undefined') {
            TextOverlay.render(ctx, w, h);
        }
    }

    /**
     * Start playback
     */
    function play() {
        if (!isLoaded) return;

        // If at end, restart from trim start
        if (video.currentTime >= trimEnd || video.currentTime < trimStart) {
            video.currentTime = trimStart;
        }

        isPlaying = true;
        video.play().catch(err => {
            console.error('Playback failed:', err);
            isPlaying = false;
        });
        startRenderLoop();
        emitter.emit('play');
    }

    /**
     * Pause playback
     */
    function pause() {
        if (!isLoaded) return;
        isPlaying = false;
        video.pause();
        stopRenderLoop();
        emitter.emit('pause');
    }

    /**
     * Toggle play/pause
     */
    function togglePlay() {
        if (isPlaying) {
            pause();
        } else {
            play();
        }
    }

    /**
     * Stop playback and reset to trim start
     */
    function stop() {
        pause();
        if (video) {
            video.currentTime = trimStart;
        }
        drawFrame();
        emitter.emit('stop');
    }

    /**
     * Start the render loop
     */
    function startRenderLoop() {
        stopRenderLoop();

        function loop() {
            if (!isPlaying) return;

            // Check if we've passed trim end
            if (video.currentTime >= trimEnd) {
                pause();
                video.currentTime = trimStart;
                drawFrame();
                emitter.emit('ended');
                return;
            }

            drawFrame();
            animFrameId = requestAnimationFrame(loop);
        }

        animFrameId = requestAnimationFrame(loop);
    }

    /**
     * Stop the render loop
     */
    function stopRenderLoop() {
        if (animFrameId) {
            cancelAnimationFrame(animFrameId);
            animFrameId = null;
        }
    }

    /**
     * Seek to a specific time
     * @param {number} time - Time in seconds
     */
    function seek(time) {
        if (!isLoaded) return;
        time = PixelUtils.clamp(time, trimStart, trimEnd);
        video.currentTime = time;
        // drawFrame will be called automatically by the onSeeked handler
    }

    /**
     * Set trim start point
     * @param {number} time
     */
    function setTrimStart(time) {
        if (!isLoaded) return;
        trimStart = PixelUtils.clamp(time, 0, trimEnd - 0.1);
        emitter.emit('trimChanged', { start: trimStart, end: trimEnd });
    }

    /**
     * Set trim end point
     * @param {number} time
     */
    function setTrimEnd(time) {
        if (!isLoaded) return;
        trimEnd = PixelUtils.clamp(time, trimStart + 0.1, video.duration);
        emitter.emit('trimChanged', { start: trimStart, end: trimEnd });
    }

    /**
     * Set playback volume
     * @param {number} vol - 0 to 1
     */
    function setVolume(vol) {
        volume = PixelUtils.clamp(vol, 0, 1);
        if (video) video.volume = volume;
    }

    /**
     * Get current playback time
     * @returns {number}
     */
    function getCurrentTime() {
        return video ? video.currentTime : 0;
    }

    /**
     * Get video duration
     * @returns {number}
     */
    function getDuration() {
        return video ? video.duration : 0;
    }

    /**
     * Get trim range
     * @returns {{start: number, end: number}}
     */
    function getTrimRange() {
        return { start: trimStart, end: trimEnd };
    }

    /**
     * Get video element reference (for audio extraction etc.)
     * @returns {HTMLVideoElement}
     */
    function getVideoElement() {
        return video;
    }

    /**
     * Get canvas element reference
     * @returns {HTMLCanvasElement}
     */
    function getCanvas() {
        return canvas;
    }

    /**
     * Get canvas context
     * @returns {CanvasRenderingContext2D}
     */
    function getContext() {
        return ctx;
    }

    /**
     * Check if video is loaded
     * @returns {boolean}
     */
    function loaded() {
        return isLoaded;
    }

    /**
     * Check if currently playing
     * @returns {boolean}
     */
    function playing() {
        return isPlaying;
    }

    /**
     * Get video info
     * @returns {Object}
     */
    function getVideoInfo() {
        if (!isLoaded || !video) return null;
        return {
            width: video.videoWidth,
            height: video.videoHeight,
            duration: video.duration,
            trimStart,
            trimEnd,
            trimDuration: trimEnd - trimStart
        };
    }

    /**
     * Capture a single frame as canvas/image data
     * @param {number} time - Optional time to seek to first
     * @returns {Promise<HTMLCanvasElement>}
     */
    async function captureFrame(time) {
        if (!isLoaded) throw new Error('No video loaded');

        if (time !== undefined) {
            return new Promise((resolve) => {
                video.onseeked = () => {
                    const frameCanvas = document.createElement('canvas');
                    frameCanvas.width = canvas.width;
                    frameCanvas.height = canvas.height;
                    const frameCtx = frameCanvas.getContext('2d');

                    PixelFilters.applyToContext(frameCtx);
                    frameCtx.drawImage(video, 0, 0, frameCanvas.width, frameCanvas.height);
                    frameCtx.filter = 'none';

                    if (typeof TextOverlay !== 'undefined') {
                        TextOverlay.render(frameCtx, frameCanvas.width, frameCanvas.height);
                    }

                    resolve(frameCanvas);
                };
                video.currentTime = PixelUtils.clamp(time, trimStart, trimEnd);
            });
        }

        // Capture current frame
        const frameCanvas = document.createElement('canvas');
        frameCanvas.width = canvas.width;
        frameCanvas.height = canvas.height;
        const frameCtx = frameCanvas.getContext('2d');
        frameCtx.drawImage(canvas, 0, 0);
        return frameCanvas;
    }

    // Event handlers
    function onMetadataLoaded() {
        // Additional metadata processing if needed
    }

    function onPlaybackEnded() {
        pause();
        video.currentTime = trimStart;
        drawFrame();
        emitter.emit('ended');
    }

    function onVideoError(e) {
        console.error('Video error:', e);
        emitter.emit('error', { message: 'Video playback error' });
    }

    function onTimeUpdate() {
        emitter.emit('timeupdate', {
            currentTime: video.currentTime,
            duration: video.duration
        });
    }

    function onSeeked() {
        // Auto-draw frame after seek completes
        drawFrame();
    }

    // Expose event methods
    return Object.assign(emitter, {
        init,
        loadFile,
        play,
        pause,
        togglePlay,
        stop,
        seek,
        setTrimStart,
        setTrimEnd,
        setVolume,
        getCurrentTime,
        getDuration,
        getTrimRange,
        getVideoElement,
        getCanvas,
        getContext,
        loaded,
        playing,
        getVideoInfo,
        captureFrame,
        drawFrame
    });
})();
