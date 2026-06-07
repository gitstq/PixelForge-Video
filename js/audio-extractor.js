/**
 * PixelForge - Audio Extractor
 * Extracts audio from video files using Web Audio API
 */

'use strict';

const AudioExtractor = (() => {
    /**
     * Extract audio from the loaded video and download as WAV
     * @param {HTMLVideoElement} videoEl
     * @param {number} startTime - Start time in seconds
     * @param {number} endTime - End time in seconds
     * @returns {Promise<void>}
     */
    async function extractAndDownload(videoEl, startTime = 0, endTime = null) {
        if (!videoEl || !videoEl.src) {
            throw new Error('No video loaded');
        }

        const duration = endTime ? endTime - startTime : videoEl.duration - startTime;
        if (duration <= 0) {
            throw new Error('Invalid time range for audio extraction');
        }

        try {
            // Create an audio context
            const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

            // Fetch the video file as an array buffer
            const response = await fetch(videoEl.src);
            const arrayBuffer = await response.arrayBuffer();

            // Decode the audio data
            const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);

            // Calculate sample range
            const sampleRate = audioBuffer.sampleRate;
            const startSample = Math.floor(startTime * sampleRate);
            const endSample = Math.floor((endTime || audioBuffer.duration) * sampleRate);
            const trimmedLength = endSample - startSample;

            // Extract the trimmed audio channel data
            const numberOfChannels = audioBuffer.numberOfChannels;
            const channelData = [];
            for (let ch = 0; ch < numberOfChannels; ch++) {
                const fullData = audioBuffer.getChannelData(ch);
                channelData.push(fullData.slice(startSample, endSample));
            }

            // Encode as WAV
            const wavBlob = encodeWAV(channelData, sampleRate, numberOfChannels);

            // Download
            PixelUtils.downloadBlob(wavBlob, 'pixelforge_audio.wav');

            // Clean up
            audioCtx.close();

            PixelUtils.showToast('Audio extracted successfully!', 'success');
        } catch (err) {
            console.error('Audio extraction failed:', err);
            throw new Error('Audio extraction failed: ' + err.message);
        }
    }

    /**
     * Encode audio data as WAV format
     * @param {Array<Float32Array>} channelData - Array of channel data
     * @param {number} sampleRate
     * @param {number} numChannels
     * @returns {Blob}
     */
    function encodeWAV(channelData, sampleRate, numChannels) {
        const numSamples = channelData[0].length;
        const bitsPerSample = 16;
        const bytesPerSample = bitsPerSample / 8;
        const blockAlign = numChannels * bytesPerSample;
        const byteRate = sampleRate * blockAlign;
        const dataSize = numSamples * blockAlign;
        const headerSize = 44;

        const buffer = new ArrayBuffer(headerSize + dataSize);
        const view = new DataView(buffer);

        // RIFF header
        writeString(view, 0, 'RIFF');
        view.setUint32(4, 36 + dataSize, true);
        writeString(view, 8, 'WAVE');

        // fmt sub-chunk
        writeString(view, 12, 'fmt ');
        view.setUint32(16, 16, true);           // Sub-chunk size
        view.setUint16(20, 1, true);             // PCM format
        view.setUint16(22, numChannels, true);   // Channels
        view.setUint32(24, sampleRate, true);    // Sample rate
        view.setUint32(28, byteRate, true);      // Byte rate
        view.setUint16(32, blockAlign, true);    // Block align
        view.setUint16(34, bitsPerSample, true); // Bits per sample

        // data sub-chunk
        writeString(view, 36, 'data');
        view.setUint32(40, dataSize, true);

        // Write interleaved PCM samples
        let offset = 44;
        for (let i = 0; i < numSamples; i++) {
            for (let ch = 0; ch < numChannels; ch++) {
                const sample = Math.max(-1, Math.min(1, channelData[ch][i]));
                const intSample = sample < 0 ? sample * 0x8000 : sample * 0x7FFF;
                view.setInt16(offset, intSample, true);
                offset += 2;
            }
        }

        return new Blob([buffer], { type: 'audio/wav' });
    }

    /**
     * Write a string to a DataView at a given offset
     * @param {DataView} view
     * @param {number} offset
     * @param {string} str
     */
    function writeString(view, offset, str) {
        for (let i = 0; i < str.length; i++) {
            view.setUint8(offset + i, str.charCodeAt(i));
        }
    }

    /**
     * Check if the browser supports audio extraction
     * @returns {boolean}
     */
    function isSupported() {
        return !!(window.AudioContext || window.webkitAudioContext);
    }

    return {
        extractAndDownload,
        isSupported
    };
})();
