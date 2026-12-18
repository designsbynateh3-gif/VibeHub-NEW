import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DIST_DIR = path.join(__dirname, 'dist');
const CLOUDFLARE_DIR = path.join(__dirname, 'cloudflare-upload');
const APPLICATIONS_DIR = path.join(__dirname, 'Applications');
const SERVICE_WORKER_PATH = path.join(__dirname, 'service-worker.js');
const REDIRECTS_PATH = path.join(__dirname, '_redirects');
const HEADERS_PATH = path.join(__dirname, '_headers');

// Helper to copy directory recursively
function copyDirRecursive(src, dest) {
    if (!fs.existsSync(src)) return;
    
    if (!fs.existsSync(dest)) {
        fs.mkdirSync(dest, { recursive: true });
    }
    
    const entries = fs.readdirSync(src, { withFileTypes: true });
    
    for (const entry of entries) {
        const srcPath = path.join(src, entry.name);
        const destPath = path.join(dest, entry.name);
        
        if (entry.isDirectory()) {
            copyDirRecursive(srcPath, destPath);
        } else {
            fs.copyFileSync(srcPath, destPath);
        }
    }
}

// Helper to clean directory recursively
function cleanDir(dir) {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
        return;
    }
    
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            fs.rmSync(fullPath, { recursive: true, force: true });
        } else {
            fs.unlinkSync(fullPath);
        }
    }
}

function run() {
    console.log('🚀 Starting VibeHub Build Process...');
    
    // 1. Run Vite build
    console.log('📦 Compiling client assets with Vite...');
    try {
        execSync('npx vite build', { stdio: 'inherit', cwd: __dirname });
        console.log('✅ Vite build completed successfully.');
    } catch (error) {
        console.error('❌ Vite build failed:', error.message);
        process.exit(1);
    }
    
    // 2. Clean cloudflare upload folder
    console.log('🧹 Cleaning cloudflare upload folder...');
    cleanDir(CLOUDFLARE_DIR);
    
    // 3. Copy dist/ contents to cloudflare upload/
    console.log('📋 Copying built assets to cloudflare upload...');
    copyDirRecursive(DIST_DIR, CLOUDFLARE_DIR);
    
    // 4. Copy Applications/ directory to cloudflare upload/Applications
    console.log('💻 Copying associated Applications...');
    const destAppsDir = path.join(CLOUDFLARE_DIR, 'Applications');
    copyDirRecursive(APPLICATIONS_DIR, destAppsDir);
    
    // 5. Copy service-worker.js
    if (fs.existsSync(SERVICE_WORKER_PATH)) {
        console.log('⚙️ Copying service worker...');
        fs.copyFileSync(SERVICE_WORKER_PATH, path.join(CLOUDFLARE_DIR, 'service-worker.js'));
    } else {
        console.warn('⚠️ service-worker.js not found in root.');
    }
    
    // 6. Copy _redirects
    if (fs.existsSync(REDIRECTS_PATH)) {
        console.log('🔄 Copying redirects configuration...');
        fs.copyFileSync(REDIRECTS_PATH, path.join(CLOUDFLARE_DIR, '_redirects'));
    } else {
        console.warn('⚠️ _redirects not found in root.');
    }
    
    // 7. Copy _headers
    if (fs.existsSync(HEADERS_PATH)) {
        console.log('📝 Copying headers configuration...');
        fs.copyFileSync(HEADERS_PATH, path.join(CLOUDFLARE_DIR, '_headers'));
    } else {
        console.warn('⚠️ _headers not found in root.');
    }
    
    // 8. Clean up old "cloudflare upload" folder if it exists (renamed to cloudflare-upload)
    const oldDir = path.join(__dirname, 'cloudflare upload');
    if (fs.existsSync(oldDir)) {
        console.log('🗑️ Removing old "cloudflare upload" folder (renamed to cloudflare-upload)...');
        fs.rmSync(oldDir, { recursive: true, force: true });
    }
    
    console.log('\n✨ VibeHub build and Cloudflare preparation complete! ✨');
    console.log(`📂 Output folder: ${CLOUDFLARE_DIR}`);
    console.log('👉 Deploy to the existing VibeHub Worker with: npm run deploy');
    console.log('   (updates https://vibehub.designsbynateh3.workers.dev/ and https://vibehube.yamassee.cc/ )\n');
}

run();
