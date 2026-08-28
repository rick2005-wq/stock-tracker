import fs from 'fs';
import path from 'path';

/**
 * afterPack hook for electron-builder.
 * Safely removes files that StockVault does not need:
 *  - ffmpeg.dll      : H.264/AAC media codec (not used — no audio/video playback)
 *  - LICENSES.chromium.html : Large Chromium license file (not user-facing)
 */
export default async function afterPack({ appOutDir }) {
    const filesToRemove = [
        'LICENSES.chromium.html',
    ];

    for (const file of filesToRemove) {
        const filePath = path.join(appOutDir, file);
        if (fs.existsSync(filePath)) {
            fs.rmSync(filePath);
            const sizeMB = (fs.statSync ? 0 : 0); // already deleted
            console.log(`  [afterPack] Removed: ${file}`);
        }
    }
}
