/**
 * Renders a standard Entity panel (e.g., Module, Function)
 * Expects an entity object matching the JSON schema.
 */
export function renderEntityPanel(entity, database) {
    if (!entity) return `<div class="p-8 text-muted">Entity not found.</div>`;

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
                        const dep = database.entities[depId];
                        return `<button data-navigate="${depId}" class="entity-link px-3 py-2 bg-surface hover:bg-white/5 border border-white/5 hover:border-white/20 transition-all rounded text-sm text-gray-300 flex items-center gap-2">
                                   <span class="w-1 h-1 bg-white/30 rounded-full"></span> 
                                   ${dep ? dep.name : depId}
                                </button>`;
                    }).join('')}
                </div>
            </div>
        `;
    }

    // 3. Technical Exports (For Modules)
    if (entity.exports && entity.exports.length > 0) {
        html += `
            <div class="space-y-3 mt-8">
                <h3 class="text-xs font-mono uppercase tracking-widest text-white/50">Exposes (APIs / Functions / Classes)</h3>
                <div class="grid grid-cols-1 gap-2">
                    ${entity.exports.map(expId => {
                        const exp = database.entities[expId];
                        return `<div data-navigate="${expId}" class="entity-link cursor-pointer p-3 bg-surface border border-white/5 hover:border-white/20 transition-all rounded flex justify-between items-center group">
                            <div>
                                <div class="text-sm text-gray-200 font-mono group-hover:text-white">${exp ? exp.name : expId}</div>
                                <div class="text-xs text-muted mt-1 truncate">${exp ? exp.description : ''}</div>
                            </div>
                            <span class="text-white/20 group-hover:text-white/60">&rarr;</span>
                        </div>`;
                    }).join('')}
                </div>
            </div>
        `;
    }

    // 4. Detailed Markdown Body (if available)
    if (entity.markdownContent) {
        html += `
            <div class="mt-10 pt-6 border-t border-white/10 prose prose-invert prose-p:text-muted prose-headings:text-white/90 prose-a:text-white max-w-none">
                ${entity.markdownContent}
            </div>
        `;
    }

    // 5. Flow Sequence (If Flow)
    if (entity.type === 'Flow' && entity.sequence) {
        html += `
            <div class="mt-8 space-y-4">
                <h3 class="text-xs font-mono uppercase tracking-widest text-white/50">Execution Pipeline</h3>
                <div class="border-l border-white/10 ml-2 pl-6 space-y-6 relative">
                    ${entity.sequence.map((seq) => {
                        const target = database.entities[seq.entityId];
                        return `
                        <div class="relative">
                            <div class="absolute -left-[30px] top-1 w-2 h-2 bg-white rounded-full shadow-[0_0_8px_white]"></div>
                            <div class="text-[10px] font-mono text-muted mb-1">Step ${seq.step} &mdash; <button data-navigate="${seq.entityId}" class="entity-link hover:text-white hover:underline">${target ? target.name : seq.entityId}</button></div>
                            <div class="text-sm text-gray-200">${seq.action}</div>
                        </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }

    html += `</div>`;
    return html;
}
