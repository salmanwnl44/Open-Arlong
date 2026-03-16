# Open-Arlong: Production-Grade Implementation Plan

This document defines the production-ready architecture required to scale Open-Arlong from a proof-of-concept prototype into an enterprise-grade documentation system capable of handling thousands of modules, classes, and flows.

## 1. Architectural Shift (Framework & Routing)
**Recommendation:** Migrate from Vanilla Vite SPA to **Astro** (with React/Solid UI components where necessary).
*   **Why Astro?** Perfect for content-heavy sites. It compiles Markdown/MDX to static HTML by default (zero JS payload for text), but allows "Islands" of interactivity (Three.js Hero, D3 Graphs, Command+K Search).
*   **Routing Strategy:** File-system based routing mapping to OpenClaw's structure:
    *   `/` -> Hero & Entry
    *   `/architecture` -> System top-level
    *   `/modules/[id]` -> Individual module deep-dives
    *   `/flows/[id]` -> Sequence execution steps

## 2. Information Density & Discoverability
**Sidebar Architecture:**
*   **Persistent Left Sidebar:** Collapsible hierarchical tree reflecting OpenClaw domains (Core, Gateways, Execution, Plugins).
*   **Right TOC (Table of Contents):** Sticky local navigation for long entity pages (Props, Methods, Dependencies).
*   **Breadcrumbs:** Essential for deep component hierarchical context.

**Search Indexing Strategy (Orama/Fuse.js):**
*   Parse all Markdown (`docs_generated/`) at build-time.
*   Generate an inverted search index (`search-index.json`).
*   Implement a global Command+K (Ctrl+K) modal allowing instant fuzzy-search across `Entities`, `Hooks`, `Content`, and `Configs`.

## 3. JSON Schema for Documented Entities
To strictly type and render thousands of entities, OpenClaw metadata will map to a standardized schema:

```typescript
type EntityType = 'Module' | 'Function' | 'Class' | 'Hook' | 'Gateway';

interface OpenClawEntity {
  id: string;             // e.g., "@openclaw/core-auth"
  name: string;           // "AuthHyperGateway"
  type: EntityType;
  description: string;    // Brief educational summary
  layer: string;          // "Gateway" | "Core" | "Storage"
  
  // Relational Map (Used by D3)
  dependencies: string[]; // IDs of required modules
  usedBy: string[];       // IDs of dependents
  
  // Execution Context
  lifecyclePhase?: string; 
  sideEffects?: string[];
  
  // Content Reference
  sourceFile: string;     // link to github/local repo
  bodyPath: string;       // path to markdown file
}
```

## 4. Graph Filtering & Scalability
A D3 force-directed graph with 5,000+ nodes becomes an unreadable "hairball".  
**Production Graph System:**
*   **Web Workers:** Offload D3 simulation ticks to a Web Worker so the main UI thread never locks up.
*   **Semantic Zoom:** 
    *   Level 1 (Zoomed out): Show only Layers (Core, External, Storage).
    *   Level 2: Show Sub-modules.
    *   Level 3 (Zoomed in): Show classes/functions.
*   **Filter Panel:** Checkboxes to hide/show specific layers, isolate isolated nodes, or highlight a specific execution execution pipeline.

## 5. Educational Callout Patterns (MDX)
We will utilize MDX to embed reusable educational React components inside Markdown:
*   **`<DeepDive />`**: Expanding accordion for implementation details that shouldn't distract beginners.
*   **`<ArchitectureNote />`**: A highlighted border box explaining *why* a decision was made.
*   **`<CodeLink file="src/core.js" />`**: Standardized component rendering the exact GitHub/Vscode path.

## 6. Performance, Restraint & Accessibility (A11y)
**Animation Restraint:** 
*   Remove long, staggered load animations on every scroll for standard documentation pages (keep them only on the Index/Hero and Architecture visualizers).
*   Users reading documentation need immediate content access.

**Accessibility Safety:**
*   **Prefers Reduced Motion:** Hook all ThreeJS/GSAP instances to `window.matchMedia('(prefers-reduced-motion: reduce)')`. If true, bypass ThreeJS and render a static dark SVG.
*   **Focus Management:** Ensure every interactive D3 node, sidebar link, and search result is reachable via `Tab` with a visible `focus-visible:ring-1 ring-white/50` state.

## 7. Folder Structure (Production Scaled)
```text
docs-ui/
├── src/
│   ├── content/                # Markdown / MDX documentation
│   │   ├── modules/
│   │   ├── architecture/
│   │   └── hooks/
│   ├── layouts/                # Astro Layouts
│   │   ├── BaseLayout.astro    # Provides Nav / Footer
│   │   ├── SidebarLayout.astro # Provides Left/Right Sidebars
│   │   └── EntityLayout.astro  # Specific template for a Class/Module
│   ├── components/
│   │   ├── global/
│   │   │   ├── CommandK.tsx    # Search Modal
│   │   │   └── Sidebar.tsx
│   │   ├── visualizers/
│   │   │   ├── Scene.tsx       # 3D interactive islands
│   │   │   └── DependencyGraph.tsx 
│   │   └── educational/
│   │       ├── ArchitectureNote.tsx
│   │       └── HighlightCode.tsx 
│   ├── lib/
│   │   ├── search.ts           # Client-side indexing
│   │   ├── graph-worker.ts     # Web worker for D3
│   │   └── openclaw-schema.ts  # Types & Validators
│   └── pages/
│       ├── index.astro         # Hero page
│       ├── architecture.astro
│       └── [domain]/[schema].astro # Dynamic generation
```

## 8. Dark-Mode Visual Polish Details
*   **Background:** True deep black `#040404` prevents OLED smearing.
*   **Typography:** Soft gray `#A1A1AA` for body text to reduce eye fatigue; pure white `#FFFFFF` reserved *strictly* for active states, headings, and hovered nodes.
*   **Overlays:** Elevated cards use `rgba(255, 255, 255, 0.03)` with `backdrop-filter: blur(10px)`.
*   **Borders:** Subtle `1px solid rgba(255,255,255, 0.08)`. No solid lines.
*   **Syntax Highlighting:** Shiki configured with a completely custom monochrome/gray-scale theme, only using subtle desaturated blue/amber for strings/keywords to maintain the cinematic vibe.