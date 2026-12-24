import { isClassic } from './story/content.js';

if (isClassic(location.search)) {
  for (const font of ['long-cang','great-vibes']) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = `https://cdn.jsdelivr.net/npm/@fontsource/${font}/index.css`;
    document.head.append(link);
  }
  import('./main.js').then(() => document.body.classList.add('ready'));
} else {
  import('./story/story.js');
}
