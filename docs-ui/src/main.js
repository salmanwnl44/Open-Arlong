// Initialize modules
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initThreeScene } from './components/ThreeScene.js';
import { initD3Graph } from './components/D3Graph.js';

// Import New Data and Routing Architecture
import { store } from './data/store.js';
import { router } from './router/index.js';
import { Sidebar } from './views/Sidebar.js';
import { CommandPalette } from './components/CommandPalette.js';
import { createIcons, Search, Compass } from 'lucide';

gsap.registerPlugin(ScrollTrigger);

document.addEventListener('DOMContentLoaded', async () => {

    // Accessibility Motion Fallback
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Lenis Smooth Scroll (only activate if motion is permitted)
    let lenis;
    if (!prefersReducedMotion) {
        lenis = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            orientation: 'vertical',
            gestureOrientation: 'vertical',
            smoothWheel: true,
            smoothTouch: false,
        });

        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((time) => lenis.raf(time * 1000));
        gsap.ticker.lagSmoothing(0);
    }

    if (!prefersReducedMotion) {
        const tl = gsap.timeline();
        tl.from('.headline-anim', { y: 50, opacity: 0, duration: 1.5, ease: 'power4.out', stagger: 0.1 })
          .from('.subtitle-anim', { y: 20, opacity: 0, duration: 1.2, ease: 'power3.out' }, '-=1')
          .from('.fade-in-anim', { y: 10, opacity: 0, duration: 1, ease: 'power2.out' }, '-=0.8');

        gsap.utils.toArray('.reveal-section').forEach((elem) => {
            gsap.from(elem, {
                scrollTrigger: {
                    trigger: elem,
                    start: 'top 85%',
                    end: 'bottom top',
                    toggleActions: 'play none none reverse',
                },
                y: 40,
                opacity: 0,
                duration: 1.2,
                ease: 'power3.out'
            });
        });
    }

    if (!prefersReducedMotion) {
        initThreeScene(document.getElementById('webgl-container'));
    } else {
        const webglCont = document.getElementById('webgl-container');
        if(webglCont) {
            webglCont.style.background = "radial-gradient(ellipse at center, rgba(255,255,255,0.05) 0%, transparent 60%)";
        }
    }

    // --- Phase 1 & 2 Init --- //
    // 1. Initialize System Data Store
    await store.init();

    // 2. Render Sidebar Navigation
    const sidebar = new Sidebar('app-sidebar');
    sidebar.render();
    
    // Toggle sidebar logic
    const sidebarEl = document.getElementById('sidebar-container');
    const toggleBtn = document.getElementById('toggle-sidebar');
    const mainEl = document.querySelector('main');
    const overlay = document.getElementById('sidebar-overlay');

    let sidebarOpen = false;

    function toggleSidebar() {
        sidebarOpen = !sidebarOpen;
        
        if (sidebarOpen) {
            sidebarEl.classList.remove('-translate-x-full');
            
            // On desktop viewports, push the main content right
            if (window.innerWidth >= 768) {
                mainEl.classList.add('md:ml-64');
            } else {
                // On mobile, show the shadow overlay
                overlay.classList.remove('hidden');
                // Small delay to allow display block to apply before transition
                setTimeout(() => overlay.classList.remove('opacity-0'), 10);
            }
        } else {
            sidebarEl.classList.add('-translate-x-full');
            mainEl.classList.remove('md:ml-64');
            
            overlay.classList.add('opacity-0');
            setTimeout(() => overlay.classList.add('hidden'), 300); // Wait for transition
        }
    }

    if (toggleBtn && sidebarEl) {
        toggleBtn.addEventListener('click', toggleSidebar);
    }
    
    if (overlay) {
        overlay.addEventListener('click', () => {
             if(sidebarOpen && window.innerWidth < 768) {
                 toggleSidebar();
             }
        });
    }

    // 3. Initialize Global App State Router
    router.init();

    // 4. Initialize Command Palette
    const palette = new CommandPalette();
    palette.init();

    // Initialize Lucide Icons for DOM mutations
    createIcons({ icons: { Search, Compass } });

    // Initialize D3 Interactive Graph extracting structure directly from store
    const graphData = store.getGraphData();
    // Simulate legacy structure for previous D3Graph if needed, or pass pure graphData
    // We adjust the incoming structure so the old initD3Graph can handle it, or we expect initD3Graph to be updated soon.
    const legacyDBFormat = { entities: Object.fromEntries(store.index) };
    initD3Graph(document.getElementById('d3-graph-container'), legacyDBFormat);
});
