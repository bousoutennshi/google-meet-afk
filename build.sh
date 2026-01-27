#!/bin/bash
# TypeScriptを手動でビルドするスクリプト

echo "Building TypeScript files..."

# distディレクトリを作成
mkdir -p dist

# TypeScriptファイルを手動でJavaScriptに変換（簡易版）
# 注: 型注釈を削除するだけの簡易的な変換です

# content.ts -> content.js
sed -E 's/: (boolean|string|number|void|null|HTMLElement|HTMLButtonElement|HTMLTextAreaElement|Promise<[^>]+>|[A-Z][a-zA-Z]*(\|[A-Z][a-zA-Z]*)*)//' src/content.ts | \
sed -E 's/interface [A-Za-z]+ \{[^}]+\}//' | \
sed -E 's/const ([a-zA-Z]+): [^=]+ =/const \1 =/' | \
sed -E 's/function ([a-zA-Z]+)\([^)]*\): [^ ]+ \{/function \1() {/' > dist/content.js

# popup.ts -> popup.js
sed -E 's/: (boolean|string|number|void|null)//' src/popup.ts > dist/popup.js

# アセットをコピー
cp manifest.json dist/
cp styles.css dist/
cp popup.html dist/
cp -r Images dist/

echo "Build complete! Files are in the dist/ directory"
echo "Load the dist/ folder in Chrome extensions"
