#!/bin/bash

# Secure build script using EAS environment variables

set -e

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo "📱 Kount Android Build"
echo "=========================="
echo ""
echo "✅ Using EAS environment variables for Firebase credentials"
echo ""
echo "🚀 Starting build..."
echo ""

cd "$PROJECT_DIR"

# Build with EAS - it will use the environment variables configured in eas.json
eas build --platform android

echo ""
echo "✅ Build completed!"
echo ""
echo "Download your APK from the link above"
