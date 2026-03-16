// Data Store for Open-Arlong Documentation Framework
import targetData from './db.json';

class DataStore {
    constructor() {
        this.data = null;
        this.index = new Map(); // Fast lookup Map cache
        this.layers = [];
        this.modules = [];
        this.functions = [];
        this.classes = [];
        this.flows = [];
        this.initialized = false;
    }

    async init() {
        if (this.initialized) return;
        
        // In a real scenario, this could be a fetch() call to load db.json dynamically
        // Currently, we import it directly via Vite
        this.data = targetData;
        this.buildIndexes();
        this.initialized = true;
    }

    buildIndexes() {
        if (!this.data || !this.data.entities) return;

        Object.keys(this.data.entities).forEach(key => {
            const entity = this.data.entities[key];
            this.index.set(entity.id, entity);

            // Group by type
            switch (entity.type) {
                case 'Layer':
                    this.layers.push(entity);
                    break;
                case 'Module':
                    this.modules.push(entity);
                    break;
                case 'Function':
                    this.functions.push(entity);
                    break;
                case 'Class':
                    this.classes.push(entity);
                    break;
                case 'Flow':
                    this.flows.push(entity);
                    break;
            }
        });
    }

    // Get a specific entity by ID
    getEntity(id) {
        return this.index.get(id) || null;
    }

    // Get all entities of a specific type (e.g. 'Module')
    getEntitiesByType(type) {
        switch (type) {
            case 'Layer': return this.layers;
            case 'Module': return this.modules;
            case 'Function': return this.functions;
            case 'Class': return this.classes;
            case 'Flow': return this.flows;
            default: return [];
        }
    }

    // Get modules belonging to a specific layer
    getModulesByLayer(layerId) {
        return this.modules.filter(m => m.layer === layerId);
    }

    // Comprehensive search across ID, name, description, and tags
    search(query) {
        if (!query || query.trim() === '') return [];
        
        const q = query.toLowerCase().trim();
        const results = [];

        this.index.forEach(entity => {
            let score = 0;
            
            // Exact ID match gets highest priority
            if (entity.id.toLowerCase() === q) score += 100;
            
            // Name match
            if (entity.name && entity.name.toLowerCase().includes(q)) score += 50;
            
            // Description match
            if (entity.description && entity.description.toLowerCase().includes(q)) score += 10;
            
            // Tag match
            if (entity.tags && entity.tags.some(t => t.toLowerCase() === q)) score += 20;

            if (score > 0) {
                results.push({ entity, score });
            }
        });

        // Sort by relevance score
        return results.sort((a, b) => b.score - a.score).map(r => r.entity);
    }
    
    // Returns data formatted for D3 graph rendering
    getGraphData() {
        const nodes = [];
        const links = [];
        
        const idMap = new Map();
        
        this.modules.forEach(m => {
             // Create nodes for modules
             const node = {
                 id: m.id,
                 name: m.name,
                 layer: m.layer,
                 val: 1 // base size
             };
             nodes.push(node);
             idMap.set(m.id, true);
        });

        // Add links
        this.modules.forEach(m => {
            if (m.dependencies && m.dependencies.length > 0) {
                m.dependencies.forEach(depId => {
                    // Only add link if target node exists
                    if (idMap.has(depId)) {
                        links.push({
                            source: m.id,
                            target: depId
                        });
                        
                        // Increase size of the target node (more dependencies = bigger node)
                        const targetNode = nodes.find(n => n.id === depId);
                        if(targetNode) targetNode.val += 0.5;
                    }
                });
            }
        });

        return { nodes, links };
    }
}

// Export a singleton instance
export const store = new DataStore();
