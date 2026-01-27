# TypeScript + Vite セットアップガイド

## 前提条件

Node.jsとnpmがインストールされている必要があります。

### Node.jsのインストール確認

```bash
node --version
npm --version
```

インストールされていない場合は、[Node.js公式サイト](https://nodejs.org/)からインストールしてください。

## セットアップ手順

### 1. 依存関係のインストール

```bash
cd /Users/myokota/git/google-meet-afk
npm install
```

これにより、以下がインストールされます：
- TypeScript
- Vite（ビルドツール）
- Vitest（テストフレームワーク）
- @types/chrome（Chrome API型定義）
- その他の開発依存関係

### 2. Viteでビルド

```bash
npm run build
```

これにより、`src/`ディレクトリのTypeScriptファイルが`dist/`ディレクトリにバンドルされます。

**ビルド処理**:
1. TypeScriptファイルをトランスパイル
2. Rollupでバンドル
3. ES Modules形式で出力
4. アセット（manifest.json、styles.css等）をコピー

### 3. Chrome拡張機能として読み込む

1. Chromeで `chrome://extensions` を開く
2. 「デベロッパーモード」をONにする
3. 「パッケージ化されていない拡張機能を読み込む」をクリック
4. **`dist`フォルダ**を選択（ルートフォルダではなく）

## 開発モード

### ウォッチモード

TypeScriptファイルを編集しながら自動的にビルドするには：

```bash
npm run dev
```

ファイルを保存するたびに自動的にリビルドされます。

### テスト実行

```bash
# 全テスト実行
npm test

# ウォッチモード
npm run test:watch

# カバレッジレポート
npm run test:coverage

# UIモード（ブラウザで表示）
npm run test:ui
```

## ファイル構成

```
google-meet-afk/
├── src/
│   ├── content.ts           # TypeScript版メインスクリプト
│   ├── popup.ts             # TypeScript版ポップアップスクリプト
│   └── __tests__/           # テストファイル
│       ├── content.test.ts
│       └── popup.test.ts
├── dist/                    # ビルド出力先（Chromeに読み込むフォルダ）
│   ├── content.js           # バンドル済みJavaScript
│   ├── popup.js
│   ├── manifest.json        # コピーされたファイル
│   ├── styles.css
│   ├── popup.html
│   └── Images/
├── vite.config.ts           # Vite設定（ビルド＋テスト）
├── tsconfig.json            # TypeScript設定
├── package.json             # npm設定
├── manifest.json            # 元のマニフェスト
├── styles.css
├── popup.html
└── Images/
    └── cafe_icon.svg
```

## Vite設定の詳細

`vite.config.ts`には以下が含まれます：

### ビルド設定
- **入力**: `src/content.ts`、`src/popup.ts`
- **出力**: `dist/content.js`、`dist/popup.js`
- **形式**: ES Modules
- **コード分割**: 無効（Chrome拡張機能用）
- **ミニファイ**: 無効（デバッグ用）

### テスト設定
- **環境**: happy-dom（軽量DOM環境）
- **グローバルAPI**: 有効（describe、it、expect等）
- **カバレッジ**: v8プロバイダー

## 注意事項

- TypeScript版を使用する場合は、必ず`npm run build`を実行してから拡張機能を読み込んでください
- `dist/`フォルダをChromeに読み込む必要があります（ルートフォルダではありません）
- ファイルを編集したら、`npm run dev`（ウォッチモード）または`npm run build`を実行してください

## TypeScriptの利点

- **型安全性**: TypeScriptの型システムにより、バグを事前に検出
- **厳密なnullチェック**: `strictNullChecks`により、nullやundefinedの扱いが安全
- **インターフェース**: `AFKState`インターフェースで状態を明確に定義
- **型注釈**: すべての関数に引数と戻り値の型を明示
- **IDEサポート**: 自動補完、リファクタリング、エラー検出

## Viteの利点

- **高速ビルド**: Rollupベースの最適化されたビルド
- **ホットリロード**: 開発モードでの高速な更新
- **ES Modules**: モダンなJavaScript形式
- **統合テスト**: Vitestとの完全な統合

## トラブルシューティング

### npmコマンドが見つからない

Node.jsがインストールされていません。[Node.js公式サイト](https://nodejs.org/)からインストールしてください。

### ビルドエラーが発生する

```bash
npm run clean
npm install
npm run build
```

### テストが失敗する

```bash
npm install
npm test
```

### 拡張機能が動作しない

1. `dist/`フォルダが存在することを確認
2. `dist/`フォルダ内に`content.js`、`popup.js`が存在することを確認
3. Chromeで`dist/`フォルダを読み込んでいることを確認
4. Chromeの拡張機能ページで更新ボタン（🔄）をクリック
5. Google Meetのページをリロード
