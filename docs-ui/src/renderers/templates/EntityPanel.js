import { renderModule } from './Module.js';

/**
 * Main dispatcher for entity templates
 */
export function renderEntityPanel(entity, store) {
    if (!entity) return `<div class="p-8 text-muted">Entity not found.</div>`;

    switch (entity.type) {
        case 'Module': return renderModule(entity, store);
        case 'Function': return renderFunction(entity, store);
        case 'Class': return renderClass(entity, store);
        case 'Flow': return renderFlow(entity, store);
        case 'Layer': return renderLayer(entity, store);
        default: return renderGeneric(entity, store);
    }
}

// Fallback Generic Renderer
function renderGeneric(entity, store) {
    // 1. Header & Metadata
    let html = `
        <div class="animate-fade-in space-y-6">
            <header class="border-b border-white/10 pb-6 mb-6">
                <div class="flex items-center gap-3 mb-2">
                    <span class="px-2 py-1 bg-white/10 border border-white/10 rounded text-[10px] font-mono tracking-widest uppercase text-white/70">
                        ${entity.type}
                    </span>
                    ${entity.layer ? `<span class="px-2 py-1 bg-transparent border border-white/5 rounded text-[10px] font-mono tracking-widest uppercase text-muted">Layer: ${entity.layer.split(':')[1]}</span>` : ''}
                </div>
                <h2 class="text-3xl font-bold text-white tracking-tight">${entity.name}</h2>
                <p class="text-muted mt-3 leading-relaxed font-light">${entity.description}</p>
            </header>
    `;

    // 2. Dependencies & Relationships Section
    if (entity.dependencies && entity.dependencies.length > 0) {
        html += `
            <div class="space-y-3">
                <h3 class="text-xs font-mono uppercase tracking-widest text-white/50 border-white/10">Dependencies</h3>
                <div class="flex flex-wrap gap-2">
                    ${entity.dependencies.map(depId => {
                        const dep = store.getEntity(depId);
                        return `<a href="#/entity/${depId}" class="entity-link px-3 py-2 bg-surface hover:bg-white/5 border border-white/5 hover:border-white/20 transition-all rounded text-sm text-gray-300 flex items-center gap-2">
                                   <span class="w-1 h-1 bg-white/30 rounded-full"></span> 
                                   ${dep ? dep.name : depId}
                                </a>`;
                    }).join('')}
                </div>
            </div>
        `;
    }

    if (entity.exports && entity.exports.length > 0) {
        html += `
            <div class="space-y-3 mt-8">
                <h3 class="text-xs font-mono uppercase tracking-widest text-white/50">Exposes (APIs / Functions / Classes)</h3>
                <div class="grid grid-cols-1 gap-2">
                    ${entity.exports.map(expId => {
                        const exp = store.getEntity(expId);
                        return `<a href="#/entity/${expId}" class="entity-link cursor-pointer p-3 bg-surface border border-white/5 hover:border-white/20 transition-all rounded flex justify-between items-center group">
                            <div>
                                <div class="text-sm text-gray-200 font-mono group-hover:text-white">${exp ? exp.name : expId}</div>
                                <div class="text-xs text-muted mt-1 truncate">${exp ? exp.description : ''}</div>
                            </div>
                            <span class="text-white/20 group-hover:text-white/60">&rarr;</span>
                        </a>`;
                    }).join('')}
                </div>
            </div>
        `;
    }

    if (entity.markdownContent) {
        html += `
            <div class="mt-10 pt-6 border-t border-white/10 prose prose-invert prose-p:text-muted prose-headings:text-white/90 prose-a:text-white max-w-none">
                ${entity.markdownContent}
            </div>
        `;
    }

    html += `</div>`;
    return html;
}

// Basic Function Template Stub
function renderFunction(entity, store) {
    const callers = entity.callers ? entity.callers.map(id => store.getEntity(id)).filter(Boolean) : [];
    
    let html = `
        <div class="animate-fade-in">
            <header class="mb-8 border-b border-white/10 pb-6">
                <div class="text-[10px] uppercase font-mono tracking-widest text-purple-400 mb-2">Function &bull; ${entity.async ? 'Async' : 'Sync'}</div>
                <h2 class="text-3xl font-bold text-white mb-2 font-mono">${entity.name}</h2>
                <div class="text-xs font-mono text-white/50 mb-4">${entity.sourcePath || ''}</div>
                <p class="text-lg text-muted font-light leading-relaxed">${entity.description}</p>
            </header>

            ${entity.params && entity.params.length > 0 ? `
            <section class="mb-8">
                <h3 class="text-xs uppercase font-mono text-white/50 mb-3 border-b border-white/5 pb-1">Parameters</h3>
                <div class="bg-surface rounded border border-white/5 overflow-hidden">
                    <table class="w-full text-left text-sm">
                        <thead class="bg-white/5 border-b border-white/5 text-muted font-mono text-xs">
                            <tr><th class="p-3 font-normal">Name</th><th class="p-3 font-normal">Type</th><th class="p-3 font-normal">Description</th></tr>
                        </thead>
                        <tbody class="divide-y divide-white/5">
                            ${entity.params.map(p => `
                                <tr>
                                    <td class="p-3 font-mono text-white/90">${p.name}</td>
                                    <td class="p-3 font-mono text-blue-400">${p.type}</td>
                                    <td class="p-3 text-muted">${p.desc}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </section>` : ''}

            ${entity.returns ? `
            <section class="mb-8">
                <h3 class="text-xs uppercase font-mono text-white/50 mb-3 border-b border-white/5 pb-1">Returns</h3>
                <div class="p-4 bg-surface rounded border border-white/5 font-mono text-blue-400 text-sm">
                    ${entity.returns}
                </div>
            </section>` : ''}

            ${callers.length > 0 ? `
            <section class="mb-8">
                <h3 class="text-xs uppercase font-mono text-white/50 mb-3 border-b border-white/5 pb-1">Called By</h3>
                <div class="flex flex-col gap-2">
                    ${callers.map(caller => `
                        <a href="#/entity/${caller.id}" class="entity-link flex items-center gap-3 p-3 bg-surface border border-white/5 hover:border-white/20 transition-all rounded text-sm text-gray-300">
                            <span class="text-[10px] uppercase font-mono text-white/30 w-16">${caller.type}</span>
                            <span>${caller.name}</span>
                        </a>
                    `).join('')}
                </div>
            </section>` : ''}
        </div>
    `;
    return html;
}

// Basic Flow Template Stub
function renderFlow(entity, store) {
    let html = `
        <div class="animate-fade-in">
            <header class="mb-8 border-b border-white/10 pb-6">
                <div class="text-[10px] uppercase font-mono tracking-widest text-emerald-400 mb-2">Flow Sequence</div>
                <h2 class="text-4xl font-bold text-white mb-4">${entity.name}</h2>
                <p class="text-lg text-muted font-light leading-relaxed">${entity.description}</p>
            </header>

            ${entity.sequence ? `
            <section class="mt-8">
                <h3 class="text-xs font-mono uppercase tracking-widest text-white/50 mb-6">Execution Steps</h3>
                <div class="border-l-2 border-white/10 ml-3 pl-8 space-y-8 relative">
                    ${entity.sequence.sort((a,b)=>a.step-b.step).map((seq, i) => {
                        const target = store.getEntity(seq.entityId);
                        return `
                        <div class="relative">
                            <div class="absolute -left-[41px] top-1 w-4 h-4 rounded-full bg-black border-2 ${seq.entityId.includes('core') ? 'border-emerald-500' : 'border-blue-500'} flex items-center justify-center shadow-[0_0_10px_rgba(255,255,255,0.1)]">
                            </div>
                            <div class="text-[10px] font-mono text-white/40 uppercase tracking-widest mb-1">Step 0${seq.step}</div>
                            <div class="p-4 bg-surface border border-white/5 rounded">
                                <a href="#/entity/${seq.entityId}" class="entity-link text-white/90 font-mono text-sm hover:underline hover:text-white">${target ? target.name : seq.entityId}</a>
                                <div class="text-muted mt-2 text-sm">${seq.action}</div>
                            </div>
                        </div>
                        `;
                    }).join('')}
                </div>
            </section>` : ''}
        </div>
    `;
    return html;
}

// Layer Template
function renderLayer(entity, store) {
    const modules = entity.modules ? entity.modules.map(id => store.getEntity(id)).filter(Boolean) : [];
    
    let html = `
        <div class="animate-fade-in entity-layer">
            <header class="mb-8 border-b border-white/10 pb-6">
                <div class="text-[10px] uppercase font-mono tracking-widest text-emerald-400 mb-2 border border-emerald-400/20 px-2 py-0.5 rounded inline-block">Architecture Layer</div>
                <h2 class="text-4xl font-bold text-white mb-4 text-emerald-50">${entity.name}</h2>
                <p class="text-lg text-muted font-light leading-relaxed">${entity.description}</p>
            </header>
            
            ${modules.length > 0 ? `
            <section class="mb-8">
                <h3 class="text-xs uppercase font-mono text-white/50 mb-3 border-b border-white/5 pb-1">Contained Modules</h3>
                <div class="grid grid-cols-1 gap-3">
                    ${modules.map(mod => `
                        <a href="#/entity/${mod.id}" class="entity-link p-4 bg-surface border border-white/5 hover:border-white/20 transition-all rounded block group cursor-pointer">
                            <div class="text-lg text-gray-200 font-bold group-hover:text-emerald-400 transition-colors mb-1">${mod.name}</div>
                            <div class="text-sm text-muted line-clamp-2">${mod.description}</div>
                        </a>
                    `).join('')}
                </div>
            </section>
            ` : ''}
    `;
    
    if (entity.markdownContent) {
        html += `
            <div class="mt-10 pt-6 border-t border-white/10 prose prose-invert prose-p:text-muted prose-headings:text-white/90 prose-a:text-emerald-400 max-w-none">
                ${entity.markdownContent}
            </div>
        `;
    }
    
    html += `</div>`;
    return html;
}

// Class Template
function renderClass(entity, store) {
    const methods = entity.methods ? entity.methods.map(id => store.getEntity(id)).filter(Boolean) : [];
    const fields = entity.fields || [];
    
    let html = `
        <div class="animate-fade-in entity-class">
            <header class="mb-8 border-b border-white/10 pb-6">
                <div class="text-[10px] uppercase font-mono tracking-widest text-yellow-500 mb-2 border border-yellow-500/20 px-2 py-0.5 rounded inline-block">Class &bull; ${entity.layer || 'Unknown'}</div>
                <h2 class="text-3xl font-bold text-white mb-2 font-mono">${entity.name}</h2>
                <div class="text-xs font-mono text-white/50 mb-4">${entity.sourcePath || ''}</div>
                <p class="text-lg text-muted font-light leading-relaxed">${entity.description}</p>
            </header>

            ${fields.length > 0 ? `
            <section class="mb-8">
                <h3 class="text-xs uppercase font-mono text-white/50 mb-3 border-b border-white/5 pb-1">Properties</h3>
                <div class="bg-surface rounded border border-white/5 overflow-hidden">
                    <table class="w-full text-left text-sm">
                        <thead class="bg-white/5 border-b border-white/5 text-muted font-mono text-xs">
                            <tr><th class="p-3 font-normal">Name</th><th class="p-3 font-normal">Type</th><th class="p-3 font-normal">Description</th></tr>
                        </thead>
                        <tbody class="divide-y divide-white/5">
                            ${fields.map(f => `
                                <tr>
                                    <td class="p-3 font-mono text-white/90">${f.name}</td>
                                    <td class="p-3 font-mono text-yellow-500">${f.type}</td>
                                    <td class="p-3 text-muted">${f.desc || ''}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </section>` : ''}

            ${methods.length > 0 ? `
            <section class="mb-8">
                <h3 class="text-xs uppercase font-mono text-white/50 mb-3 border-b border-white/5 pb-1">Methods</h3>
                <div class="flex flex-col gap-2">
                    ${methods.map(m => `
                        <a href="#/entity/${m.id}" class="entity-link flex flex-col gap-1 p-3 bg-surface border border-white/5 hover:border-white/20 transition-all rounded text-sm text-gray-300">
                            <div class="flex justify-between items-center">
                                <span class="font-mono text-blue-400 font-bold">${m.name}</span>
                                <span class="text-[10px] uppercase font-mono text-white/30">${m.async ? 'async' : ''}</span>
                            </div>
                            <span class="text-muted text-xs line-clamp-1">${m.description || ''}</span>
                        </a>
                    `).join('')}
                </div>
            </section>` : ''}
    `;

    if (entity.markdownContent) {
        html += `
            <div class="mt-10 pt-6 border-t border-white/10 prose prose-invert prose-p:text-muted prose-headings:text-white/90 prose-a:text-yellow-500 max-w-none">
                ${entity.markdownContent}
            </div>
        `;
    }
    
    html += `</div>`;
    return html;
}
