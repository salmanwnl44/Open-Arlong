export function renderModule(entity, store) {
    const deps = entity.dependencies ? entity.dependencies.map(id => store.getEntity(id)).filter(Boolean) : [];
    const exportsList = entity.exports ? entity.exports.map(id => store.getEntity(id)).filter(Boolean) : [];
    
    const layerEntity = entity.layer ? store.getEntity(entity.layer) : null;
    const layerName = layerEntity ? layerEntity.name : (entity.layer || 'Unknown Layer');

    return `
        <div class="animate-fade-in entity-module">
            <header class="mb-8 border-b border-white/10 pb-6">
                <div class="text-[10px] uppercase font-mono tracking-widest text-blue-400 mb-2 border border-blue-400/20 px-2 py-0.5 rounded inline-block">Module &bull; ${layerName}</div>
                <h2 class="text-4xl font-bold text-white mb-4">${entity.name}</h2>
                <p class="text-lg text-muted font-light leading-relaxed">${entity.description}</p>
                
                ${entity.tags && entity.tags.length > 0 ? `
                    <div class="mt-4 flex flex-wrap gap-2">
                        ${entity.tags.map(tag => `<span class="px-2 py-1 bg-white/5 border border-white/10 rounded text-[10px] uppercase font-mono tracking-widest text-gray-400">#${tag}</span>`).join('')}
                    </div>
                ` : ''}
            </header>

            ${deps.length > 0 ? `
                <section class="mb-10">
                    <h3 class="text-xs uppercase font-mono text-white/50 mb-4 flex items-center gap-2">
                        <span class="w-full h-px bg-white/5"></span>
                        Internal Dependencies
                        <span class="w-full h-px bg-white/5"></span>
                    </h3>
                    <div class="flex flex-wrap gap-2">
                        ${deps.map(dep => `
                            <a href="#/entity/${dep.id}" class="px-3 py-1.5 bg-surface border border-white/10 hover:border-white/30 hover:bg-white/5 transition-colors rounded text-sm text-gray-300 flex items-center gap-2 group">
                                <span class="w-1.5 h-1.5 rounded-full bg-blue-500/30 group-hover:bg-blue-400 transition-colors"></span>
                                ${dep.name}
                            </a>
                        `).join('')}
                    </div>
                </section>
            ` : ''}

            ${exportsList.length > 0 ? `
                <section class="mb-10">
                    <h3 class="text-xs uppercase font-mono text-white/50 mb-4 flex items-center gap-2">
                        <span class="w-full h-px bg-white/5"></span>
                        Exposed Interfaces
                        <span class="w-full h-px bg-white/5"></span>
                    </h3>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                        ${exportsList.map(exp => `
                            <a href="#/entity/${exp.id}" class="block p-4 bg-surface border border-white/5 hover:border-blue-500/30 hover:bg-[#050510] transition-all rounded group relative overflow-hidden">
                                <div class="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                <div class="relative z-10">
                                    <div class="text-[10px] font-mono text-white/30 mb-1 uppercase tracking-wider">${exp.type}</div>
                                    <div class="text-sm font-mono text-white/90 group-hover:text-blue-300 transition-colors mb-1">${exp.name}</div>
                                    <div class="text-xs text-muted leading-relaxed line-clamp-2">${exp.description}</div>
                                </div>
                            </a>
                        `).join('')}
                    </div>
                </section>
            ` : ''}

            ${entity.markdownContent ? `
                <section class="mt-12 pt-8 border-t border-white/10 prose prose-invert prose-p:text-muted prose-headings:text-white/90 prose-a:text-blue-400 prose-a:no-underline hover:prose-a:underline max-w-none prose-pre:bg-[#050505] prose-pre:border prose-pre:border-white/10 prose-code:text-emerald-300">
                    ${entity.markdownContent}
                </section>
            ` : ''}
        </div>
    `;
}
