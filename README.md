# Google Meet AFK 拡張機能 ☕

Google Meetで離席中（AFK - Away From Keyboard）を表示するChrome拡張機能です。

## 機能

- 🎯 **AFKボタン**: 画面右下にカフェアイコンのボタンを追加
- 🔇 **マイク状態記憶**: AFKモード時にマイクの元の状態を記憶し、復帰時に元に戻す
- 💬 **チャット通知**: 「☕ AFK - 離席中です」とチャットに自動送信（他の参加者にも見える）
- 📌 **メッセージ固定**: AFKメッセージをチャットの上部に自動的にピン留め（後から参加した人にも見える）
- 📍 **ボタン位置調整**: 右側パネル開閉時にボタンが自動的に移動
- 🔄 **チャット自動クローズ**: 復帰時にチャットを自動的に閉じる

## 技術スタック

- **TypeScript** - 型安全性
- **Vite** - 高速ビルド
- **Vitest** - 高速テスト

## インストール方法

### 方法1: GitHubリリースからダウンロード（推奨）

1. **zipファイルをダウンロード**
   - [最新リリース](https://github.com/あなたのユーザー名/google-meet-afk/releases)ページを開く
   - `google-meet-afk-v1.0.0.zip` をダウンロード

2. **zipファイルを解凍**
   - ダウンロードしたzipファイルをダブルクリックして解凍

3. **Chromeに読み込む**
   - Chromeで `chrome://extensions` を開く
   - 右上の「デベロッパーモード」をONにする
   - 「パッケージ化されていない拡張機能を読み込む」をクリック
   - 解凍したフォルダを選択

> **注意**: デベロッパーモードで読み込んだ拡張機能は、Chromeを起動するたびに警告が表示されます。

### 方法2: ソースからビルド（開発者向け）

### 1. 依存関係をインストール

```bash
cd /Users/myokota/git/google-meet-afk
npm install
```

### 2. ビルド

```bash
npm run build
```

### 3. Chrome拡張機能として読み込む

1. Chromeで `chrome://extensions` を開く
2. 右上の「デベロッパーモード」をONにする
3. 「パッケージ化されていない拡張機能を読み込む」をクリック
4. **`dist`フォルダ**を選択

## 開発

### 開発モード（ウォッチ）

ファイルを編集しながら自動的にビルドするには：

```bash
npm run dev
```

### ビルド

```bash
npm run build
```

### クリーン

```bash
npm run clean
```

## 使い方

1. Google Meet（https://meet.google.com）でミーティングに参加
2. 画面右下に表示されるカフェアイコン（☕）をクリック
3. マイクがミュートになります（元の状態を記憶）
4. チャットに「☕ AFK - 離席中です」と自動送信されます
5. **メッセージがチャットの上部に自動的にピン留めされます**（後から参加した人にも見える）
6. 再度クリックで「✅ 戻りました」と送信され、マイクが元の状態に戻ります
7. **ピン留めも自動的に解除されます**

> **注意**: チャットの自動送信が失敗する場合は、画面上部に表示される案内に従って手動でメッセージを送信してください。

## テスト

### テストの実行

```bash
# 全テストを実行
npm test

# ウォッチモード（ファイル変更時に自動実行）
npm run test:watch

# カバレッジレポート生成
npm run test:coverage

# UIモード（ブラウザでテスト結果を表示）
npm run test:ui
```

### テストファイル

- `src/__tests__/content.test.ts` - メインスクリプトのテスト
- `src/__tests__/popup.test.ts` - ポップアップのテスト

### カバレッジレポート

カバレッジレポートは `coverage/` ディレクトリに生成されます。
`coverage/index.html` をブラウザで開くと、詳細なレポートが確認できます。

### テストフレームワーク

このプロジェクトは**Vitest**を使用しています。Vitestは高速で、Viteとの統合が優れています。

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
│   ├── manifest.json
│   ├── styles.css
│   ├── popup.html
│   └── Images/
├── vite.config.ts           # Vite設定（ビルド＋テスト）
├── tsconfig.json            # TypeScript設定
├── package.json             # npm設定
├── manifest.json            # Chrome拡張機能マニフェスト
├── styles.css
├── popup.html
└── Images/
    └── cafe_icon.svg
```

## 注意事項

- この拡張機能はGoogle Meetのドメイン（meet.google.com）でのみ動作します
- Google Meetのアップデートにより、UIの変更で動作しなくなる可能性があります
- チャットの自動送信はGoogle Meetの仕様により制限される場合があります

## ライセンス

MIT License
