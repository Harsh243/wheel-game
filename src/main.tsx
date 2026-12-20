import { createRoot } from 'react-dom/client';
import './index.css';

function showError(err: unknown) {
  const el = document.getElementById('root')!;
  el.innerHTML = '';
  const pre = document.createElement('pre');
  pre.style.cssText = 'white-space:pre-wrap;padding:24px;color:#ffb4a2;font:14px/1.5 monospace';
  pre.textContent = String(err instanceof Error ? err.message : err);
  el.appendChild(pre);
}

// App is loaded dynamically so that content validation errors (a bad edit to a JSON file
// in src/content) show up on the page as a readable message instead of a blank screen.
import('./App')
  .then(({ default: App }) => createRoot(document.getElementById('root')!).render(<App />))
  .catch(showError);
