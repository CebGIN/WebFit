/**
 * WiiModel.js
 * A Web Component wrapper for <model-viewer> with Wii Fit aesthetic defaults.
 * Loads .glb files with soft lighting, auto-rotation, and graceful fallback.
 */

class WiiModel extends HTMLElement {
    constructor() {
        super();
        if (!document.getElementById('wii-model-styles')) {
            const style = document.createElement('style');
            style.id = 'wii-model-styles';
            style.textContent = `
                wii-model {
                    display: block;
                    width: 100%;
                }
                .wii-model-container {
                    width: 100%;
                    background: transparent;
                    border-radius: var(--radius-sm);
                    overflow: hidden;
                    position: relative;
                }
                .wii-model-container model-viewer {
                    width: 100%;
                    height: 100%;
                    background: transparent;
                    --poster-color: transparent;
                }
                /* Fallback state */
                .wii-model-fallback {
                    width: 100%;
                    height: 100%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: transparent;
                    font-size: 2.5rem;
                }
            `;
            document.head.appendChild(style);
        }
    }

    static get observedAttributes() {
        return ['src', 'fallback-icon', 'size', 'rotate'];
    }

    attributeChangedCallback() {
        this.render();
    }

    connectedCallback() {
        this.render();
    }

    render() {
        const src = this.getAttribute('src');
        const fallbackIcon = this.getAttribute('fallback-icon') || '🏋️';
        const size = this.getAttribute('size') || '140px';
        const rotate = this.getAttribute('rotate') !== 'false'; // defaults to true

        if (!src) {
            // No model path → show fallback emoji icon
            this.innerHTML = `
                <div class="wii-model-fallback" style="height: ${size}; width: ${size}; margin: auto;">
                    ${fallbackIcon}
                </div>
            `;
            return;
        }

        // Check if model-viewer is available (library loaded)
        if (typeof customElements.get('model-viewer') === 'undefined') {
            console.warn('WiiModel: model-viewer is not loaded yet. Showing fallback.');
            this.innerHTML = `
                <div class="wii-model-fallback" style="height: ${size}; width: ${size}; margin: auto;">
                    ${fallbackIcon}
                </div>
            `;
            return;
        }

        this.innerHTML = `
            <div class="wii-model-container" style="height: ${size}; width: ${size}; margin: auto;">
                <model-viewer
                    src="${src}"
                    alt="3D model"
                    ${rotate ? 'auto-rotate' : ''}
                    rotation-per-second="20deg"
                    camera-controls
                    disable-zoom
                    shadow-intensity="0.6"
                    shadow-softness="1"
                    environment-image="neutral"
                    exposure="1.2"
                    camera-orbit="0deg 75deg 105%"
                    style="width: 100%; height: 100%; background: transparent;"
                >
                    <!-- Fallback slot if model fails to load -->
                    <div slot="error" class="wii-model-fallback" style="width:100%; height:100%;">
                        ${fallbackIcon}
                    </div>
                </model-viewer>
            </div>
        `;
    }
}

customElements.define('wii-model', WiiModel);
