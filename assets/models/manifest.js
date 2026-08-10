/**
 * assets/models/manifest.js
 * Global manifest of available 3D models.
 * Add an entry here whenever you place a new .glb file in this folder.
 * Using a JS file instead of JSON ensures it works on file:// (no fetch needed).
 */
window.webfitModelManifest = [
    {
        id: 'none',
        label: 'Sin modelo (Icono automático)',
        path: 'none'
    },
    {
        id: 'placeholder',
        label: 'Caja de Entrenamiento (3D)',
        path: 'assets/models/place_holder.glb'
    }
];
