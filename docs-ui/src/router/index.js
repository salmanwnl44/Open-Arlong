import { store } from '../data/store.js';
import { renderEntityPanel } from '../renderers/templates/EntityPanel.js';

class Router {
    constructor() {
        this.slideover = document.getElementById('entity-slideover');
        this.panelContent = document.getElementById('entity-panel-content');
        this.closeBtn = document.getElementById('close-slideover');
        
        this.initialized = false;
    }

    init() {
        if (this.initialized) return;

        window.addEventListener('hashchange', () => this.handleHashChange());
        
        // Wiring UI Events for the slideover
        if (this.closeBtn) {
            this.closeBtn.addEventListener('click', () => {
                window.location.hash = ''; // Clear hash triggers the close animation
            });
        }

        // Delegated listener for generic dynamic entity links (any part of the app)
        document.addEventListener('click', (e) => {
            const link = e.target.closest('.entity-link');
            if (link) {
                e.preventDefault();
                const id = link.dataset.navigate || link.getAttribute('href')?.replace('#/entity/', '');
                if (id) {
                    window.location.hash = `#/entity/${id}`;
                }
            }
        });

        // Check initial hash on load
        this.handleHashChange();
        this.initialized = true;
    }

    async handleHashChange() {
        const hash = window.location.hash;
        
        if (hash.startsWith('#/entity/')) {
            const entityId = hash.replace('#/entity/', '');
            const entityData = store.getEntity(entityId);
            
            if (entityData) {
                // Pre-open the panel with a skeleton/loading state
                this.panelContent.innerHTML = `<div class="p-8 text-center text-white/50 animate-pulse font-mono text-sm tracking-widest uppercase mt-20 border border-white/5 mx-6 rounded py-12">Retrieving Intel...</div>`;
                this.openPanel();

                const renderData = { ...entityData };

                if (renderData.markdownUrl) {
                    const parsedHtml = await import('../utils/markdown.js').then(m => m.fetchMarkdown(renderData.markdownUrl));
                    if (parsedHtml) {
                        renderData.markdownContent = parsedHtml;
                    }
                }

                // Give a tiny delay just so the fetching feels architectural if it was locally cached super fast
                setTimeout(() => {
                    this.panelContent.innerHTML = renderEntityPanel(renderData, store);
                }, 150);
            } else {
                this.panelContent.innerHTML = `<div class="p-8 text-muted">Entity <strong>${entityId}</strong> not found in Database.</div>`;
                this.openPanel();
            }
        } else {
            this.closePanel();
        }
    }

    openPanel() {
        if (this.slideover) {
            this.slideover.classList.remove('translate-x-full');
            document.body.style.overflow = 'hidden'; // prevent scrolling behind it
        }
    }

    closePanel() {
        if (this.slideover) {
            this.slideover.classList.add('translate-x-full');
            document.body.style.overflow = '';
        }
    }
}

export const router = new Router();
