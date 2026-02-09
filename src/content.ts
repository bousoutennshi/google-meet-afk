/**
 * Google Meet AFK Extension - Content Script (TypeScript)
 * チャットメッセージでAFK状態を通知
 */

// 型定義
interface AFKState {
    isAfk: boolean;
    originalMicState: boolean | null;
    pinnedMessageElement: HTMLElement | null;
}

// グローバル状態
const state: AFKState = {
    isAfk: false,
    originalMicState: null,
    pinnedMessageElement: null
};

let afkButton: HTMLButtonElement | null = null;

// Button icon SVG
const buttonIconSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white">
    <path d="M5 9 L6 19 C6 20 7 21 12 21 C17 21 18 20 18 19 L19 9 Z" 
          fill="white" stroke="white" stroke-width="0.5"/>
    <path d="M18 10 Q22 10 22 13 Q22 16 18 16" 
          fill="none" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
    <ellipse cx="12" cy="9.5" rx="6.5" ry="2" fill="rgba(255,255,255,0.8)"/>
    <path d="M8 6 Q9 3 8 1" fill="none" stroke="white" stroke-width="1" stroke-linecap="round" opacity="0.8"/>
    <path d="M12 5 Q13 2 12 0" fill="none" stroke="white" stroke-width="1" stroke-linecap="round" opacity="0.8"/>
    <path d="M16 6 Q17 3 16 1" fill="none" stroke="white" stroke-width="1" stroke-linecap="round" opacity="0.8"/>
  </svg>
`;

/**
 * Create AFK button
 */
function createAfkButton(): HTMLButtonElement {
    const button = document.createElement('button');
    button.className = 'afk-button';
    button.innerHTML = buttonIconSvg;
    button.setAttribute('aria-label', 'AFK (離席中)');
    button.setAttribute('data-afk-button', 'true');
    button.addEventListener('click', toggleAfk);
    return button;
}

/**
 * Get current microphone state
 */
function getMicState(): boolean | null {
    const micButtons = document.querySelectorAll<HTMLElement>('[data-is-muted]');
    if (micButtons.length === 0) {
        return null;
    }
    const micButton = micButtons[0];
    return micButton.getAttribute('data-is-muted') === 'true';
}

/**
 * Set microphone state
 */
function setMicState(shouldMute: boolean): void {
    const micButtons = document.querySelectorAll<HTMLElement>('[data-is-muted]');
    if (micButtons.length === 0) {
        console.warn('AFK Extension: Mic button not found');
        return;
    }

    const micButton = micButtons[0];
    const isMuted = micButton.getAttribute('data-is-muted') === 'true';

    // 現在の状態と目標の状態が異なる場合のみクリック
    if (shouldMute && !isMuted) {
        (micButton as HTMLButtonElement).click();
        console.log('AFK Extension: Muted microphone');
    } else if (!shouldMute && isMuted) {
        (micButton as HTMLButtonElement).click();
        console.log('AFK Extension: Unmuted microphone');
    }
}

/**
 * Close chat panel
 */
function closeChat(): void {
    const chatButtonSelectors = [
        'button[aria-label*="全員とチャット"]',
        'button[aria-label*="チャット"]',
        'button[aria-label*="Chat"]',
        'button[data-panel-id="2"]'
    ];

    for (const selector of chatButtonSelectors) {
        const buttons = document.querySelectorAll<HTMLElement>(selector);
        for (const btn of buttons) {
            // aria-expanded="true"のボタンを探す（チャットが開いている）
            if (btn.getAttribute('aria-expanded') === 'true') {
                btn.click();
                console.log('AFK Extension: Closed chat');
                return;
            }
        }
    }
}

/**
 * Send chat message
 */
async function sendChatMessage(message: string): Promise<boolean> {
    try {
        // まずチャット入力フィールドを探す（チャットを開かずに）
        let chatInput: HTMLTextAreaElement | HTMLElement | null = null;
        const chatInputSelectors = [
            'textarea[aria-label*="メッセージ"]',
            'textarea[aria-label*="message"]',
            'textarea[placeholder*="メッセージ"]',
            'textarea[placeholder*="message"]',
            '[contenteditable="true"][aria-label*="メッセージ"]',
            '[contenteditable="true"][aria-label*="message"]'
        ];

        // チャット入力フィールドを探す
        for (const selector of chatInputSelectors) {
            chatInput = document.querySelector<HTMLTextAreaElement | HTMLElement>(selector);
            if (chatInput) break;
        }

        // チャット入力フィールドが見つからない場合のみチャットを開く
        if (!chatInput) {
            console.log('AFK Extension: Chat input not found, trying to open chat...');
            const chatButtonSelectors = [
                'button[aria-label*="全員とチャット"]',
                'button[aria-label*="チャット"]',
                'button[aria-label*="Chat"]',
                'button[data-panel-id="2"]'
            ];

            let chatButton: HTMLElement | null = null;

            for (const selector of chatButtonSelectors) {
                const buttons = document.querySelectorAll<HTMLElement>(selector);
                for (const btn of buttons) {
                    // aria-expanded="false"のボタンを探す（チャットが閉じている）
                    if (btn.getAttribute('aria-expanded') === 'false') {
                        chatButton = btn;
                        break;
                    }
                }
                if (chatButton) break;
            }

            if (chatButton) {
                chatButton.click();
                console.log('AFK Extension: Opened chat to send message');
                // チャットが開くまで待機
                await new Promise(resolve => setTimeout(resolve, 1000));

                // 再度チャット入力フィールドを探す
                for (const selector of chatInputSelectors) {
                    chatInput = document.querySelector<HTMLTextAreaElement | HTMLElement>(selector);
                    if (chatInput) break;
                }
            } else {
                console.warn('AFK Extension: Chat button not found');
            }
        }

        if (!chatInput) {
            console.warn('AFK Extension: Chat input not found after opening chat');
            return false;
        }

        // メッセージを入力
        if (chatInput instanceof HTMLTextAreaElement) {
            chatInput.value = message;
            chatInput.dispatchEvent(new Event('input', { bubbles: true }));
        } else {
            chatInput.textContent = message;
            chatInput.dispatchEvent(new Event('input', { bubbles: true }));
        }

        await new Promise(resolve => setTimeout(resolve, 300));

        // 送信ボタンを探してクリック
        const sendButtons = document.querySelectorAll<HTMLButtonElement>('[aria-label*="送信"], [aria-label*="Send"], button[type="submit"]');
        let sendButton: HTMLButtonElement | null = null;

        for (const btn of sendButtons) {
            if (btn.closest('[role="complementary"]') || btn.closest('[role="dialog"]')) {
                sendButton = btn;
                break;
            }
        }

        if (sendButton && !sendButton.disabled) {
            sendButton.click();
            console.log('AFK Extension: Chat message sent');
            return true;
        }

        // Enterキーを送信
        const enterEvent = new KeyboardEvent('keydown', {
            key: 'Enter',
            code: 'Enter',
            keyCode: 13,
            bubbles: true
        });
        chatInput.dispatchEvent(enterEvent);

        console.log('AFK Extension: Chat message sent via Enter');
        return true;
    } catch (e) {
        console.error('AFK Extension: Failed to send chat message', e);
        return false;
    }
}

/**
 * Find sent message by text content
 */
async function findSentMessage(messageText: string): Promise<HTMLElement | null> {
    // チャット履歴から最新のメッセージを検索
    await new Promise(resolve => setTimeout(resolve, 800));

    // 実際のGoogle MeetのHTMLに基づいたセレクター
    const chatMessages = document.querySelectorAll<HTMLElement>('.RLrADb[data-message-id]');

    console.log('AFK Extension: Found ' + chatMessages.length + ' messages in chat');

    // 最新のメッセージから検索（逆順）
    for (let i = chatMessages.length - 1; i >= 0; i--) {
        const messageElement = chatMessages[i];

        // メッセージテキストを正しいセレクターで取得
        const textContainer = messageElement.querySelector('div[jsname="dTKtvb"]');
        const textContent = textContainer?.textContent || messageElement.textContent || '';

        console.log('AFK Extension: Checking message ' + i + ': ' + textContent.trim());

        if (textContent.includes(messageText)) {
            console.log('AFK Extension: Found sent message');
            return messageElement;
        }
    }

    console.warn('AFK Extension: Sent message not found');
    return null;
}

/**
 * Pin message to top of chat
 */
async function pinMessage(messageElement: HTMLElement): Promise<boolean> {
    try {
        console.log('AFK Extension: Starting pin message process');

        // メッセージ要素にホバーして、ピン留めボタンを表示させる
        const mouseEnterEvent = new MouseEvent('mouseenter', { bubbles: true });
        messageElement.dispatchEvent(mouseEnterEvent);

        await new Promise(resolve => setTimeout(resolve, 500));

        // 実際のHTMLに基づいたピン留めボタンセレクター
        const pinButtonSelectors = [
            'button[aria-label="メッセージを固定"][jsname="iJEnyb"]',
            'button[aria-label="メッセージを固定"]',
            'button[jsname="iJEnyb"]'
        ];

        let pinButton: HTMLElement | null = null;

        for (const selector of pinButtonSelectors) {
            const buttons = messageElement.querySelectorAll<HTMLElement>(selector);
            if (buttons.length > 0) {
                pinButton = buttons[0];
                console.log('AFK Extension: Found pin button with selector: ' + selector);
                break;
            }
        }

        if (!pinButton) {
            console.warn('AFK Extension: Pin button not found in message');
            // デバッグ用: メッセージ要素内のボタンをすべてログ出力
            const allButtons = messageElement.querySelectorAll('button');
            console.log('AFK Extension: Found ' + allButtons.length + ' buttons in message:');
            allButtons.forEach((btn, index) => {
                console.log('  Button ' + index + ': aria-label="' + btn.getAttribute('aria-label') + '", jsname="' + btn.getAttribute('jsname') + '"');
            });
            return false;
        }

        console.log('AFK Extension: Clicking pin button');
        pinButton.click();

        await new Promise(resolve => setTimeout(resolve, 300));

        console.log('AFK Extension: Message pinned successfully');
        return true;
    } catch (e) {
        console.error('AFK Extension: Failed to pin message', e);
        return false;
    }
}

/**
 * Unpin message from top of chat
 */
async function unpinMessage(messageElement: HTMLElement): Promise<boolean> {
    try {
        console.log('AFK Extension: Starting unpin message process');

        // メッセージ要素にホバーして、ピン留め解除ボタンを表示させる
        const mouseEnterEvent = new MouseEvent('mouseenter', { bubbles: true });
        messageElement.dispatchEvent(mouseEnterEvent);

        await new Promise(resolve => setTimeout(resolve, 500));

        // ピン留め解除ボタンのセレクター（ピン留め済みの場合は異なるaria-labelになる可能性がある）
        const unpinButtonSelectors = [
            'button[aria-label*="固定を解除"][jsname="iJEnyb"]',
            'button[aria-label*="固定を解除"]',
            'button[aria-label="メッセージの固定を解除"]',
            'button[jsname="iJEnyb"]'
        ];

        let unpinButton: HTMLElement | null = null;

        for (const selector of unpinButtonSelectors) {
            const buttons = messageElement.querySelectorAll<HTMLElement>(selector);
            if (buttons.length > 0) {
                unpinButton = buttons[0];
                console.log('AFK Extension: Found unpin button with selector: ' + selector);
                break;
            }
        }

        if (!unpinButton) {
            console.warn('AFK Extension: Unpin button not found in message');
            // デバッグ用: メッセージ要素内のボタンをすべてログ出力
            const allButtons = messageElement.querySelectorAll('button');
            console.log('AFK Extension: Found ' + allButtons.length + ' buttons in message:');
            allButtons.forEach((btn, index) => {
                console.log('  Button ' + index + ': aria-label="' + btn.getAttribute('aria-label') + '", jsname="' + btn.getAttribute('jsname') + '"');
            });
            return false;
        }

        console.log('AFK Extension: Clicking unpin button');
        unpinButton.click();

        await new Promise(resolve => setTimeout(resolve, 300));

        console.log('AFK Extension: Message unpinned successfully');
        return true;
    } catch (e) {
        console.error('AFK Extension: Failed to unpin message', e);
        return false;
    }
}


/**
 * Show local indicator
 */
function showLocalIndicator(message: string): void {
    hideLocalIndicator();
    const indicator = document.createElement('div');
    indicator.id = 'afk-indicator';
    indicator.style.cssText = `
    position: fixed;
    top: 20px;
    left: 50%;
    transform: translateX(-50%);
    background: rgba(234, 67, 53, 0.9);
    color: white;
    padding: 12px 24px;
    border-radius: 25px;
    font-family: 'Google Sans', Roboto, Arial, sans-serif;
    font-size: 14px;
    font-weight: 500;
    z-index: 999999;
    display: flex;
    align-items: center;
    gap: 8px;
    box-shadow: 0 4px 15px rgba(0,0,0,0.3);
  `;
    indicator.innerHTML = `
    <span style="font-size: 18px;">☕</span>
    <span>${message}</span>
  `;
    document.body.appendChild(indicator);
}

/**
 * Hide local indicator
 */
function hideLocalIndicator(): void {
    const el = document.getElementById('afk-indicator');
    if (el) el.remove();
}

/**
 * Toggle AFK
 */
async function toggleAfk(): Promise<void> {
    state.isAfk = !state.isAfk;

    if (state.isAfk) {
        afkButton?.classList.add('active');

        // 現在のマイク状態を記憶
        state.originalMicState = getMicState();
        console.log(`AFK Extension: Original mic state: ${state.originalMicState ? 'muted' : 'unmuted'}`);

        // マイクをミュート
        setMicState(true);

        // チャットメッセージを送信
        const success = await sendChatMessage('☕ AFK - 離席中です');

        if (success) {
            // メッセージ送信後、少し待ってメッセージ要素を検索
            const messageElement = await findSentMessage('☕ AFK - 離席中です');

            if (messageElement) {
                // メッセージをピン留め
                const pinned = await pinMessage(messageElement);

                if (pinned) {
                    // ピン留めに成功したら、要素を保存
                    state.pinnedMessageElement = messageElement;
                    showLocalIndicator('AFK モード ON - メッセージをピン留めしました');
                } else {
                    showLocalIndicator('AFK モード ON - ピン留めに失敗しました');
                }
            } else {
                showLocalIndicator('AFK モード ON - メッセージが見つかりませんでした');
            }
        } else {
            showLocalIndicator('AFK モード ON - チャットを開いて「☕ AFK - 離席中です」と送信してください');
        }

        console.log('AFK Extension: AFK enabled');
    } else {
        afkButton?.classList.remove('active');

        // ピン留めを解除
        if (state.pinnedMessageElement) {
            const unpinned = await unpinMessage(state.pinnedMessageElement);

            if (unpinned) {
                console.log('AFK Extension: Message unpinned');
            } else {
                console.warn('AFK Extension: Failed to unpin message');
            }

            // 状態をクリア
            state.pinnedMessageElement = null;
        }

        // 復帰メッセージを先に送信
        await sendChatMessage('✅ 戻りました');

        // チャット送信後、少し待ってからマイク状態を復元
        // これによりチャットパネル操作とマイク操作のタイミング競合を回避
        await new Promise(resolve => setTimeout(resolve, 300));

        // 元のマイク状態に戻す
        if (state.originalMicState !== null) {
            setMicState(state.originalMicState);
            console.log(`AFK Extension: Restored mic state to: ${state.originalMicState ? 'muted' : 'unmuted'}`);
        }

        // チャットを閉じる
        setTimeout(() => {
            closeChat();
        }, 500);

        hideLocalIndicator();
        console.log('AFK Extension: AFK disabled');
    }
}

/**
 * Initialize UI
 */
function initUI(): void {
    if (!document.body) {
        setTimeout(initUI, 100);
        return;
    }

    if (document.querySelector('[data-afk-button]')) return;

    // Check if in meeting
    if (!location.pathname.match(/\/[a-z]{3}-[a-z]{4}-[a-z]{3}/i)) {
        setTimeout(initUI, 3000);
        return;
    }

    const container = document.createElement('div');
    container.id = 'afk-button-container';
    container.style.cssText = `
    position: fixed;
    bottom: 100px;
    right: 20px;
    z-index: 999999;
    transition: right 0.3s ease-in-out;
  `;

    afkButton = createAfkButton();
    container.appendChild(afkButton);
    document.body.appendChild(container);

    console.log('AFK Extension: UI initialized');

    // 右側パネルの開閉を監視してボタン位置を調整
    const adjustButtonPosition = () => {
        // 右側パネル全般を検出（実際のGoogle MeetのDOM構造に基づく）
        const sidePanelSelectors = [
            '[data-panel-id="2"][aria-expanded="true"]',  // チャット
            '[data-panel-id="5"][aria-expanded="true"]',  // ミーティングの詳細
            '[data-panel-id="10"][aria-expanded="true"]', // 会議ツール
            '[data-panel-id="16"][aria-expanded="true"]', // 主催者用ボタン
            '[data-panel-id="1"][aria-expanded="true"]',  // 参加者リスト（念のため）
            '[role="complementary"]', // 一般的なサイドパネル
        ];

        let isPanelOpen = false;
        for (const selector of sidePanelSelectors) {
            if (document.querySelector(selector)) {
                isPanelOpen = true;
                break;
            }
        }

        if (isPanelOpen) {
            // 右側パネルが開いている場合、左にずらす
            container.style.right = '400px';
        } else {
            // パネルが閉じている場合、元の位置に戻す
            container.style.right = '20px';
        }
    };

    // 初期位置を調整
    adjustButtonPosition();

    // 右側パネルの開閉を監視
    const panelObserver = new MutationObserver(() => {
        adjustButtonPosition();
    });

    // body全体を監視（パネルボタンのaria-expanded属性の変化を検出）
    panelObserver.observe(document.body, {
        attributes: true,
        attributeFilter: ['aria-expanded'],
        subtree: true
    });

    // Watch for button removal
    const observer = new MutationObserver(() => {
        if (!document.querySelector('[data-afk-button]')) {
            setTimeout(initUI, 1000);
        }
    });

    observer.observe(document.body, { childList: true, subtree: true });
}

// Start when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(initUI, 3000));
} else {
    setTimeout(initUI, 3000);
}

// Handle URL changes
let lastUrl = location.href;
const urlObserver = new MutationObserver(() => {
    if (location.href !== lastUrl) {
        lastUrl = location.href;
        state.isAfk = false;
        state.pinnedMessageElement = null;
        hideLocalIndicator();
        setTimeout(initUI, 3000);
    }
});

urlObserver.observe(document, { subtree: true, childList: true });
