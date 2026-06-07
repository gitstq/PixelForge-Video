/**
 * PixelForge - Utility Functions
 * Common helper functions used across the application
 */

'use strict';

const PixelUtils = (() => {
    /**
     * Format seconds to MM:SS.ms display
     * @param {number} seconds
     * @returns {string}
     */
    function formatTime(seconds) {
        if (!isFinite(seconds) || seconds < 0) seconds = 0;
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        const ms = Math.floor((seconds % 1) * 100);
        return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(ms).padStart(2, '0')}`;
    }

    /**
     * Format seconds to HH:MM:SS for longer durations
     * @param {number} seconds
     * @returns {string}
     */
    function formatTimeLong(seconds) {
        if (!isFinite(seconds) || seconds < 0) seconds = 0;
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = Math.floor(seconds % 60);
        if (hrs > 0) {
            return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
        }
        return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }

    /**
     * Clamp a value between min and max
     * @param {number} value
     * @param {number} min
     * @param {number} max
     * @returns {number}
     */
    function clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    }

    /**
     * Linear interpolation
     * @param {number} a - Start value
     * @param {number} b - End value
     * @param {number} t - Interpolation factor (0-1)
     * @returns {number}
     */
    function lerp(a, b, t) {
        return a + (b - a) * clamp(t, 0, 1);
    }

    /**
     * Generate a unique ID
     * @returns {string}
     */
    function generateId() {
        return 'pf_' + Date.now().toString(36) + '_' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * Convert a data URL to a Blob
     * @param {string} dataURL
     * @returns {Blob}
     */
    function dataURLtoBlob(dataURL) {
        const parts = dataURL.split(',');
        const mime = parts[0].match(/:(.*?);/)[1];
        const bstr = atob(parts[1]);
        let n = bstr.length;
        const u8arr = new Uint8Array(n);
        while (n--) {
            u8arr[n] = bstr.charCodeAt(n);
        }
        return new Blob([u8arr], { type: mime });
    }

    /**
     * Trigger a file download from a Blob
     * @param {Blob} blob
     * @param {string} filename
     */
    function downloadBlob(blob, filename) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }, 100);
    }

    /**
     * Create an event emitter mixin
     * @returns {Object}
     */
    function createEventEmitter() {
        const listeners = {};

        return {
            on(event, callback) {
                if (!listeners[event]) {
                    listeners[event] = [];
                }
                listeners[event].push(callback);
                return this;
            },

            off(event, callback) {
                if (!listeners[event]) return this;
                if (callback) {
                    listeners[event] = listeners[event].filter(cb => cb !== callback);
                } else {
                    delete listeners[event];
                }
                return this;
            },

            emit(event, ...args) {
                if (!listeners[event]) return this;
                listeners[event].forEach(cb => {
                    try {
                        cb(...args);
                    } catch (err) {
                        console.error(`Error in event handler for "${event}":`, err);
                    }
                });
                return this;
            }
        };
    }

    /**
     * Debounce a function
     * @param {Function} fn
     * @param {number} delay
     * @returns {Function}
     */
    function debounce(fn, delay = 100) {
        let timer;
        return function (...args) {
            clearTimeout(timer);
            timer = setTimeout(() => fn.apply(this, args), delay);
        };
    }

    /**
     * Throttle a function
     * @param {Function} fn
     * @param {number} limit
     * @returns {Function}
     */
    function throttle(fn, limit = 100) {
        let inThrottle = false;
        return function (...args) {
            if (!inThrottle) {
                fn.apply(this, args);
                inThrottle = true;
                setTimeout(() => { inThrottle = false; }, limit);
            }
        };
    }

    /**
     * Show a toast notification
     * @param {string} message
     * @param {string} type - 'info' | 'success' | 'error' | 'warning'
     * @param {number} duration - Duration in ms
     */
    function showToast(message, type = 'info', duration = 3000) {
        const container = document.getElementById('toast-container');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        container.appendChild(toast);

        // Trigger animation
        requestAnimationFrame(() => {
            toast.classList.add('toast-visible');
        });

        setTimeout(() => {
            toast.classList.remove('toast-visible');
            toast.classList.add('toast-hiding');
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }, duration);
    }

    /**
     * Check if a file type is a supported video format
     * @param {string} mimeType
     * @returns {boolean}
     */
    function isSupportedVideo(mimeType) {
        return ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime'].includes(mimeType);
    }

    /**
     * Get file extension from filename
     * @param {string} filename
     * @returns {string}
     */
    function getFileExtension(filename) {
        return filename.split('.').pop().toLowerCase();
    }

    /**
     * Calculate aspect ratio label from dimensions
     * @param {number} width
     * @param {number} height
     * @returns {string}
     */
    function getAspectRatioLabel(width, height) {
        const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
        const d = gcd(width, height);
        return `${width / d}:${height / d}`;
    }

    return {
        formatTime,
        formatTimeLong,
        clamp,
        lerp,
        generateId,
        dataURLtoBlob,
        downloadBlob,
        createEventEmitter,
        debounce,
        throttle,
        showToast,
        isSupportedVideo,
        getFileExtension,
        getAspectRatioLabel
    };
})();
