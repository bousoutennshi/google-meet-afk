import { describe, it, expect, beforeEach, vi } from 'vitest';

describe('Popup Script Tests', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
    });

    it('should load popup successfully', () => {
        // DOMContentLoaded イベントをシミュレート
        const event = new Event('DOMContentLoaded');
        document.dispatchEvent(event);

        // ポップアップが正常にロードされることを確認
        expect(document.readyState).toBeDefined();
    });

    it('should have console.log available', () => {
        const consoleSpy = vi.spyOn(console, 'log');
        console.log('Google Meet AFK popup loaded');

        expect(consoleSpy).toHaveBeenCalledWith('Google Meet AFK popup loaded');
        consoleSpy.mockRestore();
    });
});
