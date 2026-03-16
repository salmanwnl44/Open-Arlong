import { marked } from 'marked';
import DOMPurify from 'dompurify';

export async function fetchMarkdown(url) {
    if (!url) return null;
    try {
        const response = await fetch(url);
        if (!response.ok) {
            console.warn(`Could not fetch markdown from ${url}: ${response.statusText}`);
            return null;
        }
        const text = await response.text();
        const html = marked.parse(text);
        return DOMPurify.sanitize(html);
    } catch (e) {
        console.error("Markdown fetch error:", e);
        return null;
    }
}
