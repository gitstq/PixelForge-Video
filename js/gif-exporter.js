/**
 * PixelForge - GIF Exporter
 * Captures video frames and encodes them into an animated GIF
 * Uses a pure JavaScript GIF encoder (LZW-based) with no external dependencies
 */

'use strict';

const GIFExporter = (() => {
    // Event emitter
    const emitter = PixelUtils.createEventEmitter();

    /**
     * Export a video segment as animated GIF
     * @param {Object} options
     * @param {HTMLVideoElement} options.video - Source video element
     * @param {number} options.startTime - Start time in seconds
     * @param {number} options.endTime - End time in seconds
     * @param {number} options.fps - Frames per second (default: 10)
     * @param {number} options.width - Output width (default: video width, max 640)
     * @param {number} options.height - Output height (default: video height, max 480)
     * @param {number} options.quality - Quality 1-20, lower is better (default: 10)
     * @param {Function} options.onProgress - Progress callback (0-100)
     * @param {Function} options.renderOverlay - Optional function to render overlays on each frame
     * @returns {Promise<Blob>}
     */
    async function exportGIF(options) {
        const {
            video,
            startTime = 0,
            endTime,
            fps = 10,
            width,
            height,
            quality = 10,
            onProgress,
            renderOverlay
        } = options;

        if (!video || !video.src) {
            throw new Error('No video loaded');
        }

        const duration = endTime - startTime;
        if (duration <= 0) {
            throw new Error('Invalid time range');
        }

        // Determine output dimensions (cap for reasonable GIF size)
        const maxDim = 480;
        let w = width || video.videoWidth;
        let h = height || video.videoHeight;

        if (w > maxDim || h > maxDim) {
            const scale = maxDim / Math.max(w, h);
            w = Math.round(w * scale);
            h = Math.round(h * scale);
        }

        // Ensure even dimensions
        w = w % 2 === 0 ? w : w - 1;
        h = h % 2 === 0 ? h : h - 1;

        const frameDelay = Math.round(100 / fps); // In 1/100th of a second (GIF native unit)
        const totalFrames = Math.ceil(duration * fps);

        // Create offscreen canvas for frame capture
        const captureCanvas = document.createElement('canvas');
        captureCanvas.width = w;
        captureCanvas.height = h;
        const captureCtx = captureCanvas.getContext('2d', { willReadFrequently: true });

        // Create GIF encoder
        const encoder = new GIFEncoder(w, h, { quality });
        encoder.start();

        // Capture frames
        const frameInterval = 1 / fps;

        for (let i = 0; i < totalFrames; i++) {
            const time = startTime + i * frameInterval;
            if (time > endTime) break;

            // Seek to frame time
            await seekToTime(video, time);

            // Draw frame
            captureCtx.clearRect(0, 0, w, h);
            captureCtx.drawImage(video, 0, 0, w, h);

            // Apply overlays if provided
            if (renderOverlay) {
                renderOverlay(captureCtx, w, h);
            }

            // Add frame to encoder
            const imageData = captureCtx.getImageData(0, 0, w, h);
            encoder.addFrame(imageData, { delay: frameDelay });

            // Report progress
            const progress = Math.round(((i + 1) / totalFrames) * 100);
            if (onProgress) onProgress(progress);
            emitter.emit('progress', progress);
        }

        // Finish encoding
        encoder.finish();
        const blob = encoder.toBlob();

        emitter.emit('complete', blob);
        return blob;
    }

    /**
     * Seek video to a specific time and wait for the seek to complete
     * @param {HTMLVideoElement} video
     * @param {number} time
     * @returns {Promise<void>}
     */
    function seekToTime(video, time) {
        return new Promise((resolve) => {
            const onSeeked = () => {
                video.removeEventListener('seeked', onSeeked);
                // Small delay to ensure frame is rendered
                setTimeout(resolve, 20);
            };
            video.addEventListener('seeked', onSeeked);
            video.currentTime = time;
        });
    }

    return Object.assign(emitter, {
        exportGIF
    });
});


// ============================================================================
// Pure JavaScript GIF Encoder (LZW-based)
// ============================================================================

class GIFEncoder {
    constructor(width, height, options = {}) {
        this.width = width;
        this.height = height;
        this.quality = options.quality || 10;

        // Output buffer
        this.output = [];

        // Color palette (simple median cut or quantization)
        this.palette = null;
        this.paletteSize = 256;

        // Transparent color index (-1 = none)
        this.transparent = -1;

        // Frame data
        this.frames = [];
        this.currentFrame = null;

        // LZW minimum code size
        this.lzwMinCodeSize = 8;

        // State
        this.started = false;
        this.finished = false;
    }

    /**
     * Start encoding
     */
    start() {
        this.started = true;
        this.finished = false;
        this.frames = [];

        // Write GIF header
        this._writeString('GIF89a');

        // Write Logical Screen Descriptor
        this._writeShort(this.width);   // Width
        this._writeShort(this.height);  // Height

        // Packed field: Global Color Table Flag = 1, Color Resolution = 7, Sort = 0, Size = 7
        this._writeByte(0xF7);

        this._writeByte(0);  // Background color index
        this._writeByte(0);  // Pixel aspect ratio

        // Global Color Table (256 RGB entries = 768 bytes)
        // We'll write a simple 6x6x6 color cube (216 colors) + 40 grays
        this._writeGlobalColorTable();
    }

    /**
     * Write a simple global color table (6x6x6 color cube)
     */
    _writeGlobalColorTable() {
        this.palette = new Array(256);

        // 6x6x6 color cube (216 colors)
        let idx = 0;
        for (let r = 0; r < 6; r++) {
            for (let g = 0; g < 6; g++) {
                for (let b = 0; b < 6; b++) {
                    this.palette[idx] = [
                        Math.round(r * 255 / 5),
                        Math.round(g * 255 / 5),
                        Math.round(b * 255 / 5)
                    ];
                    this._writeByte(this.palette[idx][0]);
                    this._writeByte(this.palette[idx][1]);
                    this._writeByte(this.palette[idx][2]);
                    idx++;
                }
            }
        }

        // Additional grayscale steps (40 colors)
        for (let i = 0; i < 40; i++) {
            const gray = Math.round(i * 255 / 39);
            this.palette[idx] = [gray, gray, gray];
            this._writeByte(gray);
            this._writeByte(gray);
            this._writeByte(gray);
            idx++;
        }
    }

    /**
     * Find the nearest palette color for an RGB value
     * @param {number} r
     * @param {number} g
     * @param {number} b
     * @returns {number} Palette index
     */
    _findNearestColor(r, g, b) {
        let minDist = Infinity;
        let bestIdx = 0;

        for (let i = 0; i < 256; i++) {
            const pr = this.palette[i][0];
            const pg = this.palette[i][1];
            const pb = this.palette[i][2];
            const dist = (r - pr) * (r - pr) + (g - pg) * (g - pg) + (b - pb) * (b - pb);
            if (dist < minDist) {
                minDist = dist;
                bestIdx = i;
            }
        }

        return bestIdx;
    }

    /**
     * Add a frame from ImageData
     * @param {ImageData} imageData
     * @param {Object} options - { delay: ms, transparent: index }
     */
    addFrame(imageData, options = {}) {
        if (!this.started || this.finished) return;

        const delay = options.delay || 100; // Default 100ms

        // Convert pixel data to palette indices
        const pixels = new Uint8Array(this.width * this.height);
        const data = imageData.data;

        for (let i = 0; i < pixels.length; i++) {
            const offset = i * 4;
            const r = data[offset];
            const g = data[offset + 1];
            const b = data[offset + 2];
            pixels[i] = this._findNearestColor(r, g, b);
        }

        // Write Graphics Control Extension (for delay)
        this._writeByte(0x21);    // Extension Introducer
        this._writeByte(0xF9);    // Graphic Control Label
        this._writeByte(4);       // Block Size
        this._writeByte(0x00);    // Packed (no transparency, no disposal)
        this._writeShort(delay); // Delay Time (in 1/100th of a second)
        this._writeByte(0);       // Transparent Color Index
        this._writeByte(0);       // Block Terminator

        // Write Image Descriptor
        this._writeByte(0x2C);    // Image Separator
        this._writeShort(0);      // Left position
        this._writeShort(0);      // Top position
        this._writeShort(this.width);  // Width
        this._writeShort(this.height); // Height
        this._writeByte(0);       // Packed (no local color table)

        // Write LZW compressed pixel data
        this._writeLZW(pixels, this.lzwMinCodeSize);
    }

    /**
     * Write LZW compressed data
     * @param {Uint8Array} pixels - Pixel indices
     * @param {number} minCodeSize - Minimum code size
     */
    _writeLZW(pixels, minCodeSize) {
        const clearCode = 1 << minCodeSize;
        const eofCode = clearCode + 1;

        // Initialize LZW encoder
        let codeSize = minCodeSize + 1;
        let nextCode = eofCode + 1;
        const maxCode = 4096;

        // String table (code table)
        let table = {};
        let tableSize = 0;

        function initTable() {
            table = {};
            for (let i = 0; i < clearCode; i++) {
                table[String.fromCharCode(i)] = i;
            }
            nextCode = eofCode + 1;
            codeSize = minCodeSize + 1;
            tableSize = nextCode;
        }

        initTable();

        // Bit buffer
        let buffer = 0;
        let bufferLength = 0;
        const outputBytes = [];

        function writeBits(code, size) {
            buffer |= (code << bufferLength);
            bufferLength += size;
            while (bufferLength >= 8) {
                outputBytes.push(buffer & 0xFF);
                buffer >>= 8;
                bufferLength -= 8;
            }
        }

        function flushBits() {
            if (bufferLength > 0) {
                outputBytes.push(buffer & 0xFF);
                buffer = 0;
                bufferLength = 0;
            }
        }

        // Write initial clear code
        writeBits(clearCode, codeSize);

        // LZW encoding
        let current = String.fromCharCode(pixels[0]);

        for (let i = 1; i < pixels.length; i++) {
            const next = String.fromCharCode(pixels[i]);
            const combined = current + next;

            if (table[combined] !== undefined) {
                current = combined;
            } else {
                // Output code for current string
                writeBits(table[current], codeSize);

                // Add new entry to table
                if (nextCode < maxCode) {
                    table[combined] = nextCode++;
                    if (nextCode > (1 << codeSize) && codeSize < 12) {
                        codeSize++;
                    }
                } else {
                    // Table full, reset
                    writeBits(clearCode, codeSize);
                    initTable();
                }

                current = next;
            }
        }

        // Output remaining code
        writeBits(table[current], codeSize);

        // Write EOF code
        writeBits(eofCode, codeSize);

        // Flush remaining bits
        flushBits();

        // Write as GIF sub-blocks (max 255 bytes each)
        this._writeByte(minCodeSize); // LZW Minimum Code Size

        let offset = 0;
        while (offset < outputBytes.length) {
            const chunkSize = Math.min(255, outputBytes.length - offset);
            this._writeByte(chunkSize);
            for (let i = 0; i < chunkSize; i++) {
                this._writeByte(outputBytes[offset++]);
            }
        }

        this._writeByte(0); // Block terminator
    }

    /**
     * Finish encoding and write trailer
     */
    finish() {
        if (!this.started) return;
        this.finished = true;

        // Write GIF trailer
        this._writeByte(0x3B); // Trailer
    }

    /**
     * Convert output buffer to Blob
     * @returns {Blob}
     */
    toBlob() {
        return new Blob([new Uint8Array(this.output)], { type: 'image/gif' });
    }

    /**
     * Get output as base64 data URL
     * @returns {string}
     */
    toDataURL() {
        const blob = this.toBlob();
        return URL.createObjectURL(blob);
    }

    // Low-level write methods
    _writeByte(val) {
        this.output.push(val & 0xFF);
    }

    _writeShort(val) {
        this.output.push(val & 0xFF);
        this.output.push((val >> 8) & 0xFF);
    }

    _writeString(str) {
        for (let i = 0; i < str.length; i++) {
            this._writeByte(str.charCodeAt(i));
        }
    }
}
