#!/bin/bash

# Google Meet AFK - Release Script
# このスクリプトはリリース用のzipファイルを作成します

set -e

VERSION="1.0.0"
OUTPUT_FILE="google-meet-afk-v${VERSION}.zip"

echo "🚀 Building Google Meet AFK v${VERSION}..."

# ビルド
echo "📦 Building..."
npm run build

# distディレクトリに移動してzipを作成
echo "📦 Creating zip file..."
cd dist
zip -r "../${OUTPUT_FILE}" .
cd ..

echo "✅ Release package created: ${OUTPUT_FILE}"
echo ""
echo "📋 Next steps:"
echo "1. Go to GitHub repository"
echo "2. Click 'Releases' → 'Create a new release'"
echo "3. Tag: v${VERSION}"
echo "4. Upload ${OUTPUT_FILE}"
echo "5. Copy content from RELEASE_NOTES.md"
echo "6. Publish release"
