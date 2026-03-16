import * as d3 from 'd3';

export function initD3Graph(container, db) {
    if (!container || !db) return;

    // Build data representation from actual dynamic Json DB Schema
    const nodes = [];
    const links = [];

    const entities = Object.values(db.entities);
    
    // Convert entities mapping into standard D3 flat lists
    entities.forEach(entity => {
        // Exclude Flows and pure isolated Functions from the high-layer architecture map to prevent clutter
        if (entity.type !== 'Flow' && entity.type !== 'Function') {
            nodes.push({
                id: entity.id,
                label: entity.name,
                type: entity.type,
                layer: entity.layer || 'unknown',
                desc: entity.description
            });
        }
    });

    entities.forEach(entity => {
        if (entity.dependencies) {
            entity.dependencies.forEach(depId => {
                // Ensure target exists in our parsed nodes before drawing link to prevent orphaned links
                if (nodes.some(n => n.id === depId)) {
                    links.push({
                        source: entity.id,
                        target: depId,
                        value: 5
                    });
                }
            });
        }
        
        // Modules belong to layers (Aggregated visual representation)
        if (entity.layer && entity.type === 'Module') {
            if (nodes.some(n => n.id === entity.layer)) {
                links.push({
                    source: entity.layer,
                    target: entity.id,
                    value: 2 // Weaker link to show parent-child structural bounds, not hard dependencies
                });
            }
        }
    });

    // Handle empty data
    if (nodes.length === 0) {
        container.innerHTML = '<div class="flex h-full w-full items-center justify-center text-muted font-mono">No network nodes found.</div>';
        return;
    }

    container.innerHTML = ''; // Clean old SVG when re-rendering

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;

    const colors = {
        'Layer': "#ffffff",
        'Module': "#a3a3a3",
        'Class': "#525252",
        'unknown': "#262626"
    };

    const simulation = d3.forceSimulation(nodes)
        .force("link", d3.forceLink(links).id(d => d.id).distance(140))
        .force("charge", d3.forceManyBody().strength(-400))
        .force("center", d3.forceCenter(width / 2, height / 2))
        .force("collide", d3.forceCollide(50));

    const svg = d3.select(container).append("svg")
        .attr("width", width)
        .attr("height", height)
        .attr("viewBox", [0, 0, width, height])
        .attr("style", "max-width: 100%; height: auto; display: block; background: transparent;");

    const defs = svg.append("defs");
    defs.append("marker")
        .attr("id", "arrowend")
        .attr("viewBox", "0 -5 10 10")
        .attr("refX", 22)
        .attr("refY", 0)
        .attr("orient", "auto")
        .attr("markerWidth", 5)
        .attr("markerHeight", 5)
        .append("path")
        .attr("d", "M 0,-5 L 10 ,0 L 0,5")
        .attr("fill", "rgba(255,255,255,0.2)");

    const link = svg.append("g")
        .attr("stroke", "rgba(255,255,255,0.15)")
        .attr("stroke-opacity", 0.8)
        .selectAll("line")
        .data(links)
        .join("line")
        .attr("stroke-width", d => Math.max(1, Math.sqrt(d.value)))
        .attr("marker-end", "url(#arrowend)");

    const node = svg.append("g")
        .selectAll("g")
        .data(nodes)
        .join("g")
        .call(drag(simulation))
        .style("cursor", "pointer");

    node.append("circle")
        .attr("r", d => d.type === 'Layer' ? 12 : 6)
        .attr("fill", "#000")
        .attr("stroke", d => colors[d.type] || "#fff")
        .attr("stroke-width", 2)
        .style("filter", "drop-shadow(0px 0px 4px rgba(255,255,255,0.2))");

    node.append("text")
        .text(d => d.label)
        .attr("font-family", "JetBrains Mono, monospace")
        .attr("font-size", d => d.type === 'Layer' ? "13px" : "11px")
        .attr("fill", "#a3a3a3")
        .attr("dx", d => d.type === 'Layer' ? 20 : 14)
        .attr("dy", 4)
        .style("pointer-events", "none");

    // DOM Elements for the static detail panel next to the graph
    const infoTitle = document.getElementById('info-title');
    const infoDesc = document.getElementById('info-desc');
    const infoProperties = document.getElementById('info-properties');
    const infoType = document.getElementById('info-type');
    const infoDeps = document.getElementById('info-deps');

    // Dynamic Hover Intersections
    node.on("mouseover", function(event, d) {
        d3.select(this).select("circle").attr("r", d.type === 'Layer' ? 15 : 9).attr("fill", "#fff");
        d3.select(this).select("text").attr("fill", "#fff").attr("font-weight", "bold");
        
        // Update Sidebar/Detail Panel
        if (infoTitle && infoDesc) {
            infoTitle.textContent = d.label;
            infoDesc.textContent = d.desc || 'No description available.';
            
            if (infoProperties) {
                infoProperties.classList.remove('hidden');
            }
            if (infoType) {
                infoType.textContent = d.type;
            }
            if (infoDeps) {
                const nodeEntity = db.entities ? db.entities[d.id] : null;
                const depsCount = (nodeEntity && nodeEntity.dependencies) ? nodeEntity.dependencies.length : 0;
                infoDeps.textContent = depsCount > 0 ? `Dependencies: ${depsCount}` : 'None';
            }
        }
    });
    
    node.on("mouseout", function(event, d) {
        d3.select(this).select("circle").attr("r", d.type === 'Layer' ? 12 : 6).attr("fill", "#000");
        d3.select(this).select("text").attr("fill", "#a3a3a3").attr("font-weight", "normal");
        
        // Optionally reset Detail Panel (or leave it showing the last hovered item)
    });

    // Route click events completely to Hash map
    node.on("click", (event, d) => {
        // Just trigger standard hash router, the rest of the app updates properly.
        window.location.hash = `#/entity/${d.id}`;
    });

    simulation.on("tick", () => {
        link
            .attr("x1", d => d.source.x)
            .attr("y1", d => d.source.y)
            .attr("x2", d => d.target.x)
            .attr("y2", d => d.target.y);

        node.attr("transform", d => `translate(${d.x}, ${d.y})`);
    });

    window.addEventListener("resize", () => {
        const w = container.clientWidth;
        const h = container.clientHeight;
        svg.attr("width", w).attr("height", h);
        simulation.force("center", d3.forceCenter(w / 2, h / 2));
        simulation.alpha(0.3).restart();
    });

    function drag(simulation) {
        function dragstarted(event) {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            event.subject.fx = event.subject.x;
            event.subject.fy = event.subject.y;
        }
        function dragged(event) {
            event.subject.fx = event.x;
            event.subject.fy = event.y;
        }
        function dragended(event) {
            if (!event.active) simulation.alphaTarget(0);
            event.subject.fx = null;
            event.subject.fy = null;
        }
        return d3.drag()
            .on("start", dragstarted)
            .on("drag", dragged)
            .on("end", dragended);
    }
}
