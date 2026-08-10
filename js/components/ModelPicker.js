/**
 * ModelPicker.js
 * A fixed-position overlay (NOT a nested dialog) that shows available 3D
 * models from window.webfitModelManifest.
 *
 * Usage: const path = await modelPickerInstance.open(currentPath);
 * Returns chosen path string, or null if cancelled.
 */

class ModelPicker extends HTMLElement {
    constructor() {
        super();
        this._selected = 'none';
        this._resolve = null;

        if (!document.getElementById('model-picker-styles')) {
            const style = document.createElement('style');
            style.id = 'model-picker-styles';
            style.textContent = `
                model-picker dialog {
                    padding: 0;
                    border: none;
                    border-radius: var(--radius-card);
                    box-shadow: 0 12px 40px rgba(0,0,0,0.3);
                    width: 95vw;
                    max-width: 620px;
                    max-height: 85vh;
                    overflow: hidden;
                    background: var(--wii-white);
                    animation: popIn 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                }

                model-picker dialog::backdrop {
                    background: rgba(0, 0, 0, 0.55);
                    backdrop-filter: blur(4px);
                    -webkit-backdrop-filter: blur(4px);
                }

                .mp-content {
                    display: flex;
                    flex-direction: column;
                    height: 100%;
                    max-height: 85vh;
                }

                .mp-header {
                    padding: var(--spacing-md) var(--spacing-lg);
                    border-bottom: 2px solid var(--wii-bg);
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    flex-shrink: 0;
                }

                .mp-header h3 {
                    color: var(--wii-teal);
                    margin: 0;
                    font-size: 1.1rem;
                }

                .mp-body {
                    overflow-y: auto;
                    padding: var(--spacing-lg);
                    flex-grow: 1;
                }

                .mp-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
                    gap: var(--spacing-md);
                }

                .mp-option {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 8px;
                    padding: var(--spacing-sm);
                    border-radius: var(--radius-card);
                    border: 3px solid transparent;
                    cursor: pointer;
                    background: var(--wii-bg);
                    transition: all 0.2s ease;
                    text-align: center;
                    user-select: none;
                }

                .mp-option:hover {
                    border-color: var(--wii-teal-light);
                    background: var(--wii-white);
                    box-shadow: var(--shadow-soft);
                }

                .mp-option.selected {
                    border-color: var(--wii-teal);
                    background: var(--wii-white);
                    box-shadow: var(--shadow-hover);
                }

                .mp-option .mp-label {
                    font-size: 0.8rem;
                    font-weight: bold;
                    color: var(--wii-text-dark);
                    line-height: 1.2;
                }

                .mp-check {
                    display: none;
                    color: var(--wii-teal);
                    font-size: 1.2rem;
                    line-height: 1;
                }

                .mp-option.selected .mp-check {
                    display: block;
                }

                .mp-no-model-icon {
                    width: 110px;
                    height: 110px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 3rem;
                    background: var(--wii-white);
                    border-radius: var(--radius-sm);
                }

                .mp-footer {
                    padding: var(--spacing-md) var(--spacing-lg);
                    border-top: 2px solid var(--wii-bg);
                    display: flex;
                    justify-content: flex-end;
                    gap: var(--spacing-sm);
                    flex-shrink: 0;
                }

                .mp-empty {
                    text-align: center;
                    padding: var(--spacing-xl);
                    color: var(--wii-text-muted);
                }

                .mp-empty code {
                    background: var(--wii-bg);
                    padding: 2px 6px;
                    border-radius: 4px;
                    font-family: monospace;
                    font-size: 0.85rem;
                }
            `;
            document.head.appendChild(style);
        }
    }

    connectedCallback() {
        this.render();
    }

    render() {
        this.innerHTML = `<dialog id="mp-dialog"></dialog>`;
    }

    open(currentValue = 'none') {
        this._selected = currentValue || 'none';
        return new Promise((resolve) => {
            this._resolve = resolve;
            this._setupDialog();
            this.querySelector('#mp-dialog').showModal();
        });
    }

    _getModels() {
        if (Array.isArray(window.webfitModelManifest)) {
            return window.webfitModelManifest;
        }
        return [{ id: 'none', label: 'Sin modelo (Icono automático)', path: 'none' }];
    }

    _setupDialog() {
        const dialog = this.querySelector('#mp-dialog');
        const models = this._getModels();
        const hasReal = models.some(m => m.path !== 'none');

        dialog.innerHTML = `
            <div class="mp-content">
                <div class="mp-header">
                    <h3>🧊 Seleccionar Modelo 3D</h3>
                    <button class="wii-btn mp-btn-cancel" style="padding: 4px 12px;">✕</button>
                </div>

                <div class="mp-body">
                    ${!hasReal ? `
                        <div class="mp-empty">
                            <p style="font-size: 2rem; margin-bottom: 10px;">📂</p>
                            <p><b>No hay modelos registrados aún.</b></p>
                            <p style="margin-top: 8px; font-size: 0.85rem;">
                                Agrega un archivo <code>.glb</code> a<br>
                                <code>assets/models/</code><br>y regístralo en<br>
                                <code>assets/models/manifest.js</code>
                            </p>
                        </div>
                    ` : ''}
                    <div class="mp-grid">
                        ${models.map(m => `
                            <div class="mp-option ${this._selected === m.path ? 'selected' : ''}"
                                 data-path="${m.path}">
                                ${m.path !== 'none'
                                    ? `<wii-model src="${m.path}" size="110px" rotate="true" fallback-icon="📦"></wii-model>`
                                    : `<div class="mp-no-model-icon">🚫</div>`
                                }
                                <div class="mp-check">✓</div>
                                <span class="mp-label">${m.label}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div class="mp-footer">
                    <button class="wii-btn mp-btn-cancel">Cancelar</button>
                    <button class="wii-btn wii-btn-primary mp-btn-confirm">Usar este modelo</button>
                </div>
            </div>
        `;

        // Selection logic
        dialog.querySelectorAll('.mp-option').forEach(opt => {
            opt.addEventListener('click', () => {
                dialog.querySelectorAll('.mp-option').forEach(o => o.classList.remove('selected'));
                opt.classList.add('selected');
                this._selected = opt.dataset.path;
            });
        });

        // Event helpers
        const closeWithResult = (result) => {
            dialog.close();
            if (this._resolve) {
                this._resolve(result);
                this._resolve = null;
            }
        };

        dialog.querySelectorAll('.mp-btn-cancel').forEach(btn => {
            btn.addEventListener('click', () => closeWithResult(null));
        });

        dialog.querySelector('.mp-btn-confirm').addEventListener('click', () => {
            closeWithResult(this._selected);
        });

        // Native cancel (Escape)
        dialog.addEventListener('cancel', () => closeWithResult(null));
    }
}

customElements.define('model-picker', ModelPicker);
