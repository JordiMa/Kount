#!/bin/bash

# Script to build Android APK for Kount
# Usage: bash scripts/build-android.sh

echo "📱 Kount Android Build Helper"
echo "=================================="
echo ""

# Check if eas-cli is installed
if ! command -v eas &> /dev/null; then
    echo "❌ EAS CLI not found"
    echo ""
    echo "Install it with:"
    echo "npm install -g eas-cli"
    echo ""
    exit 1
fi

echo "✅ EAS CLI found: $(eas --version)"
echo ""

# Check if .env.local exists
if [ ! -f ".env.local" ]; then
    echo "⚠️  .env.local not found!"
    echo "Configure Firebase first:"
    echo "bash scripts/setup-firebase.sh"
    echo ""
    exit 1
fi

echo "✅ Configuration found"
echo ""

# Check if user is logged in
if ! eas whoami &> /dev/null; then
    echo "❌ Not logged into Expo"
    echo ""
    echo "Login with:"
    echo "eas login"
    echo ""
    exit 1
fi

echo "✅ Logged into Expo as: $(eas whoami)"
echo ""

# Build options
echo "🔨 Build Options:"
echo "1. Local build (requires Android SDK)"
echo "2. Cloud build (faster, via Expo servers) - RECOMMENDED"
echo ""
read -p "Choose (1 or 2): " BUILD_TYPE

if [ "$BUILD_TYPE" = "1" ]; then
    BUILD_CMD="eas build --platform android --local"
    BUILD_TYPE_NAME="Local"
    echo ""
    echo "⚠️  Local builds require Android SDK and tools installed"
    echo "If you don't have them, use option 2 (Cloud build)"
    echo ""
elif [ "$BUILD_TYPE" = "2" ]; then
    BUILD_CMD="eas build --platform android"
    BUILD_TYPE_NAME="Cloud"
    echo ""
    echo "ℹ️  Cloud builds upload code to Expo servers"
    echo "The build takes 5-10 minutes"
    echo ""
else
    echo "Invalid choice"
    exit 1
fi

# Ask for clean build (only for local builds, --clean not supported for cloud)
CLEAN_FLAG=""
if [ "$BUILD_TYPE" = "1" ]; then
    read -p "Clean build? (removes cache) (y/n): " -n 1 -r CLEAN
    echo
    if [[ $CLEAN =~ ^[Yy]$ ]]; then
        BUILD_CMD="$BUILD_CMD --clean"
        CLEAN_FLAG="Yes"
    else
        CLEAN_FLAG="No"
    fi
else
    echo "ℹ️  Clean option only available for local builds"
    CLEAN_FLAG="N/A"
fi

# Confirm before building
echo ""
echo "📝 Build Summary:"
echo "- Platform: Android"
echo "- Type: $BUILD_TYPE_NAME"
echo "- Clean: $CLEAN_FLAG"
echo ""

read -p "Start build? (y/n): " -n 1 -r CONFIRM
echo
if [[ ! $CONFIRM =~ ^[Yy]$ ]]; then
    echo "Build cancelled"
    exit 0
fi

echo ""
echo "🚀 Starting build..."
echo ""

# Run the build
$BUILD_CMD

# Check if build succeeded
if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Build completed successfully!"
    echo ""
    echo "📱 Next steps:"
    echo "1. Look for the download link or QR code above"
    echo "2. Download the APK file"
    echo "3. Install on your Android device"
    echo ""
    if [ "$BUILD_TYPE" = "1" ]; then
        echo "To find your APK:"
        echo "find . -name '*.apk' -type f"
        echo ""
        echo "To install with adb:"
        echo "adb install path/to/Kount.apk"
    fi
    echo ""
else
    echo ""
    echo "❌ Build failed"
    echo ""
    echo "Troubleshooting:"
    echo "1. Check the error messages above"
    echo "2. Verify .env.local has correct Firebase credentials"
    echo "3. For cloud build (recommended):"
    echo "   bash scripts/build-android.sh"
    echo "   Then choose option 2"
    echo "4. Check: https://docs.expo.dev/build/troubleshooting/"
    echo ""
    exit 1
fi
