/**
 * PixelForge - Main Application
 * Orchestrates all modules and handles UI interactions
 */

'use strict';

const App = (() => {
    // State
    let isExporting = false;
    let isExportingGIF = false;
    let activePanel = 'filters'; // 'filters' | 'text' | 'export'

    // DOM references
    let dom = {};

    /**
     * Initialize the application
     */
    function init() {
        cacheDOM();
        setupEventListeners();
        setupVideoEngine();
        setupTimeline();
        buildFilterUI();
        buildPresetUI();
        buildTextOverlayUI();
        updateUIState();
        PixelUtils.showToast('PixelForge ready! Drop a video to start editing.', 'info');
    }

    /**
     * Cache all DOM references
     */
    function cacheDOM() {
        dom = {
            // Import area
            importArea: document.getElementById('import-area'),
            fileInput: document.getElementById('file-input'),

            // Preview
            previewCanvas: document.getElementById('preview-canvas'),
            playBtn: document.getElementById('play-btn'),
            stopBtn: document.getElementById('stop-btn'),
            volumeSlider: document.getElementById('volume-slider'),

            // Timeline
            timeline: document.getElementById('timeline'),

            // Panels
            panelFilters: document.getElementById('panel-filters'),
            panelText: document.getElementById('panel-text'),
            panelExport: document.getElementById('panel-export'),

            // Panel tabs
            tabFilters: document.getElementById('tab-filters'),
            tabText: document.getElementById('tab-text'),
            tabExport: document.getElementById('tab-export'),

            // Filter controls
            filterControls: document.getElementById('filter-controls'),
            presetContainer: document.getElementById('preset-container'),
            resetFiltersBtn: document.getElementById('reset-filters-btn'),

            // Text overlay controls
            textInput: document.getElementById('text-input'),
            textFontSize: document.getElementById('text-font-size'),
            textColor: document.getElementById('text-color'),
            textStrokeColor: document.getElementById('text-stroke-color'),
            textX: document.getElementById('text-x'),
            textY: document.getElementById('text-y'),
            textBold: document.getElementById('text-bold'),
            textItalic: document.getElementById('text-italic'),
            textShadow: document.getElementById('text-shadow'),
            textOpacity: document.getElementById('text-opacity'),
            addTextBtn: document.getElementById('add-text-btn'),
            textOverlaysList: document.getElementById('text-overlays-list'),

            // Export controls
            exportVideoBtn: document.getElementById('export-video-btn'),
            exportGifBtn: document.getElementById('export-gif-btn'),
            extractAudioBtn: document.getElementById('extract-audio-btn'),
            gifFps: document.getElementById('gif-fps'),
            gifWidth: document.getElementById('gif-width'),
            gifQuality: document.getElementById('gif-quality'),

            // Progress
            exportProgress: document.getElementById('export-progress'),
            progressFill: document.getElementById('progress-fill'),
            progressText: document.getElementById('progress-text'),

            // Info
            videoInfo: document.getElementById('video-info'),

            // Editor (shown after video load)
            editorContainer: document.getElementById('editor-container'),
            importScreen: document.getElementById('import-screen')
        };
    }

    /**
     * Setup all event listeners
     */
    function setupEventListeners() {
        // File import - drag and drop
        dom.importArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.stopPropagation();
            dom.importArea.classList.add('drag-over');
        });

        dom.importArea.addEventListener('dragleave', (e) => {
            e.preventDefault();
            e.stopPropagation();
            dom.importArea.classList.remove('drag-over');
        });

        dom.importArea.addEventListener('drop', (e) => {
            e.preventDefault();
            e.stopPropagation();
            dom.importArea.classList.remove('drag-over');
            const files = e.dataTransfer.files;
            if (files.length > 0) handleFileImport(files[0]);
        });

        // File import - click
        dom.importArea.addEventListener('click', () => {
            dom.fileInput.click();
        });

        dom.fileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                handleFileImport(e.target.files[0]);
            }
        });

        // Playback controls
        dom.playBtn.addEventListener('click', togglePlayback);
        dom.stopBtn.addEventListener('click', stopPlayback);
        dom.volumeSlider.addEventListener('input', (e) => {
            VideoEngine.setVolume(parseFloat(e.target.value));
        });

        // Panel tabs
        dom.tabFilters.addEventListener('click', () => switchPanel('filters'));
        dom.tabText.addEventListener('click', () => switchPanel('text'));
        dom.tabExport.addEventListener('click', () => switchPanel('export'));

        // Filter reset
        dom.resetFiltersBtn.addEventListener('click', () => {
            PixelFilters.reset();
            buildFilterUI();
            if (VideoEngine.loaded()) VideoEngine.drawFrame();
        });

        // Text overlay
        dom.addTextBtn.addEventListener('click', addTextOverlay);
        dom.textBold.addEventListener('change', updateTextPreview);
        dom.textItalic.addEventListener('change', updateTextPreview);
        dom.textShadow.addEventListener('change', updateTextPreview);
        dom.textOpacity.addEventListener('input', updateTextPreview);

        // Export buttons
        dom.exportVideoBtn.addEventListener('click', exportVideo);
        dom.exportGifBtn.addEventListener('click', exportGIF);
        dom.extractAudioBtn.addEventListener('click', extractAudio);

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

            switch (e.code) {
                case 'Space':
                    e.preventDefault();
                    togglePlayback();
                    break;
                case 'Escape':
                    stopPlayback();
                    break;
            }
        });

        // Window resize
        window.addEventListener('resize', PixelUtils.debounce(() => {
            Timeline.onResize();
        }, 200));
    }

    /**
     * Setup video engine event listeners
     */
    function setupVideoEngine() {
        VideoEngine.init(dom.previewCanvas);

        VideoEngine.on('loaded', (info) => {
            showEditor();
            Timeline.setDuration(info.duration);
            updateVideoInfo(info);
            PixelUtils.showToast(`Video loaded: ${info.name}`, 'success');
        });

        VideoEngine.on('timeupdate', (data) => {
            Timeline.updateTime(data.currentTime);
        });

        VideoEngine.on('play', () => {
            dom.playBtn.textContent = '⏸';
            dom.playBtn.classList.add('playing');
        });

        VideoEngine.on('pause', () => {
            dom.playBtn.textContent = '▶';
            dom.playBtn.classList.remove('playing');
        });

        VideoEngine.on('stop', () => {
            dom.playBtn.textContent = '▶';
            dom.playBtn.classList.remove('playing');
        });

        VideoEngine.on('error', (err) => {
            PixelUtils.showToast(err.message, 'error');
        });
    }

    /**
     * Setup timeline event listeners
     */
    function setupTimeline() {
        Timeline.init(dom.timeline);

        Timeline.on('seek', (time) => {
            VideoEngine.seek(time);
        });

        Timeline.on('trimChanged', (trim) => {
            VideoEngine.setTrimStart(trim.start);
            VideoEngine.setTrimEnd(trim.end);
            updateTrimInfo();
        });
    }

    /**
     * Handle file import
     * @param {File} file
     */
    async function handleFileImport(file) {
        try {
            dom.importArea.classList.add('loading');
            dom.importArea.querySelector('.import-text').textContent = 'Loading video...';

            await VideoEngine.loadFile(file);

            dom.importArea.classList.remove('loading');
            dom.importArea.querySelector('.import-text').textContent = 'Drop video here or click to browse';
        } catch (err) {
            dom.importArea.classList.remove('loading');
            dom.importArea.querySelector('.import-text').textContent = 'Drop video here or click to browse';
            PixelUtils.showToast(err.message, 'error');
        }
    }

    /**
     * Show the editor interface after video is loaded
     */
    function showEditor() {
        dom.importScreen.style.display = 'none';
        dom.editorContainer.style.display = 'flex';
    }

    /**
     * Toggle play/pause
     */
    function togglePlayback() {
        if (!VideoEngine.loaded()) return;
        VideoEngine.togglePlay();
    }

    /**
     * Stop playback
     */
    function stopPlayback() {
        if (!VideoEngine.loaded()) return;
        VideoEngine.stop();
    }

    /**
     * Switch between panels
     * @param {string} panel
     */
    function switchPanel(panel) {
        activePanel = panel;

        // Update tab styles
        document.querySelectorAll('.panel-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.getElementById(`tab-${panel}`).classList.add('active');

        // Show/hide panels
        dom.panelFilters.style.display = panel === 'filters' ? 'block' : 'none';
        dom.panelText.style.display = panel === 'text' ? 'block' : 'none';
        dom.panelExport.style.display = panel === 'export' ? 'block' : 'none';
    }

    /**
     * Build filter UI controls
     */
    function buildFilterUI() {
        const container = dom.filterControls;
        container.innerHTML = '';

        const definitions = PixelFilters.getDefinitions();
        definitions.forEach(def => {
            const value = PixelFilters.getFilter(def.id);
            const control = document.createElement('div');
            control.className = 'filter-control';
            control.innerHTML = `
                <div class="filter-label">
                    <span>${def.name}</span>
                    <span class="filter-value" id="fv-${def.id}">${value}${def.unit}</span>
                </div>
                <input type="range"
                    class="filter-slider"
                    id="fs-${def.id}"
                    min="${def.min}"
                    max="${def.max}"
                    step="${def.step}"
                    value="${value}"
                    data-filter-id="${def.id}"
                />
            `;
            container.appendChild(control);

            // Bind slider event
            const slider = control.querySelector('.filter-slider');
            slider.addEventListener('input', (e) => {
                const val = parseFloat(e.target.value);
                PixelFilters.setFilter(def.id, val);
                document.getElementById(`fv-${def.id}`).textContent = `${val}${def.unit}`;
                if (VideoEngine.loaded()) VideoEngine.drawFrame();
            });
        });
    }

    /**
     * Build preset filter buttons
     */
    function buildPresetUI() {
        const container = dom.presetContainer;
        container.innerHTML = '';

        const presets = PixelFilters.getPresets();
        presets.forEach(preset => {
            const btn = document.createElement('button');
            btn.className = 'preset-btn';
            btn.textContent = `${preset.icon} ${preset.name}`;
            btn.dataset.presetId = preset.id;
            btn.addEventListener('click', () => {
                PixelFilters.applyPreset(preset.id);
                buildFilterUI();
                if (VideoEngine.loaded()) VideoEngine.drawFrame();
            });
            container.appendChild(btn);
        });
    }

    /**
     * Build text overlay UI
     */
    function buildTextOverlayUI() {
        // Initial setup - the list is populated when overlays are added
        refreshTextOverlayList();
    }

    /**
     * Add a text overlay from the current form values
     */
    function addTextOverlay() {
        const text = dom.textInput.value.trim();
        if (!text) {
            PixelUtils.showToast('Please enter some text', 'warning');
            return;
        }

        const overlay = TextOverlay.create({
            text: text,
            fontSize: parseInt(dom.textFontSize.value) || 32,
            color: dom.textColor.value || '#ffffff',
            strokeColor: dom.textStrokeColor.value || '#000000',
            x: parseInt(dom.textX.value) || 50,
            y: parseInt(dom.textY.value) || 50,
            bold: dom.textBold.checked,
            italic: dom.textItalic.checked,
            shadow: dom.textShadow.checked,
            opacity: parseFloat(dom.textOpacity.value) || 1
        });

        refreshTextOverlayList();
        if (VideoEngine.loaded()) VideoEngine.drawFrame();
        PixelUtils.showToast('Text overlay added', 'success');
    }

    /**
     * Update text preview when form values change
     */
    function updateTextPreview() {
        // Live preview is handled by the render loop
        // Just update the first overlay if it exists
        const overlays = TextOverlay.getAll();
        if (overlays.length > 0) {
            const last = overlays[overlays.length - 1];
            TextOverlay.update(last.id, {
                fontSize: parseInt(dom.textFontSize.value) || 32,
                color: dom.textColor.value || '#ffffff',
                strokeColor: dom.textStrokeColor.value || '#000000',
                x: parseInt(dom.textX.value) || 50,
                y: parseInt(dom.textY.value) || 50,
                bold: dom.textBold.checked,
                italic: dom.textItalic.checked,
                shadow: dom.textShadow.checked,
                opacity: parseFloat(dom.textOpacity.value) || 1
            });
            if (VideoEngine.loaded()) VideoEngine.drawFrame();
        }
    }

    /**
     * Refresh the text overlays list UI
     */
    function refreshTextOverlayList() {
        const container = dom.textOverlaysList;
        const overlays = TextOverlay.getAll();

        if (overlays.length === 0) {
            container.innerHTML = '<p class="empty-text">No text overlays added yet</p>';
            return;
        }

        container.innerHTML = '';
        overlays.forEach(overlay => {
            const item = document.createElement('div');
            item.className = 'text-overlay-item';
            item.innerHTML = `
                <span class="overlay-text-preview">${overlay.text}</span>
                <button class="btn-icon btn-remove-overlay" data-id="${overlay.id}" title="Remove">✕</button>
            `;
            container.appendChild(item);

            item.querySelector('.btn-remove-overlay').addEventListener('click', () => {
                TextOverlay.remove(overlay.id);
                refreshTextOverlayList();
                if (VideoEngine.loaded()) VideoEngine.drawFrame();
            });
        });
    }

    /**
     * Update video info display
     * @param {Object} info
     */
    function updateVideoInfo(info) {
        const sizeMB = (info.size / (1024 * 1024)).toFixed(1);
        const ratio = PixelUtils.getAspectRatioLabel(info.width, info.height);
        dom.videoInfo.innerHTML = `
            <span>${info.name}</span>
            <span>${info.width}x${info.height} (${ratio})</span>
            <span>${PixelUtils.formatTimeLong(info.duration)}</span>
            <span>${sizeMB} MB</span>
        `;

        // Set GIF export defaults
        dom.gifWidth.value = Math.min(info.width, 480);
    }

    /**
     * Update trim info
     */
    function updateTrimInfo() {
        // Could update a UI element showing trim range
    }

    /**
     * Update UI state based on whether video is loaded
     */
    function updateUIState() {
        // Initial state - show import screen
        dom.importScreen.style.display = 'flex';
        dom.editorContainer.style.display = 'none';
    }

    /**
     * Export video as WebM using MediaRecorder
     */
    async function exportVideo() {
        if (!VideoEngine.loaded() || isExporting) return;

        isExporting = true;
        showProgress('Exporting video...');
        dom.exportVideoBtn.disabled = true;

        try {
            const canvas = VideoEngine.getCanvas();
            const video = VideoEngine.getVideoElement();
            const trim = VideoEngine.getTrimRange();

            // Setup canvas stream
            const stream = canvas.captureStream(30);

            // Try to add audio track from the video
            try {
                if (!video._audioSourceConnected) {
                    const audioCtx = new AudioContext();
                    const source = audioCtx.createMediaElementSource(video);
                    const dest = audioCtx.createMediaStreamDestination();
                    source.connect(dest);
                    source.connect(audioCtx.destination); // Also play through speakers
                    dest.stream.getAudioTracks().forEach(track => {
                        stream.addTrack(track);
                    });
                    video._audioSourceConnected = true;
                }
            } catch (audioErr) {
                console.warn('Could not capture audio track:', audioErr);
            }

            // Determine supported MIME type
            const mimeType = getSupportedVideoMime();
            const recorder = new MediaRecorder(stream, {
                mimeType: mimeType,
                videoBitsPerSecond: 5000000
            });

            const chunks = [];
            recorder.ondataavailable = (e) => {
                if (e.data.size > 0) chunks.push(e.data);
            };

            recorder.onstop = () => {
                const blob = new Blob(chunks, { type: mimeType });
                const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
                PixelUtils.downloadBlob(blob, `pixelforge_export.${ext}`);
                hideProgress();
                isExporting = false;
                dom.exportVideoBtn.disabled = false;
                PixelUtils.showToast('Video exported successfully!', 'success');
            };

            recorder.onerror = (e) => {
                hideProgress();
                isExporting = false;
                dom.exportVideoBtn.disabled = false;
                PixelUtils.showToast('Export failed: ' + e.error, 'error');
            };

            // Start recording
            recorder.start(100); // Collect data every 100ms

            // Play video from trim start to trim end
            video.currentTime = trim.start;

            const onSeeked = async () => {
                video.removeEventListener('seeked', onSeeked);
                VideoEngine.play();

                // Monitor progress
                const duration = trim.end - trim.start;
                const progressInterval = setInterval(() => {
                    const elapsed = video.currentTime - trim.start;
                    const progress = Math.min(Math.round((elapsed / duration) * 100), 100);
                    updateProgress(progress);
                }, 200);

                // Stop when reaching trim end
                const checkEnd = setInterval(() => {
                    if (video.currentTime >= trim.end || video.paused) {
                        clearInterval(checkEnd);
                        clearInterval(progressInterval);
                        VideoEngine.pause();
                        recorder.stop();
                        stream.getTracks().forEach(track => track.stop());
                    }
                }, 100);
            };

            video.addEventListener('seeked', onSeeked);

        } catch (err) {
            hideProgress();
            isExporting = false;
            dom.exportVideoBtn.disabled = false;
            PixelUtils.showToast('Export failed: ' + err.message, 'error');
        }
    }

    /**
     * Export as GIF
     */
    async function exportGIF() {
        if (!VideoEngine.loaded() || isExportingGIF) return;

        isExportingGIF = true;
        dom.exportGifBtn.disabled = true;
        showProgress('Exporting GIF...');

        try {
            const video = VideoEngine.getVideoElement();
            const trim = VideoEngine.getTrimRange();
            const fps = parseInt(dom.gifFps.value) || 10;
            const width = parseInt(dom.gifWidth.value) || 320;
            const quality = parseInt(dom.gifQuality.value) || 10;

            const blob = await GIFExporter.exportGIF({
                video: video,
                startTime: trim.start,
                endTime: trim.end,
                fps: fps,
                width: width,
                quality: quality,
                onProgress: (progress) => {
                    updateProgress(progress);
                },
                renderOverlay: (ctx, w, h) => {
                    TextOverlay.render(ctx, w, h);
                }
            });

            PixelUtils.downloadBlob(blob, 'pixelforge_export.gif');
            hideProgress();
            PixelUtils.showToast('GIF exported successfully!', 'success');
        } catch (err) {
            hideProgress();
            PixelUtils.showToast('GIF export failed: ' + err.message, 'error');
        } finally {
            isExportingGIF = false;
            dom.exportGifBtn.disabled = false;
        }
    }

    /**
     * Extract audio from video
     */
    async function extractAudio() {
        if (!VideoEngine.loaded()) return;

        dom.extractAudioBtn.disabled = true;
        showProgress('Extracting audio...');

        try {
            const video = VideoEngine.getVideoElement();
            const trim = VideoEngine.getTrimRange();

            await AudioExtractor.extractAndDownload(video, trim.start, trim.end);
            hideProgress();
        } catch (err) {
            hideProgress();
            PixelUtils.showToast('Audio extraction failed: ' + err.message, 'error');
        } finally {
            dom.extractAudioBtn.disabled = false;
        }
    }

    /**
     * Get supported video MIME type for MediaRecorder
     * @returns {string}
     */
    function getSupportedVideoMime() {
        const types = [
            'video/webm;codecs=vp9,opus',
            'video/webm;codecs=vp8,opus',
            'video/webm;codecs=vp9',
            'video/webm;codecs=vp8',
            'video/webm',
            'video/mp4'
        ];

        for (const type of types) {
            if (MediaRecorder.isTypeSupported(type)) {
                return type;
            }
        }

        return 'video/webm'; // Fallback
    }

    /**
     * Show progress bar
     * @param {string} message
     */
    function showProgress(message) {
        dom.exportProgress.style.display = 'flex';
        dom.progressText.textContent = message;
        updateProgress(0);
    }

    /**
     * Update progress bar
     * @param {number} percent
     */
    function updateProgress(percent) {
        dom.progressFill.style.width = `${percent}%`;
        dom.progressText.textContent = `${Math.round(percent)}%`;
    }

    /**
     * Hide progress bar
     */
    function hideProgress() {
        dom.exportProgress.style.display = 'none';
        updateProgress(0);
    }

    return {
        init
    };
})();

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
