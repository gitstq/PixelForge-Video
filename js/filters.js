/**
 * PixelForge - Filter System
 * Provides CSS/Canvas-based filters for video processing
 */

'use strict';

const PixelFilters = (() => {
    /**
     * Built-in filter definitions
     * Each filter has: id, name, cssProperty, defaultValue, min, max, step, unit
     */
    const FILTER_DEFINITIONS = [
        {
            id: 'grayscale',
            name: 'Grayscale',
            cssProperty: 'grayscale',
            defaultValue: 0,
            min: 0,
            max: 100,
            step: 1,
            unit: '%',
            description: 'Convert to shades of gray'
        },
        {
            id: 'sepia',
            name: 'Sepia',
            cssProperty: 'sepia',
            defaultValue: 0,
            min: 0,
            max: 100,
            step: 1,
            unit: '%',
            description: 'Warm vintage tone'
        },
        {
            id: 'blur',
            name: 'Blur',
            cssProperty: 'blur',
            defaultValue: 0,
            min: 0,
            max: 20,
            step: 0.5,
            unit: 'px',
            description: 'Gaussian blur effect'
        },
        {
            id: 'brightness',
            name: 'Brightness',
            cssProperty: 'brightness',
            defaultValue: 100,
            min: 0,
            max: 300,
            step: 1,
            unit: '%',
            description: 'Adjust image brightness'
        },
        {
            id: 'contrast',
            name: 'Contrast',
            cssProperty: 'contrast',
            defaultValue: 100,
            min: 0,
            max: 300,
            step: 1,
            unit: '%',
            description: 'Adjust image contrast'
        },
        {
            id: 'saturate',
            name: 'Saturate',
            cssProperty: 'saturate',
            defaultValue: 100,
            min: 0,
            max: 300,
            step: 1,
            unit: '%',
            description: 'Adjust color saturation'
        },
        {
            id: 'invert',
            name: 'Invert',
            cssProperty: 'invert',
            defaultValue: 0,
            min: 0,
            max: 100,
            step: 1,
            unit: '%',
            description: 'Invert all colors'
        },
        {
            id: 'hueRotate',
            name: 'Hue Rotate',
            cssProperty: 'hue-rotate',
            defaultValue: 0,
            min: 0,
            max: 360,
            step: 1,
            unit: 'deg',
            description: 'Rotate the color hue'
        },
        {
            id: 'opacity',
            name: 'Opacity',
            cssProperty: 'opacity',
            defaultValue: 100,
            min: 0,
            max: 100,
            step: 1,
            unit: '%',
            description: 'Adjust transparency'
        }
    ];

    /**
     * Preset filter combinations
     */
    const FILTER_PRESETS = [
        {
            id: 'none',
            name: 'Original',
            icon: '○',
            values: {}
        },
        {
            id: 'vintage',
            name: 'Vintage',
            icon: '📷',
            values: {
                sepia: 60,
                contrast: 120,
                brightness: 90,
                saturate: 80
            }
        },
        {
            id: 'noir',
            name: 'Film Noir',
            icon: '🎬',
            values: {
                grayscale: 100,
                contrast: 150,
                brightness: 90
            }
        },
        {
            id: 'warm',
            name: 'Warm',
            icon: '☀',
            values: {
                sepia: 30,
                saturate: 140,
                brightness: 110
            }
        },
        {
            id: 'cool',
            name: 'Cool',
            icon: '❄',
            values: {
                saturate: 80,
                brightness: 105,
                hueRotate: 180
            }
        },
        {
            id: 'dramatic',
            name: 'Dramatic',
            icon: '🎭',
            values: {
                contrast: 180,
                brightness: 80,
                saturate: 130
            }
        },
        {
            id: 'faded',
            name: 'Faded',
            icon: '🌫',
            values: {
                contrast: 80,
                brightness: 120,
                saturate: 60
            }
        },
        {
            id: 'vivid',
            name: 'Vivid',
            icon: '🎨',
            values: {
                saturate: 200,
                contrast: 120,
                brightness: 105
            }
        }
    ];

    /**
     * Current active filter values
     */
    let activeFilters = {};

    /**
     * Initialize filters with default values
     */
    function init() {
        activeFilters = {};
        FILTER_DEFINITIONS.forEach(def => {
            activeFilters[def.id] = def.defaultValue;
        });
    }

    /**
     * Set a filter value
     * @param {string} filterId
     * @param {number} value
     */
    function setFilter(filterId, value) {
        const def = FILTER_DEFINITIONS.find(f => f.id === filterId);
        if (!def) return;
        activeFilters[filterId] = PixelUtils.clamp(value, def.min, def.max);
    }

    /**
     * Get a filter value
     * @param {string} filterId
     * @returns {number}
     */
    function getFilter(filterId) {
        return activeFilters[filterId] !== undefined ? activeFilters[filterId] : 0;
    }

    /**
     * Get all active filter values
     * @returns {Object}
     */
    function getAllFilters() {
        return { ...activeFilters };
    }

    /**
     * Apply a preset
     * @param {string} presetId
     */
    function applyPreset(presetId) {
        const preset = FILTER_PRESETS.find(p => p.id === presetId);
        if (!preset) return;

        // Reset all filters to defaults first
        init();

        // Apply preset values
        Object.entries(preset.values).forEach(([key, value]) => {
            setFilter(key, value);
        });
    }

    /**
     * Reset all filters to defaults
     */
    function reset() {
        init();
    }

    /**
     * Build CSS filter string from active filters
     * @returns {string}
     */
    function buildCSSFilterString() {
        return FILTER_DEFINITIONS
            .map(def => {
                const value = activeFilters[def.id];
                if (value === def.defaultValue) return '';
                return `${def.cssProperty}(${value}${def.unit})`;
            })
            .filter(Boolean)
            .join(' ');
    }

    /**
     * Apply filters to a canvas context
     * Uses the canvas filter property (supported in modern browsers)
     * Falls back to manual pixel manipulation for unsupported browsers
     * @param {CanvasRenderingContext2D} ctx
     */
    function applyToContext(ctx) {
        const filterStr = buildCSSFilterString();
        if (filterStr) {
            ctx.filter = filterStr;
        } else {
            ctx.filter = 'none';
        }
    }

    /**
     * Apply filters to a DOM element via style
     * @param {HTMLElement} element
     */
    function applyToElement(element) {
        const filterStr = buildCSSFilterString();
        element.style.filter = filterStr || 'none';
    }

    /**
     * Get filter definitions
     * @returns {Array}
     */
    function getDefinitions() {
        return [...FILTER_DEFINITIONS];
    }

    /**
     * Get filter presets
     * @returns {Array}
     */
    function getPresets() {
        return [...FILTER_PRESETS];
    }

    /**
     * Get the definition for a specific filter
     * @param {string} filterId
     * @returns {Object|undefined}
     */
    function getDefinition(filterId) {
        return FILTER_DEFINITIONS.find(f => f.id === filterId);
    }

    // Initialize on load
    init();

    return {
        init,
        setFilter,
        getFilter,
        getAllFilters,
        applyPreset,
        reset,
        buildCSSFilterString,
        applyToContext,
        applyToElement,
        getDefinitions,
        getPresets,
        getDefinition
    };
})();
