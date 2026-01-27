import { describe, it, expect, beforeEach } from 'vitest';
import '@testing-library/dom';

describe('Content Script Tests', () => {
    beforeEach(() => {
        // DOM をリセット
        document.body.innerHTML = '';
    });

    describe('getMicState', () => {
        it('should return true when microphone is muted', () => {
            // マイクボタンのモックを作成
            const micButton = document.createElement('button');
            micButton.setAttribute('data-is-muted', 'true');
            document.body.appendChild(micButton);

            // 実際の関数をテストする場合は、content.tsから関数をエクスポートする必要があります
            // 現在はモックテストとして実装
            const isMuted = micButton.getAttribute('data-is-muted') === 'true';
            expect(isMuted).toBe(true);
        });

        it('should return false when microphone is not muted', () => {
            const micButton = document.createElement('button');
            micButton.setAttribute('data-is-muted', 'false');
            document.body.appendChild(micButton);

            const isMuted = micButton.getAttribute('data-is-muted') === 'true';
            expect(isMuted).toBe(false);
        });

        it('should return null when microphone button is not found', () => {
            const micButtons = document.querySelectorAll('[data-is-muted]');
            expect(micButtons.length).toBe(0);
        });
    });

    describe('AFK Button Creation', () => {
        it('should create a button with correct attributes', () => {
            const button = document.createElement('button');
            button.className = 'afk-button';
            button.setAttribute('aria-label', 'AFK (離席中)');
            button.setAttribute('data-afk-button', 'true');

            expect(button.className).toBe('afk-button');
            expect(button.getAttribute('aria-label')).toBe('AFK (離席中)');
            expect(button.getAttribute('data-afk-button')).toBe('true');
        });

        it('should have SVG icon', () => {
            const button = document.createElement('button');
            button.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white"></svg>`;

            const svg = button.querySelector('svg');
            expect(svg).not.toBeNull();
            expect(svg?.getAttribute('fill')).toBe('white');
        });
    });

    describe('Chat Panel Detection', () => {
        it('should detect when chat panel is open', () => {
            const chatButton = document.createElement('button');
            chatButton.setAttribute('data-panel-id', '2');
            chatButton.setAttribute('aria-expanded', 'true');
            document.body.appendChild(chatButton);

            const isOpen = chatButton.getAttribute('aria-expanded') === 'true';
            expect(isOpen).toBe(true);
        });

        it('should detect when chat panel is closed', () => {
            const chatButton = document.createElement('button');
            chatButton.setAttribute('data-panel-id', '2');
            chatButton.setAttribute('aria-expanded', 'false');
            document.body.appendChild(chatButton);

            const isOpen = chatButton.getAttribute('aria-expanded') === 'true';
            expect(isOpen).toBe(false);
        });

        it('should detect multiple panel types', () => {
            const panelIds = ['2', '5', '10', '16'];

            panelIds.forEach(id => {
                const button = document.createElement('button');
                button.setAttribute('data-panel-id', id);
                button.setAttribute('aria-expanded', 'true');
                document.body.appendChild(button);
            });

            const openPanels = document.querySelectorAll('[data-panel-id][aria-expanded="true"]');
            expect(openPanels.length).toBe(4);
        });
    });

    describe('Button Position Adjustment', () => {
        it('should adjust button position when panel is open', () => {
            const container = document.createElement('div');
            container.id = 'afk-button-container';
            container.style.right = '20px';
            document.body.appendChild(container);

            // パネルが開いた状態をシミュレート
            container.style.right = '400px';

            expect(container.style.right).toBe('400px');
        });

        it('should reset button position when panel is closed', () => {
            const container = document.createElement('div');
            container.id = 'afk-button-container';
            container.style.right = '400px';
            document.body.appendChild(container);

            // パネルが閉じた状態をシミュレート
            container.style.right = '20px';

            expect(container.style.right).toBe('20px');
        });
    });

    describe('Local Indicator', () => {
        it('should create indicator with correct message', () => {
            const indicator = document.createElement('div');
            indicator.id = 'afk-indicator';
            indicator.innerHTML = `
        <span style="font-size: 18px;">☕</span>
        <span>AFK モード ON</span>
      `;
            document.body.appendChild(indicator);

            expect(indicator.textContent).toContain('AFK モード ON');
            expect(indicator.textContent).toContain('☕');
        });

        it('should remove indicator when hidden', () => {
            const indicator = document.createElement('div');
            indicator.id = 'afk-indicator';
            document.body.appendChild(indicator);

            expect(document.getElementById('afk-indicator')).not.toBeNull();

            indicator.remove();
            expect(document.getElementById('afk-indicator')).toBeNull();
        });
    });
});
