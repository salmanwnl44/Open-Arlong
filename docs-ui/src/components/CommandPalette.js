import { store } from '../data/store.js';

export class CommandPalette {
    constructor() {
        this.palette = document.getElementById('command-palette');
        this.backdrop = document.getElementById('command-palette-backdrop');
        this.modal = document.getElementById('command-palette-modal');
        this.searchInput = document.getElementById('search-input');
        this.searchResults = document.getElementById('search-results');
        this.filters = document.querySelectorAll('#search-filters button');
        
        this.isOpen = false;
        this.currentFilter = 'all';
    }

    init() {
        if (!this.palette) return;

        // Toggle via CMD/CTRL + K
        window.addEventListener('keydown', (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                this.toggle();
            }
            if (e.key === 'Escape' && this.isOpen) {
                this.close();
            }
        });

        // Close via backdrop
        this.backdrop.addEventListener('click', () => this.close());

        // Input search execution
        this.searchInput.addEventListener('input', (e) => this.handleSearch(e.target.value));

        // Filter tags
        this.filters.forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Style update
                this.filters.forEach(b => {
                    b.classList.remove('bg-white', 'text-black');
                    b.classList.add('bg-white/5', 'text-muted');
                });
                e.target.classList.remove('bg-white/5', 'text-muted');
                e.target.classList.add('bg-white', 'text-black');

                // State update
                this.currentFilter = e.target.dataset.filter;
                this.handleSearch(this.searchInput.value);
            });
        });

        // Listen for internal routing links inside the search panel
        this.searchResults.addEventListener('click', (e) => {
             const link = e.target.closest('.entity-link');
             if(link) {
                 this.close();
             }
        });
    }

    toggle() {
        if (this.isOpen) this.close();
        else this.open();
    }

    open() {
        this.isOpen = true;
        this.palette.classList.remove('hidden');
        
        // requestAnimationFrame ensures display block happens before transitions trigger
        requestAnimationFrame(() => {
            this.backdrop.classList.remove('opacity-0');
            this.modal.classList.remove('opacity-0', 'scale-95');
            this.modal.classList.add('scale-100');
            this.searchInput.focus();
        });
    }

    close() {
        this.isOpen = false;
        this.backdrop.classList.add('opacity-0');
        this.modal.classList.add('opacity-0', 'scale-95');
        this.modal.classList.remove('scale-100');
        
        setTimeout(() => {
            if (!this.isOpen) {
                this.palette.classList.add('hidden');
            }
        }, 200); // Wait for CSS transition
    }

    handleSearch(query) {
        if (!query || query.trim().length === 0) {
            this.renderEmptyState();
            return;
        }

        const results = store.search(query);
        
        let filteredResults = results;
        if (this.currentFilter !== 'all') {
            filteredResults = results.filter(item => item.entity.type === this.currentFilter);
        }

        if (filteredResults.length === 0) {
            this.renderNoMatches();
            return;
        }

        this.renderResults(filteredResults);
    }

    renderEmptyState() {
        this.searchResults.innerHTML = `
            <div class="p-8 text-center text-white/30 text-sm font-mono flex flex-col items-center gap-3">
                <i data-lucide="compass" class="w-8 h-8 opacity-50"></i>
                Start typing to explore the system
            </div>
        `;
        if (window.lucide) window.lucide.createIcons();
    }

    renderNoMatches() {
        this.searchResults.innerHTML = `
            <div class="p-8 text-center text-white/50 text-sm font-mono">
                No architectural components found matching your query and filters.
            </div>
        `;
    }

    renderResults(scoredResults) {
        const html = scoredResults.slice(0, 15).map(({ entity }) => {
            // Pick a color based on entity type
            let color = 'white';
            if (entity.type === 'Module') color = 'blue-400';
            if (entity.type === 'Layer') color = 'emerald-400';
            if (entity.type === 'Function') color = 'purple-400';
            if (entity.type === 'Class') color = 'yellow-500';

            return `
                <a href="#/entity/${entity.id}" class="entity-link block border-b border-white/5 hover:bg-white/5 transition-colors p-4 group">
                    <div class="flex items-center justify-between mb-1">
                        <span class="font-mono text-${color} group-hover:text-white transition-colors">${entity.name}</span>
                        <span class="text-[10px] uppercase font-mono tracking-widest text-white/30 border border-white/10 px-2 rounded">${entity.type}</span>
                    </div>
                    <div class="text-xs text-muted font-light line-clamp-1 truncate">${entity.description}</div>
                </a>
            `;
        }).join('');

        this.searchResults.innerHTML = html;
    }
}
