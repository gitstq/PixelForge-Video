/**
 * PixelForge - Text Overlay System
 * Allows adding and positioning text overlays on video frames
 */

'use strict';

const TextOverlay = (() => {
    /**
     * Default text overlay configuration
     */
    const DEFAULT_CONFIG = {
        text: '',
        fontSize: 32,
        fontFamily: 'Arial, sans-serif',
        color: '#ffffff',
        strokeColor: '#000000',
        strokeWidth: 2,
        x: 50,       // Percentage (0-100)
        y: 50,       // Percentage (0-100)
        opacity: 1,
        bold: false,
        italic: false,
        shadow: true,
        shadowColor: 'rgba(0,0,0,0.5)',
        shadowBlur: 4,
        shadowOffsetX: 2,
        shadowOffsetY: 2,
        visible: true
    };

    // Active text overlays (support multiple)
    let overlays = [];

    /**
     * Create a new text overlay
     * @param {Object} config - Overlay configuration (partial)
     * @returns {Object} The created overlay
     */
    function create(config = {}) {
        const overlay = {
            id: PixelUtils.generateId(),
            ...DEFAULT_CONFIG,
            ...config
        };
        overlays.push(overlay);
        return overlay;
    }

    /**
     * Update an existing overlay
     * @param {string} id - Overlay ID
     * @param {Object} updates - Properties to update
     */
    function update(id, updates) {
        const overlay = overlays.find(o => o.id === id);
        if (overlay) {
            Object.assign(overlay, updates);
        }
    }

    /**
     * Remove an overlay by ID
     * @param {string} id
     */
    function remove(id) {
        overlays = overlays.filter(o => o.id !== id);
    }

    /**
     * Get all overlays
     * @returns {Array}
     */
    function getAll() {
        return [...overlays];
    }

    /**
     * Get a single overlay by ID
     * @param {string} id
     * @returns {Object|undefined}
     */
    function get(id) {
        return overlays.find(o => o.id === id);
    }

    /**
     * Clear all overlays
     */
    function clearAll() {
        overlays = [];
    }

    /**
     * Render all visible overlays onto a canvas context
     * @param {CanvasRenderingContext2D} ctx
     * @param {number} canvasWidth
     * @param {number} canvasHeight
     */
    function render(ctx, canvasWidth, canvasHeight) {
        overlays.forEach(overlay => {
            if (!overlay.visible || !overlay.text) return;
            renderSingle(ctx, overlay, canvasWidth, canvasHeight);
        });
    }

    /**
     * Render a single text overlay
     * @param {CanvasRenderingContext2D} ctx
     * @param {Object} overlay
     * @param {number} canvasWidth
     * @param {number} canvasHeight
     */
    function renderSingle(ctx, overlay, canvasWidth, canvasHeight) {
        ctx.save();

        // Calculate actual pixel position from percentage
        const x = (overlay.x / 100) * canvasWidth;
        const y = (overlay.y / 100) * canvasHeight;

        // Build font string
        let fontStr = '';
        if (overlay.italic) fontStr += 'italic ';
        if (overlay.bold) fontStr += 'bold ';
        fontStr += `${overlay.fontSize}px ${overlay.fontFamily}`;

        ctx.font = fontStr;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.globalAlpha = overlay.opacity;

        // Shadow
        if (overlay.shadow) {
            ctx.shadowColor = overlay.shadowColor;
            ctx.shadowBlur = overlay.shadowBlur;
            ctx.shadowOffsetX = overlay.shadowOffsetX;
            ctx.shadowOffsetY = overlay.shadowOffsetY;
        }

        // Stroke (outline)
        if (overlay.strokeWidth > 0) {
            ctx.strokeStyle = overlay.strokeColor;
            ctx.lineWidth = overlay.strokeWidth;
            ctx.lineJoin = 'round';
            ctx.strokeText(overlay.text, x, y);
        }

        // Fill
        ctx.fillStyle = overlay.color;
        ctx.fillText(overlay.text, x, y);

        ctx.restore();
    }

    /**
     * Create a default overlay for quick use
     * @param {string} text
     * @returns {Object}
     */
    function createDefault(text) {
        return create({ text: text || 'Your Text Here' });
    }

    /**
     * Export overlay configurations (for saving projects)
     * @returns {Array}
     */
    function exportConfig() {
        return overlays.map(o => ({ ...o }));
    }

    /**
     * Import overlay configurations
     * @param {Array} configs
     */
    function importConfig(configs) {
        overlays = configs.map(c => ({
            ...DEFAULT_CONFIG,
            ...c,
            id: c.id || PixelUtils.generateId()
        }));
    }

    return {
        create,
        update,
        remove,
        getAll,
        get,
        clearAll,
        render,
        renderSingle,
        createDefault,
        exportConfig,
        importConfig
    };
})();
