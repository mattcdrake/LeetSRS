import { bootstrapContent } from '@/content/bootstrap';

export default defineContentScript({
  matches: ['*://*.leetcode.com/*', '*://*.leetcode.cn/*', 'https://neetcode.io/*'],
  runAt: 'document_idle',
  cssInjectionMode: 'ui',
  main: bootstrapContent,
});
