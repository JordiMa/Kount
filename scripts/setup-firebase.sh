#!/bin/bash

# Script to help setup Firebase configuration
# Usage: bash scripts/setup-firebase.sh

echo "🔧 Kount Firebase Setup Helper"
echo "=================================="
echo ""

# Check if .env.local exists
if [ -f ".env.local" ]; then
    echo "✅ .env.local already exists"
    echo ""
    echo "Current configuration:"
    grep "FIREBASE" .env.local | head -1
    echo ""
    read -p "Do you want to update it? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "Keeping current configuration"
        exit 0
    fi
fi

# Create .env.local from .env.example if not exists
if [ ! -f ".env.local" ]; then
    cp .env.example .env.local
    echo "✅ Created .env.local from .env.example"
    echo ""
fi

# Guide user through entering Firebase credentials
echo "📋 Firebase Credentials Setup"
echo "=============================="
echo ""
echo "Go to: https://console.firebase.google.com"
echo "1. Select your project"
echo "2. Click Project Settings (⚙️)"
echo "3. Go to 'Web SDK' section"
echo "4. Copy the values below"
echo ""

# Read credentials
read -p "Enter FIREBASE_API_KEY: " API_KEY
read -p "Enter FIREBASE_AUTH_DOMAIN: " AUTH_DOMAIN
read -p "Enter FIREBASE_PROJECT_ID: " PROJECT_ID
read -p "Enter FIREBASE_STORAGE_BUCKET: " STORAGE_BUCKET
read -p "Enter FIREBASE_MESSAGING_SENDER_ID: " MESSAGING_SENDER_ID
read -p "Enter FIREBASE_APP_ID: " APP_ID

# Update .env.local
sed -i '' "s|FIREBASE_API_KEY=.*|FIREBASE_API_KEY=$API_KEY|" .env.local
sed -i '' "s|FIREBASE_AUTH_DOMAIN=.*|FIREBASE_AUTH_DOMAIN=$AUTH_DOMAIN|" .env.local
sed -i '' "s|FIREBASE_PROJECT_ID=.*|FIREBASE_PROJECT_ID=$PROJECT_ID|" .env.local
sed -i '' "s|FIREBASE_STORAGE_BUCKET=.*|FIREBASE_STORAGE_BUCKET=$STORAGE_BUCKET|" .env.local
sed -i '' "s|FIREBASE_MESSAGING_SENDER_ID=.*|FIREBASE_MESSAGING_SENDER_ID=$MESSAGING_SENDER_ID|" .env.local
sed -i '' "s|FIREBASE_APP_ID=.*|FIREBASE_APP_ID=$APP_ID|" .env.local

echo ""
echo "✅ Configuration saved to .env.local"
echo ""
echo "📝 Next steps:"
echo "1. Restart Expo: npm start"
echo "2. Press 'r' to reload"
echo "3. Check console logs for [Firebase] messages"
echo ""
echo "ℹ️  Note: .env.local is in .gitignore and won't be committed"
echo ""
echo "🚀 To build Android APK:"
echo "npm install -g eas-cli"
echo "eas build:configure"
echo "eas build --platform android"
echo ""
