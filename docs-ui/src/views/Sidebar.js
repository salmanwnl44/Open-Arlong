import { store } from '../data/store.js';

export class Sidebar {
    constructor(containerId) {
        this.containerInfo = document.getElementById(containerId);
    }

    render() {
        if (!this.containerInfo) return;

        const layers = store.getEntitiesByType('Layer');
        
        let html = `<div class="p-6 space-y-6">`;
        
        html += `
            <div class="mb-4">
                <h3 class="text-[10px] font-mono tracking-widest uppercase text-white/50 mb-2">System Navigator</h3>
            </div>
        `;

        layers.forEach(layer => {
            const modules = store.getModulesByLayer(layer.id);
            
            html += `
                <div class="space-y-2">
                    <div class="text-xs font-bold text-white/80 uppercase tracking-wider flex items-center gap-2 cursor-pointer group">
                        <span class="w-1.5 h-1.5 bg-blue-500/50 rounded-full group-hover:bg-blue-400"></span>
                        ${layer.name}
                    </div>
                    <div class="pl-3.5 border-l border-white/10 space-y-1 ml-1">
                        ${modules.map(mod => `
                            <a href="#/entity/${mod.id}" class="block text-sm text-muted hover:text-white py-1 transition-colors entity-link" data-navigate="${mod.id}">
                                ${mod.name}
                            </a>
                        `).join('')}
                    </div>
                </div>
            `;
        });

        html += `</div>`;
        this.containerInfo.innerHTML = html;
    }
}
