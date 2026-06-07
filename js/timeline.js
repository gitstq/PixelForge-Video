/**
 * PixelForge - Timeline Component
 * Visual timeline for video trimming and navigation
 */

'use strict';

const Timeline = (() => {
    // DOM references
    let container = null;
    let trackEl = null;
    let playheadEl = null;
    let trimStartHandle = null;
    let trimEndHandle = null;
    let trimRegionEl = null;
    let timeDisplay = null;

    // State
    let isDragging = false;
    let dragType = null; // 'playhead' | 'trimStart' | 'trimEnd'
    let duration = 0;
    let trimStart = 0;
    let trimEnd = 0;
    let currentTime = 0;

    // Pixels per second (calculated dynamically)
    let pxPerSec = 100;

    // Event emitter
    const emitter = PixelUtils.createEventEmitter();

    /**
     * Initialize the timeline component
     * @param {HTMLElement} el - The timeline container element
     */
    function init(el) {
        container = el;
        trackEl = container.querySelector('.timeline-track');
        playheadEl = container.querySelector('.timeline-playhead');
        trimStartHandle = container.querySelector('.trim-handle-start');
        trimEndHandle = container.querySelector('.trim-handle-end');
        trimRegionEl = container.querySelector('.trim-region');
        timeDisplay = container.querySelector('.timeline-time-display');

        // Mouse/touch events
        trackEl.addEventListener('mousedown', onTrackMouseDown);
        trimStartHandle.addEventListener('mousedown', onTrimStartMouseDown);
        trimEndHandle.addEventListener('mousedown', onTrimEndMouseDown);

        // Touch support
        trackEl.addEventListener('touchstart', onTouchStart, { passive: false });
        trimStartHandle.addEventListener('touchstart', onTouchStart, { passive: false });
        trimEndHandle.addEventListener('touchstart', onTouchStart, { passive: false });

        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
        document.addEventListener('touchmove', onTouchMove, { passive: false });
        document.addEventListener('touchend', onTouchEnd);

        // Click on time display to input time
        if (timeDisplay) {
            timeDisplay.addEventListener('dblclick', onTimeDisplayDblClick);
        }
    }

    /**
     * Set the video duration and reset timeline
     * @param {number} dur - Duration in seconds
     */
    function setDuration(dur) {
        duration = dur;
        trimStart = 0;
        trimEnd = dur;
        currentTime = 0;

        // Calculate pixels per second based on container width
        recalcScale();
        updateVisuals();
    }

    /**
     * Recalculate scale factor
     */
    function recalcScale() {
        if (!trackEl || duration <= 0) return;
        const trackWidth = trackEl.offsetWidth;
        pxPerSec = trackWidth / duration;
    }

    /**
     * Update all visual elements
     */
    function updateVisuals() {
        if (!trackEl) return;

        const trackWidth = trackEl.offsetWidth;

        // Playhead position
        const playheadPos = (currentTime / duration) * trackWidth;
        playheadEl.style.left = `${playheadPos}px`;

        // Trim handles
        const trimStartPos = (trimStart / duration) * trackWidth;
        const trimEndPos = (trimEnd / duration) * trackWidth;

        trimStartHandle.style.left = `${trimStartPos}px`;
        trimEndHandle.style.left = `${trimEndPos}px`;

        // Trim region (highlighted area)
        trimRegionEl.style.left = `${trimStartPos}px`;
        trimRegionEl.style.width = `${trimEndPos - trimStartPos}px`;

        // Time display
        if (timeDisplay) {
            timeDisplay.textContent = `${PixelUtils.formatTime(currentTime)} / ${PixelUtils.formatTime(duration)}`;
        }
    }

    /**
     * Update current time (from video playback)
     * @param {number} time
     */
    function updateTime(time) {
        currentTime = time;
        if (!isDragging) {
            updateVisuals();
        }
    }

    /**
     * Convert pixel position to time
     * @param {number} px
     * @returns {number}
     */
    function pxToTime(px) {
        if (!trackEl || duration <= 0) return 0;
        const trackRect = trackEl.getBoundingClientRect();
        const relX = px - trackRect.left;
        return PixelUtils.clamp(relX / pxPerSec, 0, duration);
    }

    // Event handlers
    function onTrackMouseDown(e) {
        e.preventDefault();
        isDragging = true;
        dragType = 'playhead';
        const time = pxToTime(e.clientX);
        currentTime = PixelUtils.clamp(time, trimStart, trimEnd);
        updateVisuals();
        emitter.emit('seek', currentTime);
    }

    function onTrimStartMouseDown(e) {
        e.preventDefault();
        e.stopPropagation();
        isDragging = true;
        dragType = 'trimStart';
    }

    function onTrimEndMouseDown(e) {
        e.preventDefault();
        e.stopPropagation();
        isDragging = true;
        dragType = 'trimEnd';
    }

    function onMouseMove(e) {
        if (!isDragging) return;
        const time = pxToTime(e.clientX);

        switch (dragType) {
            case 'playhead':
                currentTime = PixelUtils.clamp(time, trimStart, trimEnd);
                emitter.emit('seek', currentTime);
                break;
            case 'trimStart':
                trimStart = PixelUtils.clamp(time, 0, trimEnd - 0.1);
                emitter.emit('trimChanged', { start: trimStart, end: trimEnd });
                break;
            case 'trimEnd':
                trimEnd = PixelUtils.clamp(time, trimStart + 0.1, duration);
                emitter.emit('trimChanged', { start: trimStart, end: trimEnd });
                break;
        }

        updateVisuals();
    }

    function onMouseUp() {
        isDragging = false;
        dragType = null;
    }

    // Touch event handlers
    function onTouchStart(e) {
        e.preventDefault();
        const touch = e.touches[0];
        isDragging = true;

        if (e.target === trimStartHandle) {
            dragType = 'trimStart';
        } else if (e.target === trimEndHandle) {
            dragType = 'trimEnd';
        } else {
            dragType = 'playhead';
            const time = pxToTime(touch.clientX);
            currentTime = PixelUtils.clamp(time, trimStart, trimEnd);
            emitter.emit('seek', currentTime);
        }
        updateVisuals();
    }

    function onTouchMove(e) {
        if (!isDragging) return;
        e.preventDefault();
        const touch = e.touches[0];
        const time = pxToTime(touch.clientX);

        switch (dragType) {
            case 'playhead':
                currentTime = PixelUtils.clamp(time, trimStart, trimEnd);
                emitter.emit('seek', currentTime);
                break;
            case 'trimStart':
                trimStart = PixelUtils.clamp(time, 0, trimEnd - 0.1);
                emitter.emit('trimChanged', { start: trimStart, end: trimEnd });
                break;
            case 'trimEnd':
                trimEnd = PixelUtils.clamp(time, trimStart + 0.1, duration);
                emitter.emit('trimChanged', { start: trimStart, end: trimEnd });
                break;
        }

        updateVisuals();
    }

    function onTouchEnd() {
        isDragging = false;
        dragType = null;
    }

    function onTimeDisplayDblClick() {
        const input = prompt('Enter time in seconds:', currentTime.toFixed(2));
        if (input !== null && !isNaN(parseFloat(input))) {
            const time = parseFloat(input);
            currentTime = PixelUtils.clamp(time, 0, duration);
            emitter.emit('seek', currentTime);
            updateVisuals();
        }
    }

    /**
     * Set trim range programmatically
     * @param {number} start
     * @param {number} end
     */
    function setTrim(start, end) {
        trimStart = start;
        trimEnd = end;
        updateVisuals();
    }

    /**
     * Get trim range
     * @returns {{start: number, end: number}}
     */
    function getTrim() {
        return { start: trimStart, end: trimEnd };
    }

    /**
     * Handle window resize
     */
    function onResize() {
        recalcScale();
        updateVisuals();
    }

    return Object.assign(emitter, {
        init,
        setDuration,
        updateTime,
        setTrim,
        getTrim,
        onResize,
        updateVisuals
    });
})();
