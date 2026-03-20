import { defineContentScript } from 'wxt/utils/define-content-script';
import { extractPageContent } from '@/lib/engine/content-extractor';
import { EngagementTracker } from '@/lib/engine/engagement-tracker';

export default defineContentScript({
  matches: ['<all_urls>'],
  runAt: 'document_idle',
  main() {
    const tracker = new EngagementTracker();

    // Respond to content extraction requests
    browser.runtime.onMessage.addListener((message) => {
      if (message.type === 'EXTRACT_CONTENT') {
        return Promise.resolve(extractPageContent());
      }
    });

    // Send engagement updates every 10 seconds
    const interval = setInterval(() => {
      const data = tracker.getSnapshot();
      if (data.timeSpentMs < 5000) return; // Don't send if less than 5s

      browser.runtime.sendMessage({
        type: 'ENGAGEMENT_UPDATE',
        payload: {
          tabId: -1, // Background will use sender.tab.id
          data,
        },
      }).catch(() => {
        // Extension context invalidated
        clearInterval(interval);
      });
    }, 10_000);

    // Cleanup on unload
    window.addEventListener('beforeunload', () => {
      clearInterval(interval);
    });
  },
});
