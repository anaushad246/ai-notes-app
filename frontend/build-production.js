// Production build script for Android deployment
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Building AI Notes for Android Production...\n');

// Step 1: Set production environment
process.env.NODE_ENV = 'production';
process.env.VITE_API_URL = 'https://your-backend-domain.com/api/v1'; // Replace with your actual backend URL

try {
    // Step 2: Clean previous builds
    console.log('🧹 Cleaning previous builds...');
    if (fs.existsSync('dist')) {
        fs.rmSync('dist', { recursive: true });
    }
    if (fs.existsSync('android/app/build')) {
        fs.rmSync('android/app/build', { recursive: true });
    }

    // Step 3: Build web assets
    console.log('📦 Building web assets...');
    execSync('npm run build', { stdio: 'inherit' });

    // Step 4: Sync with Capacitor
    console.log('🔄 Syncing with Capacitor...');
    execSync('npx cap sync android', { stdio: 'inherit' });

    // Step 5: Build Android APK
    console.log('🤖 Building Android APK...');
    execSync('cd android && ./gradlew assembleRelease', { stdio: 'inherit' });

    console.log('\n✅ Production build complete!');
    console.log('📱 APK location: android/app/build/outputs/apk/release/app-release.apk');
    console.log('\n📋 Next steps:');
    console.log('1. Test the APK on a device');
    console.log('2. Set up proper app signing for Play Store');
    console.log('3. Update API_URL to your production backend');
    console.log('4. Upload to Play Store or distribute directly');

} catch (error) {
    console.error('❌ Build failed:', error.message);
    process.exit(1);
}

