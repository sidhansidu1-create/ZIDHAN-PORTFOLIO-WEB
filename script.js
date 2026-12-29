window.formLoadTime = Date.now();

let lucideInitialized = false;
function safeCreateLucideIcons() {
    if (lucideInitialized) return true;
    if (typeof lucide !== 'undefined' && lucide.createIcons) {
        lucide.createIcons();
        lucideInitialized = true;
        return true;
    }
    return false;
}

if (typeof window !== 'undefined') {
    document.addEventListener('DOMContentLoaded', safeCreateLucideIcons);
    window.addEventListener('load', safeCreateLucideIcons);
}

const { animate, inView, stagger } = typeof Motion !== 'undefined' ? Motion : { animate: () => {}, inView: () => {}, stagger: () => {} };

/**
 * Global Cloudinary Image Optimization Helper
 * Injects /f_auto,q_auto,w_${width},c_limit/ into Cloudinary image URLs.
 */
function optimizeCloudinaryUrl(url, width = 1400) {
    if (!url || typeof url !== 'string') return url;
    if (!url.includes('res.cloudinary.com')) return url;
    if (/\.(mp3|wav|ogg|aac|flac|m4a)(\?.*)?$/i.test(url) || url.includes('/video/upload/')) {
        return url;
    }
    const uploadMarker = '/upload/';
    const uploadIndex = url.indexOf(uploadMarker);
    if (uploadIndex === -1) return url;

    const prefix = url.substring(0, uploadIndex + uploadMarker.length);
    const remainder = url.substring(uploadIndex + uploadMarker.length);
    const targetTransform = `f_auto,q_auto,w_${width},c_limit`;

    const versionMatch = remainder.match(/(?:^|\/)(v\d+\/.*)$/);
    if (versionMatch) {
        const versionAndAfter = versionMatch[1];
        const transformSegment = remainder.substring(0, remainder.length - versionAndAfter.length).replace(/\/$/, '');
        if (transformSegment) {
            if (transformSegment.includes('f_auto')) {
                if (transformSegment === targetTransform) return url;
                return `${prefix}${targetTransform}/${versionAndAfter}`;
            } else {
                return `${prefix}${targetTransform}/${transformSegment}/${versionAndAfter}`;
            }
        } else {
            return `${prefix}${targetTransform}/${versionAndAfter}`;
        }
    } else {
        const slashIdx = remainder.indexOf('/');
        if (slashIdx !== -1) {
            const firstSegment = remainder.substring(0, slashIdx);
            const afterFirstSegment = remainder.substring(slashIdx + 1);
            if (firstSegment.includes('f_auto')) {
                if (firstSegment === targetTransform) return url;
                return `${prefix}${targetTransform}/${afterFirstSegment}`;
            }
        }
        return `${prefix}${targetTransform}/${remainder}`;
    }
}
if (typeof window !== 'undefined') {
    window.optimizeCloudinaryUrl = optimizeCloudinaryUrl;
}

console.log("Muhammed Sidhan Portfolio Script Initialized");

document.addEventListener("DOMContentLoaded", () => {
    safeCreateLucideIcons();

    // 1. Navbar Scroll & Mobile Menu & Search
    const navbar = document.getElementById('navbar');
    const menuToggle = document.getElementById('menu-toggle');
    const navLinks = document.getElementById('nav-links');

    // Function to safely open/close mobile navigation
    const toggleMenu = (openState) => {
        if (!navLinks) return;
        const isOpen = typeof openState === 'boolean' ? openState : !navLinks.classList.contains('active');

        if (isOpen) {
            navLinks.classList.add('active');
            navLinks.scrollTop = 0;
            if (menuToggle) {
                menuToggle.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg>';
                menuToggle.setAttribute('aria-expanded', 'true');
            }
        } else {
            navLinks.classList.remove('active');
            if (menuToggle) {
                menuToggle.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>';
                menuToggle.setAttribute('aria-expanded', 'false');
            }
        }
    };

    if (menuToggle) {
        menuToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleMenu();
        });
    }

    // Close menu when clicking any nav link
    if (navLinks) {
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                toggleMenu(false);
            });
        });
    }

    // Close menu when clicking or tapping outside
    const handleOutsideClick = (e) => {
        if (navLinks && navLinks.classList.contains('active')) {
            if (!navLinks.contains(e.target) && menuToggle && !menuToggle.contains(e.target)) {
                toggleMenu(false);
            }
        }
    };
    document.addEventListener('click', handleOutsideClick);
    document.addEventListener('touchstart', handleOutsideClick, { passive: true });

    // Close menu on resize back to desktop screen width
    window.addEventListener('resize', () => {
        if (window.innerWidth > 768 && navLinks && navLinks.classList.contains('active')) {
            toggleMenu(false);
        }
    });

    // Robust Smooth Scroll for Anchor Links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (!targetId) return;
            
            if (targetId === '#' || targetId === '#home') {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
                toggleMenu(false);
                return;
            }

            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                e.preventDefault();
                targetElement.scrollIntoView({ behavior: 'smooth' });
                toggleMenu(false);
            } else {
                console.warn(`[Scroll Anchor] Target section '${targetId}' not found in DOM.`);
            }
        });
    });

    const searchToggle = document.getElementById('search-toggle');
    const searchOverlay = document.getElementById('search-overlay');
    const searchClose = document.getElementById('search-close');
    const searchInput = document.getElementById('search-input');
    const searchResultsList = document.getElementById('search-results-list');

    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
    }

    // Search Logic
    const searchData = [
        { title: "Home", category: "Section", desc: "Back to top of page", link: "#home" },
        { title: "Recent Works", category: "Section", desc: "Latest projects and campaigns", link: "#recent" },
        { title: "Work / Projects", category: "Section", desc: "Full portfolio gallery", link: "#work" },
        { title: "AI Filmmaking", category: "Section", desc: "Cinematic AI-directed commercials, brand films, and 9:16 reels with sound", link: "#ai-filmmaking" },
        { title: "Latest Creatives", category: "Section", desc: "Recent 4:5 campaign posters for Kibblix, Green Innova, and ClassTheta", link: "#latest-creatives" },
        { title: "Campaign", category: "Page", desc: "Detailed 9-grid strategy and breakdown", link: "campaign.html" },
        { title: "AI Prompt Library", category: "Page", desc: "30+ practical, copy-ready AI prompts for graphic designers", link: "prompts.html" },
        { title: "Services", category: "Section", desc: "What I offer: Branding, Web, etc.", link: "#services" },
        { title: "Contact", category: "Section", desc: "Start a project together", link: "#contact" },
        { title: "About", category: "Section", desc: "My story and design philosophy", link: "#about" },
        { title: "Skills & Expertise", category: "Section", desc: "Tools and specializations", link: "#skills" },
        { title: "Design Process", category: "Section", desc: "How I work from research to layout", link: "#process" },
        { title: "Testimonials", category: "Section", desc: "What clients say about me", link: "#testimonials" },
        
        // Projects
        { title: "FRAGRO Instagram Campaign", category: "Project", desc: "Premium 9-grid perfume lab campaign", link: "#recent" },
        { title: "BUQYAN Studios", category: "Project", desc: "Brand identity for cinematic studio", link: "#work" },
        { title: "Bake Land Bakery", category: "Project", desc: "Visual identity and social media design", link: "#work" },
        { title: "MBG Integrated Farms", category: "Project", desc: "Branding and print design", link: "#work" },
        { title: "Rangam Film Festival", category: "Project", desc: "Poster and visual identity", link: "#work" },
        { title: "Samsung Catalogue", category: "Project", desc: "Print design and layout", link: "#work" },
        { title: "TicTac Ad", category: "Project", desc: "Motion graphics and visual storytelling", link: "#work" },
        { title: "UEFA Champions League", category: "Project", desc: "Sports poster design", link: "#work" },
        
        // Specific Skills
        { title: "Branding & Logo Design", category: "Service", desc: "Creating unique visual identities", link: "#services" },
        { title: "9-Grid Instagram Strategy", category: "Service", desc: "Social media profile storytelling", link: "campaign.html" },
        { title: "Video Editing", category: "Service", desc: "Cinematic and commercial editing", link: "#services" },
        { title: "AI Video Creation", category: "Skill", desc: "Generative AI video with Veo, Kling, Magnific & Antigravity", link: "#skills" },
        { title: "Motion Graphics", category: "Service", desc: "Animated brand elements", link: "#services" },
        { title: "Print Design", category: "Service", desc: "Brochures, catalogues, and posters", link: "#services" },
        { title: "Web Development", category: "Service", desc: "Modern, responsive websites", link: "#services" },
        
        // Client Portals
        { title: "Discover Your Brand (Branding Q & A)", category: "Client Portal", desc: "Confidential branding discovery questionnaire for clients (Discover / Disover / Isocer Your Brand, Q&A Brief)", link: "brand-discovery.html" },
        { title: "Brand Discovery Questionnaire", category: "Client Portal", desc: "Interactive questionnaire for new brand identity projects and client creative strategy", link: "brand-discovery.html" }
    ];

    const toggleSearch = (state) => {
        if (!searchOverlay) return;
        if (state) {
            toggleMenu(false); // Close mobile menu if opening search
            searchOverlay.classList.add('active');
            if (searchInput) setTimeout(() => searchInput.focus(), 300);
            document.body.style.overflow = 'hidden';
        } else {
            searchOverlay.classList.remove('active');
            if (!navLinks || !navLinks.classList.contains('active')) {
                document.body.style.overflow = '';
            }
            if (searchInput) searchInput.value = '';
            if (searchResultsList) searchResultsList.innerHTML = '';
        }
    };

    if (searchToggle) {
        searchToggle.addEventListener('click', () => toggleSearch(true));
    }
    if (searchClose) {
        searchClose.addEventListener('click', () => toggleSearch(false));
    }
    
    // ESC key to close
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            toggleSearch(false);
            toggleMenu(false);
        }
    });

    // Auto-open search if URL has #search or ?search=1
    if (window.location.hash === '#search' || window.location.search.includes('search=1')) {
        setTimeout(() => toggleSearch(true), 400);
    }
    window.addEventListener('hashchange', () => {
        if (window.location.hash === '#search') {
            toggleSearch(true);
        }
    });

    // -------------------------------------------------------------
    // -------------------------------------------------------------
    // Secret 1st Love Anniversary Easter Egg
    // Step 1: Hafu Q&A (Search: "hafu", "hafuu") -> /secret/hafu/
    // Step 2: Love Letter (Passcode: "hafuzidhu") -> /secret/hafuzidhu/
    // -------------------------------------------------------------
    let isHeartTransitioning = false;
    let exactMatchTimer = null;

    function getSecretUrl(path) {
        if (window.location.protocol.startsWith('http')) {
            return path;
        }
        const pathname = window.location.pathname;
        const baseDir = pathname.substring(0, pathname.lastIndexOf('/') + 1);
        const rel = path.startsWith('/') ? path.substring(1) : path;
        return baseDir + rel + 'index.html';
    }

    function checkSecretLoveQuery(query) {
        if (!query) return null;
        // Normalize: case-insensitive, trim whitespace, ignore internal spaces, underscores or hyphens
        const cleaned = query.toLowerCase().trim().replace(/[\s\-_]+/g, '');
        
        if (cleaned === 'hafuzidhu') {
            return {
                type: 'letter',
                title: 'Secret Passcode Unlocked: Hafu & Zidhu',
                category: '1ST ANNIVERSARY',
                desc: 'Happy 1st Anniversary, Hafu. Press Enter or click here to open our love letter...',
                msg: 'Unlocking secret anniversary letter for Hafu... ❤️',
                url: getSecretUrl('/secret/hafuzidhu/')
            };
        }

        if (cleaned === 'hafu' || cleaned === 'hafuu' || cleaned === 'lovehafu' || cleaned === 'hafulove') {
            return {
                type: 'qa',
                title: 'Step 1: For My Hafu — Anniversary Q&A',
                category: 'SECRET QUESTIONNAIRE',
                desc: 'Click here or press Enter to answer 5 sweet questions from Zidhu & unlock our anniversary passcode...',
                msg: 'Opening secret anniversary Q&A for Hafu... ❤️',
                url: getSecretUrl('/secret/hafu/')
            };
        }

        // Brand Discovery Client Portal (matches: "discover your brand", "disover your brand", "isocer your brand", "brand discovery", etc.)
        if (
            cleaned === 'discoveryourbrand' || 
            cleaned === 'disoveryourbrand' || 
            cleaned === 'isoceryourbrand' || 
            cleaned === 'discoverbrand' || 
            cleaned === 'disoverbrand' || 
            cleaned === 'isocerbrand' || 
            cleaned === 'branddiscovery' || 
            cleaned === 'branddiscover' || 
            cleaned === 'branddisover' || 
            cleaned === 'brandingqa' || 
            cleaned === 'brandqa' || 
            cleaned === 'brandquestions' || 
            cleaned === 'brandquestionnaire' ||
            cleaned === 'brandingquestionnaire' ||
            cleaned === 'discover' ||
            cleaned === 'disover' ||
            cleaned === 'isocer' ||
            cleaned.includes('discoveryourbrand') ||
            cleaned.includes('disoveryourbrand') ||
            cleaned.includes('isoceryourbrand') ||
            cleaned.includes('branddiscovery')
        ) {
            return {
                type: 'brand',
                title: 'Discover Your Brand — Client Discovery Portal',
                category: 'CLIENT QUESTIONNAIRE',
                desc: 'Click here or press Enter to launch your interactive Brand Strategy & Identity questionnaire...',
                msg: 'Opening Discover Your Brand portal... 🚀',
                url: 'brand-discovery.html'
            };
        }

        return null;
    }

    function playRomanticArpeggio() {
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (!AudioContext) return;
            const ctx = new AudioContext();
            if (ctx.state === 'suspended') ctx.resume();
            const now = ctx.currentTime;
            const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
            notes.forEach((freq, idx) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, now + idx * 0.1);
                gain.gain.setValueAtTime(0.001, now + idx * 0.1);
                gain.gain.exponentialRampToValueAtTime(0.12, now + idx * 0.1 + 0.05);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.1 + 1.2);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now + idx * 0.1);
                osc.stop(now + idx * 0.1 + 1.2);
            });
        } catch (e) {
            // Web Audio policy gracefully handled
        }
    }

    function triggerRomanticHeartTransition(targetUrl, targetMsg) {
        if (isHeartTransitioning) return;
        isHeartTransitioning = true;
        if (exactMatchTimer) clearTimeout(exactMatchTimer);

        const destUrl = targetUrl || getSecretUrl('/secret/hafu/');
        const destMsg = targetMsg || 'Unlocking secret for Hafu... ❤️';

        if (searchInput) searchInput.blur();

        // Direct clean navigation for Client Brand Discovery Portal
        if (destUrl.includes('brand-discovery') || (destMsg && destMsg.includes('Brand Discovery'))) {
            try {
                const AudioContext = window.AudioContext || window.webkitAudioContext;
                if (AudioContext) {
                    const ctx = new AudioContext();
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(520, ctx.currentTime);
                    osc.frequency.exponentialRampToValueAtTime(1040, ctx.currentTime + 0.25);
                    gain.gain.setValueAtTime(0.1, ctx.currentTime);
                    gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.35);
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.start();
                    osc.stop(ctx.currentTime + 0.35);
                }
            } catch (e) {}
            setTimeout(() => {
                window.location.href = destUrl;
            }, 150);
            return;
        }

        playRomanticArpeggio();

        let portalOverlay = document.getElementById('heart-portal-overlay');
        if (!portalOverlay) {
            portalOverlay = document.createElement('div');
            portalOverlay.id = 'heart-portal-overlay';
            portalOverlay.className = 'heart-portal-overlay';
            portalOverlay.innerHTML = `
                <div class="heart-portal-ambient-glow"></div>
                <div class="heart-portal-container">
                    <svg class="heart-portal-svg" viewBox="0 0 100 90" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                            <radialGradient id="portalHeartGrad" cx="50%" cy="40%" r="60%">
                                <stop offset="0%" stop-color="#ffd1dc" />
                                <stop offset="35%" stop-color="#f43f5e" />
                                <stop offset="85%" stop-color="#e11d48" />
                                <stop offset="100%" stop-color="#881337" />
                            </radialGradient>
                        </defs>
                        <path d="M 50,28 A 20,20 0,0,0 20,10 A 20,20 0,0,0 0,30 Q 0,60 50,88 Q 100,60 100,30 A 20,20 0,0,0 80,10 A 20,20 0,0,0 50,28 Z" fill="url(#portalHeartGrad)" />
                    </svg>
                    <p class="heart-portal-msg">${destMsg}</p>
                </div>
            `;
            document.body.appendChild(portalOverlay);
        } else {
            const msgEl = portalOverlay.querySelector('.heart-portal-msg');
            if (msgEl) msgEl.textContent = destMsg;
        }

        // Activate animation smoothly via next frame
        requestAnimationFrame(() => {
            portalOverlay.classList.add('active');
        });

        setTimeout(() => {
            portalOverlay.classList.add('zooming');
        }, 850);

        setTimeout(() => {
            window.location.href = destUrl;
        }, 1150);
    }

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase().trim();
            if (exactMatchTimer) clearTimeout(exactMatchTimer);

            if (query.length < 2) {
                if (searchResultsList) searchResultsList.innerHTML = '';
                return;
            }

            const secretInfo = checkSecretLoveQuery(query);

            if (secretInfo) {
                exactMatchTimer = setTimeout(() => {
                    triggerRomanticHeartTransition(secretInfo.url, secretInfo.msg);
                }, 900);
            }

            const matches = searchData.filter(item => 
                item.title.toLowerCase().includes(query) || 
                item.category.toLowerCase().includes(query) || 
                item.desc.toLowerCase().includes(query)
            );

            renderResults(matches, secretInfo);
        });

        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const query = searchInput.value;
                const secretInfo = checkSecretLoveQuery(query);
                if (secretInfo) {
                    e.preventDefault();
                    if (exactMatchTimer) clearTimeout(exactMatchTimer);
                    triggerRomanticHeartTransition(secretInfo.url, secretInfo.msg);
                }
            }
        });
    }

    const renderResults = (results, secretInfo = null) => {
        if (!searchResultsList) return;

        let secretCardHtml = '';
        if (secretInfo) {
            const isBrand = secretInfo.type === 'brand';
            const icon = isBrand ? '✨' : '❤️';
            const cardClass = isBrand ? 'secret-search-result secret-brand-result' : 'secret-search-result';
            const pillClass = isBrand ? 'secret-brand-pill' : 'secret-confidential-pill';
            secretCardHtml = `
                <div class="search-result-item ${cardClass}" id="secretLoveTriggerCard" role="button" tabindex="0">
                    <div class="search-result-header">
                        <span class="search-result-title"><span class="secret-pulse-heart">${icon}</span> ${secretInfo.title}</span>
                        <span class="search-result-category ${pillClass}">${secretInfo.category}</span>
                    </div>
                    <p class="search-result-desc">${secretInfo.desc}</p>
                </div>
            `;
        }

        if (results.length === 0 && !secretInfo) {
            searchResultsList.innerHTML = '<div class="no-results">No matching results found.</div>';
            return;
        }

        const regularHtml = results.map(item => `
            <a href="${item.link}" class="search-result-item">
                <div class="search-result-header">
                    <span class="search-result-title">${item.title}</span>
                    <span class="search-result-category">${item.category}</span>
                </div>
                <p class="search-result-desc">${item.desc}</p>
            </a>
        `).join('');

        searchResultsList.innerHTML = secretCardHtml + regularHtml;

        const secretCard = document.getElementById('secretLoveTriggerCard');
        if (secretCard && secretInfo) {
            secretCard.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                triggerRomanticHeartTransition(secretInfo.url, secretInfo.msg);
            });
            secretCard.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    triggerRomanticHeartTransition(secretInfo.url, secretInfo.msg);
                }
            });
        }

        // Add smooth scroll behavior to search links
        searchResultsList.querySelectorAll('.search-result-item:not(.secret-search-result)').forEach(link => {
            link.addEventListener('click', (e) => {
                const href = link.getAttribute('href');
                if (href.startsWith('#')) {
                    e.preventDefault();
                    toggleSearch(false);
                    const targetId = href.substring(1);
                    const targetElement = document.getElementById(targetId);
                    if (targetElement) {
                        targetElement.scrollIntoView({ behavior: 'smooth' });
                    } else {
                        // On pages like campaign.html or prompts.html, navigate to index.html with the anchor
                        window.location.href = `index.html${href}`;
                    }
                }
            });
        });
    };

    // 2. High-Performance Scroll Reveal & Motion Engine
    (function initScrollAnimations() {
        // A. Mark HTML as js-ready so scroll reveal classes activate safely
        document.documentElement.classList.add('js-ready');

        // B. Top Glowing Neon Scroll Progress Bar
        let progressBar = document.getElementById('scroll-progress-bar');
        if (!progressBar) {
            progressBar = document.createElement('div');
            progressBar.id = 'scroll-progress-bar';
            progressBar.className = 'scroll-progress-bar';
            document.body.prepend(progressBar);
        }

        // C. Floating Back to Top Button
        let floatingBtn = document.getElementById('floatingBackToTop');
        if (!floatingBtn) {
            floatingBtn = document.createElement('button');
            floatingBtn.id = 'floatingBackToTop';
            floatingBtn.className = 'floating-back-to-top';
            floatingBtn.setAttribute('type', 'button');
            floatingBtn.setAttribute('aria-label', 'Scroll back to top');
            floatingBtn.innerHTML = `
                <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <line x1="12" y1="19" x2="12" y2="5"></line>
                    <polyline points="5 12 12 5 19 12"></polyline>
                </svg>
            `;
            floatingBtn.addEventListener('click', () => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
            document.body.appendChild(floatingBtn);
        }

        // D. High-Performance IntersectionObserver Engine for Elements & Grids
        const revealSelector = [
            '.fade-up',
            '.reveal-on-scroll',
            '.reveal-scale',
            '.reveal-left',
            '.reveal-right',
            '.brand-card',
            '.work-card',
            '.insta-item',
            '.service-item',
            '.process-step',
            '.strategy-card',
            '.stat-item',
            '.skill-card',
            '.poster-card',
            '.explanation-content',
            '.outcome-box',
            '.process-timeline-gold',
            '.contact-form',
            '.footer-col'
        ].join(', ');

        const revealElements = Array.from(document.querySelectorAll(revealSelector));

        // Group container children to apply smooth staggered cascades (desktop grid layout)
        if (window.innerWidth > 768) {
            const staggerContainers = [
                { selector: '.brand-cards-container', children: '.brand-card', baseDelay: 0.05, step: 0.18 },
                { selector: '.upcoming-works-container', children: '.work-card', baseDelay: 0.05, step: 0.15 },
                { selector: '.instagram-grid', children: '.insta-item', baseDelay: 0.04, step: 0.06 },
                { selector: '.strategy-grid', children: '.strategy-card', baseDelay: 0.05, step: 0.09 },
                { selector: '.services-list', children: '.service-item', baseDelay: 0.05, step: 0.1 },
                { selector: '.process-steps', children: '.process-step', baseDelay: 0.05, step: 0.12 },
                { selector: '.skills-new-grid', children: '.skill-card', baseDelay: 0.04, step: 0.07 },
                { selector: '.about-stats', children: '.stat-item', baseDelay: 0.05, step: 0.14 }
            ];

            staggerContainers.forEach(({ selector, children, baseDelay, step }) => {
                const container = document.querySelector(selector);
                if (!container) return;
                const items = container.querySelectorAll(children);
                items.forEach((item, index) => {
                    const delay = (baseDelay + index * step).toFixed(2);
                    item.style.transitionDelay = `${delay}s`;
                });
            });
        }

        if ('IntersectionObserver' in window) {
            const revealObserver = new IntersectionObserver((entries, obs) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const target = entry.target;
                        target.classList.add('is-revealed');
                        
                        // After transition completes, clean up transform to allow unrestricted :hover effects
                        setTimeout(() => {
                            target.classList.add('animation-done');
                        }, 900);

                        obs.unobserve(target);
                    }
                });
            }, {
                root: null,
                threshold: 0.08,
                rootMargin: '0px 0px -20px 0px'
            });

            revealElements.forEach(el => {
                // Skip cards inside horizontal sliders (#main-work-grid, .upcoming-works-container, .brand-cards-container, .skills-new-grid).
                // Those cards enter view via horizontal swipe - not vertical page scroll.
                // Observing them causes translateY reveal animation to fire mid-scroll,
                // making cards visually jump or move as the user scrolls down the page.
                if (el.closest('#main-work-grid') || el.closest('.upcoming-works-container') || el.closest('.brand-cards-container') || el.closest('.skills-new-grid')) {
                    el.classList.add('is-revealed', 'animation-done');
                    return;
                }
                revealObserver.observe(el);
            });

            // E. Process Step Focal Highlight on Scroll
            const processSteps = document.querySelectorAll('.process-step');
            if (processSteps.length) {
                const stepObserver = new IntersectionObserver((entries) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            entry.target.classList.add('step-focus');
                        } else {
                            entry.target.classList.remove('step-focus');
                        }
                    });
                }, {
                    root: null,
                    threshold: 0.45,
                    rootMargin: '-10% 0px -25% 0px'
                });

                processSteps.forEach(step => stepObserver.observe(step));
            }
        } else {
            // Fallback for older browsers
            revealElements.forEach(el => el.classList.add('is-revealed', 'animation-done'));
        }

        // F. Smooth Scroll Progress, Parallax & Active Nav Spy Loop
        const navLinksList = document.querySelectorAll('.nav-item');
        const spySections = document.querySelectorAll('section[id], header[id]');
        const heroContent = document.querySelector('.hero-content');
        const blob1 = document.querySelector('.blob-1');
        const blob2 = document.querySelector('.blob-2');
        const blob3 = document.querySelector('.blob-3');

        let cachedSectionPositions = [];
        const updateSectionPositions = () => {
            if (!spySections.length) return;
            cachedSectionPositions = Array.from(spySections).map(section => ({
                id: section.getAttribute('id'),
                top: section.offsetTop,
                height: section.offsetHeight
            }));
        };
        window.addEventListener('resize', updateSectionPositions, { passive: true });
        window.addEventListener('load', updateSectionPositions, { passive: true });

        let isTicking = false;

        const onScrollTick = () => {
            const scrollY = window.scrollY || window.pageYOffset;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;

            // 1. Progress Bar Scale
            if (progressBar && docHeight > 0) {
                const scrollProgress = Math.min(Math.max(scrollY / docHeight, 0), 1);
                progressBar.style.transform = `scaleX(${scrollProgress})`;
            }

            // 2. Floating Back to Top Button
            if (floatingBtn) {
                if (scrollY > 400) {
                    floatingBtn.classList.add('is-visible');
                } else {
                    floatingBtn.classList.remove('is-visible');
                }
            }

            // 3. Hero Content & Background Parallax (Desktop Only)
            const isDesktop = window.innerWidth > 768;
            if (isDesktop) {
                if (heroContent && scrollY <= 650) {
                    const ratio = scrollY / 650;
                    heroContent.style.opacity = Math.max(0, 1 - ratio * 1.15).toFixed(3);
                    heroContent.style.transform = `translateY(${(scrollY * 0.22).toFixed(1)}px)`;
                } else if (heroContent && scrollY > 650 && heroContent.style.opacity !== '0') {
                    heroContent.style.opacity = '0';
                }

                // 4. Background Glow Blobs Parallax
                if (blob1) blob1.style.transform = `translate3d(0, ${(scrollY * 0.12).toFixed(1)}px, 0)`;
                if (blob2) blob2.style.transform = `translate3d(0, ${(-scrollY * 0.08).toFixed(1)}px, 0)`;
                if (blob3) blob3.style.transform = `translate3d(0, ${(scrollY * 0.05).toFixed(1)}px, 0)`;

                // 5. Active Nav Spy (Desktop Only) - Uses cached section positions
                if (spySections.length && navLinksList.length) {
                    if (cachedSectionPositions.length === 0) updateSectionPositions();
                    let currentId = '';
                    const scrollMarker = scrollY + 200;

                    for (let i = 0; i < cachedSectionPositions.length; i++) {
                        const sec = cachedSectionPositions[i];
                        if (scrollMarker >= sec.top && scrollMarker < sec.top + sec.height) {
                            currentId = sec.id;
                            break;
                        }
                    }

                    if (currentId) {
                        navLinksList.forEach(link => {
                            const href = link.getAttribute('href');
                            if (href === `#${currentId}`) {
                                link.classList.add('active');
                            } else if (href && href.startsWith('#')) {
                                link.classList.remove('active');
                            }
                        });
                    }
                }
            }

            isTicking = false;
        };

        window.addEventListener('scroll', () => {
            if (!isTicking) {
                window.requestAnimationFrame(onScrollTick);
                isTicking = true;
            }
        }, { passive: true });

        // Initial tick on load
        onScrollTick();
    })();

    // 3.5 About Stats Live Count-Up Animation
    (function initStatsCountUp() {
        const statsSection = document.querySelector('.about-stats');
        if (!statsSection) return;

        const statElements = Array.from(statsSection.querySelectorAll('.stat-number'));
        if (!statElements.length) return;

        const statsData = statElements.map(el => {
            const raw = el.getAttribute('data-target') || el.textContent.replace(/[^\d.]/g, '');
            const target = parseFloat(raw) || 0;
            const hasDot = raw.includes('.');
            const decimals = parseInt(el.getAttribute('data-decimals') || (hasDot ? '1' : '0'), 10);
            const suffix = el.getAttribute('data-suffix') !== null ? el.getAttribute('data-suffix') : (el.textContent.includes('+') ? '+' : '');
            return { el, target, decimals, suffix, currentAnimId: null };
        });

        // Initialize display to 0 initially; IntersectionObserver triggers the count-up asynchronously
        statsData.forEach(item => {
            item.el.textContent = (0).toFixed(item.decimals) + item.suffix;
        });

        let isVisible = false;

        const easeOutExpo = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

        const startCountUp = () => {
            statsData.forEach((item, index) => {
                if (item.currentAnimId) {
                    cancelAnimationFrame(item.currentAnimId);
                }

                // Start from 0
                item.el.textContent = (0).toFixed(item.decimals) + item.suffix;

                const duration = 1600; // ms
                let startTime = null;

                const step = (timestamp) => {
                    if (!startTime) startTime = timestamp;
                    const elapsed = timestamp - startTime;
                    const progress = Math.min(elapsed / duration, 1);
                    const eased = easeOutExpo(progress);

                    const val = (eased * item.target).toFixed(item.decimals);
                    item.el.textContent = val + item.suffix;

                    if (progress < 1) {
                        item.currentAnimId = requestAnimationFrame(step);
                    } else {
                        item.el.textContent = item.target.toFixed(item.decimals) + item.suffix;
                        item.currentAnimId = null;
                    }
                };

                // Stagger each counter for fluid wave motion
                setTimeout(() => {
                    item.currentAnimId = requestAnimationFrame(step);
                }, index * 90);
            });
        };

        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        if (!isVisible) {
                            isVisible = true;
                            startCountUp();
                        }
                    } else {
                        // Reset when scrolled completely out of view so it animates each time user slides into section
                        if (entry.intersectionRatio === 0) {
                            isVisible = false;
                            statsData.forEach(item => {
                                if (item.currentAnimId) {
                                    cancelAnimationFrame(item.currentAnimId);
                                    item.currentAnimId = null;
                                }
                                item.el.textContent = (0).toFixed(item.decimals) + item.suffix;
                            });
                        }
                    }
                });
            }, {
                threshold: [0, 0.25],
                rootMargin: '0px 0px -40px 0px'
            });

            observer.observe(statsSection);
        } else {
            startCountUp();
        }
    })();


    // 4. Project Filtering Logic
    const filterBtns = document.querySelectorAll('.filter-btn');
    const filterCards = document.querySelectorAll('#main-work-grid .work-card');

    function setFilter(filter) {
        if (filterBtns.length === 0) return;
        filterBtns.forEach(btn => {
            if (btn.getAttribute('data-filter') === filter) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        filterCards.forEach(card => {
            const category = card.getAttribute('data-category');
            const isFeatured = card.getAttribute('data-featured') === 'true';
            
            if (filter === 'all') {
                card.classList.remove('hidden');
                if (typeof animate !== 'undefined') animate(card, { opacity: [0, 1] }, { duration: 0.25 });
            } else if (filter === 'featured') {
                if (isFeatured) {
                    card.classList.remove('hidden');
                    if (typeof animate !== 'undefined') animate(card, { opacity: [0, 1] }, { duration: 0.25 });
                } else {
                    card.classList.add('hidden');
                }
            } else {
                if (category && category.includes(filter)) {
                    card.classList.remove('hidden');
                    if (typeof animate !== 'undefined') animate(card, { opacity: [0, 1] }, { duration: 0.25 });
                } else {
                    card.classList.add('hidden');
                }
            }
        });

        // Reset scroll position to beginning on mobile slide when filter changes
        const mainWorkGrid = document.getElementById('main-work-grid');
        if (mainWorkGrid) {
            mainWorkGrid.scrollTo({ left: 0, behavior: 'smooth' });
        }
        if (typeof window.updateProjectsCounter === 'function') {
            setTimeout(window.updateProjectsCounter, 100);
        }
    }

    if (filterBtns.length > 0) {
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                setFilter(btn.getAttribute('data-filter'));
            });
        });
        // Default to FEATURED
        setFilter('featured');
    }

    // 5. Case Study Modal Logic
    const modal = document.getElementById('project-modal');
    const closeBtn = document.querySelector('.modal-close');
    const allWorkCards = document.querySelectorAll('.work-card');
    
    const projects = {
        "kibblix-branding": {
            title: "KIBBLIX BRANDING",
            category: "PET NUTRITION & BRAND IDENTITY",
            overview: "A premium brand identity design for Kibblix, a pet nutrition brand. The project covers logo design, typography, color system, and packaging — crafting a friendly yet authoritative visual language for the pet care market.",
            challenge: "Balancing approachability and trust in a category where quality perception directly impacts purchase decisions.",
            solution: "Developed a distinctive logotype paired with a warm, natural color palette and clean typography to communicate both care and credibility.",
            outcome: "A cohesive brand identity that positions Kibblix as a premium yet accessible pet nutrition brand.",
            link: "https://www.behance.net/gallery/249492929/Kibblix-Premium-Pet-Nutrition-Brand-Identity-Design"
        },
        "buqyan-branding": {
            title: "BUQYAN STUDIOS",
            category: "BRAND IDENTITY",
            overview: "A premium brand identity design for Buqyan Studios, focusing on minimal aesthetics and cinematic storytelling.",
            challenge: "Translating the essence of a design studio into a cohesive visual system.",
            solution: "Developed a custom logotype and a refined color palette that resonates with a high-end audience.",
            outcome: "Strong brand presence and consistent visual communication across all platforms.",
            link: "https://www.behance.net/gallery/245536105/BUQYAN-STUDIOS-BRAND-IDENTITY"
        },
        "bakeland-branding": {
            title: "BAKE LAND BAKERY",
            category: "VISUAL IDENTITY 2026",
            overview: "A future-forward visual identity for Bake Land Bakery, blending traditional warmth with modern precision.",
            challenge: "Creating a timeless identity that stands out in a competitive market.",
            solution: "Used organic textures and elegant typography to evoke a sense of premium quality.",
            outcome: "Enhanced brand perception and a distinctive visual language.",
            link: "https://www.behance.net/gallery/245187723/BAKE-LAND-BAKERY-VISUAL-IDENTITY-2026"
        },
        "mbg-brochure": {
            title: "MBG BROCHURE",
            category: "BRANDING & PRINT DESIGN",
            link: "https://www.behance.net/gallery/248879001/MBG-BROCHURE-%28First-draft-design%29"
        },
        "al-balad": { title: "Al Balad", category: "POSTER DESIGN", overview: "Visual storytelling through minimal poster design.", link: "https://www.instagram.com/p/DTdQO4zCc_J/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==" },
        "7-up": { title: "7 UP", category: "POSTER DESIGN", overview: "Creative advertising poster for 7 UP.", link: "https://www.instagram.com/p/DRxN96XEqAQ/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==" },
        "uefa": { title: "UEFA CHAMPIONS LEAGUE", category: "POSTER DESIGN", overview: "Dynamic sports poster design.", link: "https://www.instagram.com/p/DRMr7OQCTa_/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==" },
        "akale-poster": { title: "AKALE", category: "POSTER DESIGN", overview: "Film poster design for the short film Akale.", link: "https://www.instagram.com/p/DWWffM_jD6z/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==" },
        "dreck": { title: "DRECK FILM POSTER", category: "POSTER DESIGN", overview: "Gritty and cinematic film poster design.", link: "https://www.instagram.com/p/DR-BQJakko9/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==" },
        "raayan": { title: "RAAYAN", category: "POSTER DESIGN", overview: "Film poster design for Raayan.", link: "https://www.instagram.com/p/DRJZCuIiTDU/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==" },
        "spiderman": { title: "SPIDERMAN", category: "POSTER DESIGN", overview: "Fan-made poster for Spiderman.", link: "https://www.instagram.com/p/DQwjEQDCde3/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==" },
        "retro": { title: "RETRO", category: "POSTER DESIGN", overview: "Retro-style poster design.", link: "https://www.instagram.com/p/DRPvDbLkidG/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==" },
        "maggi": { title: "MAGGI", category: "POSTER DESIGN", overview: "Advertising poster for Maggi.", link: "https://www.instagram.com/p/DQ7IFzIErug/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==" },
        "crunch": { title: "CRUNCH", category: "POSTER DESIGN", overview: "High-impact visual design.", link: "https://www.behance.net/muhammedsidhan2" },
        "f4fish": { title: "F4FISH", category: "POSTER DESIGN", overview: "Fresh and clean poster design.", link: "https://www.behance.net/muhammedsidhan2" },
        "bakeland-grid": { title: "Bake Land Instagram Grid", category: "SOCIAL MEDIA DESIGN", overview: "Cohesive Instagram grid design for Bake Land.", link: "https://www.behance.net/muhammedsidhan2" },
        "malabar-mess": { title: "Malabar Mess", category: "POSTER DESIGN", overview: "Visual storytelling for Malabar Mess.", link: "https://www.behance.net/muhammedsidhan2" },
        "super-sunday": { title: "Super Sunday Poster", category: "POSTER DESIGN", overview: "Promotional poster for Super Sunday at Bake Land.", link: "https://www.behance.net/muhammedsidhan2" },
        "akale-video": {
            title: "AKALE SHORT FILM",
            category: "VIDEO PRODUCTION",
            overview: "Cinematic short film project showcasing visual storytelling and emotional depth.",
            link: "https://youtu.be/1VW2f7f5x3o?si=wvcyoEHYbHO5anLn"
        },
        "porsche": {
            title: "Porsche GT3",
            category: "VIDEO EDITING",
            overview: "A high-octane edit for the Porsche GT3, emphasizing speed, sound, and engineering excellence.",
            link: "https://youtu.be/M9EkmvSulLs?si=k6kVZ2RPstcM4tLs"
        },
        "panda": {
            title: "KUNGFU PANDA",
            category: "VIDEO EDITING",
            overview: "Dynamic video edit featuring character-driven action and vibrant visuals.",
            link: "https://youtu.be/-jTDNNV1JnU?si=IoqN-geyxhfHxQbH"
        },
        "buqyan-motion": {
            title: "BUQYAN STUDIOS ANIMATION",
            category: "MOTION GRAPHICS",
            overview: "Animated identity for Buqyan Studios, bringing the brand to life through smooth transitions.",
            link: "https://youtu.be/-YlR_YzfytU"
        },
        "buqyan-legend": {
            title: "BUQYAN STUDIOS LEGEND",
            category: "MOTION GRAPHICS",
            overview: "Legendary brand animation sequence for high-impact visual storytelling.",
            link: "https://youtu.be/1k_bFoVfA9s?si=W9PRSRNgDrbGdo7X"
        },
        "spotify": {
            title: "SPOTIFY LOGO ANIMATION",
            category: "MOTION GRAPHICS",
            overview: "A playful and rhythmic logo animation for Spotify, aligned with its audio-centric brand.",
            link: "https://youtu.be/2p88S0Lwz_g?si=E5xVvLOoBvR5FLfI"
        },
        "boat": {
            title: "Boat logo Animation",
            category: "MOTION GRAPHICS",
            overview: "Dynamic logo animation for Boat, capturing the energy of sound and movement.",
            link: "https://youtu.be/r6qnNStNwN4?si=TlMpoprsDi8vMCPF"
        },
        "samsung-print": {
            title: "SAMSUNG CATALOGUE",
            category: "PRINT DESIGN",
            overview: "Comprehensive catalogue design for Samsung, focusing on product hierarchy and clean layouts.",
            link: "https://www.behance.net/gallery/241535081/SAMSUNG-CATALOGUE-DESIGN-MOCKUP"
        },
        "tictac-print": {
            title: "TICTAC AD",
            category: "PRINT DESIGN",
            overview: "Creative advertising design for TicTac, emphasizing freshness and vibrant visual language.",
            link: "https://www.behance.net/gallery/238938235/TICTAC-AD?platform=direct"
        },
        "ponnani-print": {
            title: "BROCHURE DESIGN",
            category: "PRINT DESIGN",
            overview: "Elegant brochure design for the Ponnani project, showcasing heritage and modern design.",
            link: "https://www.behance.net/gallery/240278381/BROCHURE-OF-PONNANI"
        },
        "bakeland-menu": {
            title: "BAKE LAND MENU",
            category: "PRINT DESIGN",
            overview: "Premium menu design for Bake Land Bakery, highlighting their exquisite offerings.",
            link: "https://www.behance.net/muhammedsidhan2"
        },
        "mbg-nigeria": {
            title: "MBG INTEGRATED FARMS PVT LMT",
            category: "NIGERIA | BROCHURE DESIGN",
            overview: "A premium brochure design for an integrated farming leader in Nigeria, focusing on clarity and professional presentation.",
            link: "https://www.behance.net/muhammedsidhan2"
        },
        "global-solution": {
            title: "GLOBAL SOLUTION CATERING",
            category: "QATAR | BRANDING",
            overview: "Strategic brand identity development for a premier catering service in Qatar.",
            link: "https://www.behance.net/muhammedsidhan2"
        },
        "zidhaf-kitchen": {
            title: "ZIDHAF KITCHEN",
            category: "INDONESIA | BRANDING",
            overview: "Modern and vibrant brand identity for a culinary venture in Indonesia.",
            link: "https://www.behance.net/muhammedsidhan2"
        }
    };

    if (allWorkCards.length > 0) {
        allWorkCards.forEach(card => {
            card.addEventListener('click', () => {
                // AI Filmmaking cards open the full-screen video player modal with sound
                const filmIdxAttr = card.getAttribute('data-film-index');
                if (filmIdxAttr !== null && typeof window.openAIFilmModal === 'function') {
                    window.openAIFilmModal(parseInt(filmIdxAttr, 10));
                    return;
                }

                // Latest Creative poster cards open the full-size lightbox modal
                const creativeIdxAttr = card.getAttribute('data-creative-index');
                if (creativeIdxAttr !== null && typeof window.openCreativeModal === 'function') {
                    window.openCreativeModal(parseInt(creativeIdxAttr, 10));
                    return;
                }

                const pId = card.getAttribute('data-project');
                const data = projects[pId];
                
                if (data && data.link) {
                    window.open(data.link, '_blank');
                } else {
                    // Fallback to Behance profile if no specific link
                    window.open("https://www.behance.net/muhammedsidhan2", '_blank');
                }
            });
        });
    }

    if (closeBtn && modal) {
        closeBtn.addEventListener('click', () => {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        });
    }

    // 6. Contact Form Handling
    const contactForm = document.getElementById('contact-form');
    const formSuccess = document.getElementById('form-success');
    const submitBtn = document.getElementById('submit-btn');

    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault(); // Stop default form submit
            
            const formData = new FormData(contactForm);
            const name = (formData.get('entry.269513773') || '').toString().trim();
            const email = (formData.get('entry.1315283641') || '').toString().trim();
            const message = (formData.get('entry.1248789437') || '').toString().trim();
            const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

            // Client-side pre-validation
            if (name.length < 2 || name.length > 100) {
                alert('Please enter a valid name (2-100 characters).');
                const nameInput = document.getElementById('form-name');
                if (nameInput) nameInput.focus();
                return;
            }

            if (email.length < 5 || email.length > 150 || !emailRegex.test(email)) {
                alert('Please enter a valid email address.');
                const emailInput = document.getElementById('form-email');
                if (emailInput) emailInput.focus();
                return;
            }

            if (message.length < 10 || message.length > 3000) {
                alert('Please enter a message between 10 and 3,000 characters.');
                const messageInput = document.getElementById('form-message');
                if (messageInput) messageInput.focus();
                return;
            }

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerText = "Sending...";
            }

            // If running locally as a file:// or plain localhost dev server (not Cloudflare Pages / Workers),
            // mock a successful submission for dev convenience.
            const isLocalFile = window.location.protocol === 'file:';
            const isPlainLocalhost = (
                window.location.hostname === 'localhost' ||
                window.location.hostname === '127.0.0.1'
            ) && window.location.port !== '8788' && window.location.port !== '8787'; // 8788 = pages dev, 8787 = worker dev
            
            if (isLocalFile || isPlainLocalhost) {
                console.warn('Local environment detected (non-Cloudflare dev server). Mocking successful submission.');
                setTimeout(() => {
                    window.submitted = true;
                    window.handleFormResponse();
                }, 400);
                return;
            }
            
            // Append the recorded load time
            formData.set('form_load_time', (window.formLoadTime || Date.now()).toString());

            // If Turnstile script failed to load (e.g. blocked by ad-blocker), append
            // a sentinel value so the server knows to skip token verification gracefully.
            if (window.turnstileLoadFailed) {
                formData.set('cf-turnstile-response', 'TURNSTILE_LOAD_FAILED');
            }

            try {
                const response = await fetch('/api/submit-contact', {
                    method: 'POST',
                    body: formData
                });

                let result;
                try {
                    result = await response.json();
                } catch (parseErr) {
                    result = null;
                }

                if (response.ok && result && result.success) {
                    window.submitted = true;
                    window.handleFormResponse();
                } else {
                    const errorMsg = (result && result.error) 
                        ? result.error 
                        : `Submission failed (${response.status}: ${response.statusText || 'Error'}). Please try again.`;
                    alert(errorMsg);
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.innerText = "Send Message";
                    }
                    if (typeof turnstile !== 'undefined') {
                        turnstile.reset();
                    }
                }
            } catch (err) {
                console.error('[Contact Form Error]:', err);
                alert('A network error occurred while sending your message. Please check your connection and try again.');
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerText = "Send Message";
                }
                if (typeof turnstile !== 'undefined') {
                    turnstile.reset();
                }
            }
        });
    }

    window.handleFormResponse = function() {
        if (window.submitted && contactForm && formSuccess) {
            contactForm.style.display = 'none';
            formSuccess.style.display = 'block';
            window.submitted = false; // Reset for next time
            
            // Re-initialize lucide icons if any in success message
            if (typeof lucide !== 'undefined') {
                lucide.createIcons();
            }
        }
    };

    window.resetForm = function() {
        if (contactForm && formSuccess) {
            contactForm.reset();
            window.formLoadTime = Date.now(); // Reset timer
            contactForm.style.display = 'block';
            formSuccess.style.display = 'none';
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerText = "Send Message";
            }
            if (typeof turnstile !== 'undefined') {
                turnstile.reset();
            }
        }
    };

    // 7. Step-by-Step Poster Slider (Auto-Scroll + Manual Controls with transform: translateX)
    const track = document.getElementById('posterTrack');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const wrapper = document.getElementById('gallery-wrapper');

    if (track && prevBtn && nextBtn && wrapper) {
        let currentTranslate = 0;
        let autoSlideInterval = null;
        const autoSlideDelay = 3500; // Auto-scroll moves every 3.5 seconds

        // Calculate shift step dynamically: width of one poster + track's gap
        function getShiftAmount() {
            const item = track.querySelector('.poster-item');
            if (!item) return 482; // Fallback: 450px width + 32px gap
            const gap = parseFloat(window.getComputedStyle(track).gap) || 32;
            return item.offsetWidth + gap;
        }

        // Shift the slider track horizontally
        function shift(direction) {
            const shiftAmount = getShiftAmount();
            const maxScroll = track.scrollWidth - wrapper.clientWidth;

            if (direction === 'next') {
                currentTranslate -= shiftAmount;
                // If we scrolled past the end of the track, loop back to the beginning
                if (-currentTranslate > maxScroll + 10) { // 10px threshold buffer
                    currentTranslate = 0;
                }
            } else if (direction === 'prev') {
                currentTranslate += shiftAmount;
                // If we scrolled past the beginning, wrap around to the end
                if (currentTranslate > 10) {
                    currentTranslate = -maxScroll;
                }
            }

            // Apply horizontal transform shift
            track.style.transform = `translateX(${currentTranslate}px)`;
        }

        // Auto slide interval management
        function startAutoSlide() {
            stopAutoSlide();
            autoSlideInterval = setInterval(() => {
                shift('next');
            }, autoSlideDelay);
        }

        function stopAutoSlide() {
            if (autoSlideInterval) {
                clearInterval(autoSlideInterval);
                autoSlideInterval = null;
            }
        }

        function resetAutoSlide() {
            stopAutoSlide();
            startAutoSlide();
        }

        // Event listeners for manual navigation buttons
        nextBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            shift('next');
            resetAutoSlide(); // Reset interval upon manual interaction
        });

        prevBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            shift('prev');
            resetAutoSlide(); // Reset interval upon manual interaction
        });

        // Pause auto slide on hover for better user reading/engagement
        wrapper.addEventListener('mouseenter', stopAutoSlide);
        wrapper.addEventListener('mouseleave', startAutoSlide);

        // Initialize auto-sliding
        startAutoSlide();

        // Keep layout aligned perfectly on viewport size changes
        window.addEventListener('resize', () => {
            const maxScroll = track.scrollWidth - wrapper.clientWidth;
            if (-currentTranslate > maxScroll) {
                currentTranslate = -maxScroll;
                if (currentTranslate > 0) currentTranslate = 0;
                track.style.transform = `translateX(${currentTranslate}px)`;
            }
        });
    }

    // 7.5 AI Filmmaking Reel Showcase & Full-Screen Video Modal
    (function initAIFilmmakingShowcase() {
        const section = document.getElementById('ai-filmmaking');
        const filmWrapper = document.getElementById('filmGalleryWrapper');
        const filmTrack = document.getElementById('filmTrack');
        const filmPrevBtn = document.getElementById('filmPrevBtn');
        const filmNextBtn = document.getElementById('filmNextBtn');
        const filmCounter = document.getElementById('filmCounter');
        const cards = filmTrack ? Array.from(filmTrack.querySelectorAll('.film-card')) : [];

        const modal = document.getElementById('filmModal');
        const modalBackdrop = document.getElementById('filmModalBackdrop');
        const modalVideo = document.getElementById('filmModalVideo');
        const modalBrand = document.getElementById('filmModalBrand');
        const modalTitle = document.getElementById('filmModalTitle');
        const modalCounter = document.getElementById('filmModalCounter');
        const modalClose = document.getElementById('filmModalClose');
        const modalPrev = document.getElementById('filmModalPrev');
        const modalNext = document.getElementById('filmModalNext');

        if (!section || !filmWrapper || !filmTrack || !cards.length) return;

        const total = cards.length;
        const pad2 = (n) => String(n).padStart(2, '0');
        let currentTranslate = 0;
        let activeIndex = 0;
        let modalIndex = 0;
        let autoSlideTimer = null;
        let isModalOpen = false;
        let isSectionVisible = true;
        const isDesktopPointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches && window.innerWidth > 768;

        function getStepSize() {
            const first = cards[0];
            if (!first) return 304;
            const gap = parseFloat(window.getComputedStyle(filmTrack).gap) || 24;
            return first.offsetWidth + gap;
        }

        function updateCounter(index) {
            const clamped = Math.max(0, Math.min(total - 1, index));
            activeIndex = clamped;
            if (filmCounter) {
                filmCounter.textContent = `${pad2(clamped + 1)} / ${pad2(total)}`;
            }
        }

        function applyTranslate(value) {
            const maxScroll = Math.max(0, filmTrack.scrollWidth - filmWrapper.clientWidth);
            currentTranslate = Math.max(-maxScroll, Math.min(0, value));
            filmTrack.style.transform = `translateX(${currentTranslate}px)`;
            const step = getStepSize();
            const approxIdx = step > 0 ? Math.round(-currentTranslate / step) : 0;
            updateCounter(approxIdx);
        }

        function shiftFilm(dir) {
            if (window.innerWidth <= 768) return;
            const step = getStepSize();
            const maxScroll = Math.max(0, filmTrack.scrollWidth - filmWrapper.clientWidth);
            if (maxScroll <= 0) return;

            if (dir === 'next') {
                if (-currentTranslate >= maxScroll - 8) {
                    applyTranslate(0);
                } else {
                    applyTranslate(currentTranslate - step);
                }
            } else {
                if (currentTranslate >= -8) {
                    applyTranslate(-maxScroll);
                } else {
                    applyTranslate(currentTranslate + step);
                }
            }
        }

        function stopFilmAuto() {
            if (autoSlideTimer) {
                clearInterval(autoSlideTimer);
                autoSlideTimer = null;
            }
        }

        function startFilmAuto() {
            stopFilmAuto();
            if (isModalOpen || !isSectionVisible || document.hidden || window.innerWidth <= 768) return;
            autoSlideTimer = setInterval(() => shiftFilm('next'), 4500);
        }

        if (filmNextBtn) {
            filmNextBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                shiftFilm('next');
                startFilmAuto();
            });
        }

        if (filmPrevBtn) {
            filmPrevBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                shiftFilm('prev');
                startFilmAuto();
            });
        }

        // Pause auto-scroll on hover
        filmWrapper.addEventListener('mouseenter', stopFilmAuto);
        filmWrapper.addEventListener('mouseleave', startFilmAuto);

        // Mobile native scroll counter sync
        let scrollSyncRaf = null;
        filmWrapper.addEventListener('scroll', () => {
            if (window.innerWidth > 768 || scrollSyncRaf) return;
            scrollSyncRaf = requestAnimationFrame(() => {
                const step = getStepSize();
                const idx = step > 0 ? Math.round(filmWrapper.scrollLeft / step) : 0;
                updateCounter(idx);
                scrollSyncRaf = null;
            });
        }, { passive: true });

        // Lazy muted hover preview (desktop pointer only — 0 KB video loaded until hover)
        cards.forEach((card, idx) => {
            const previewVideo = card.querySelector('.film-preview-video');
            const src = card.getAttribute('data-src');

            card.addEventListener('mouseenter', () => {
                if (!previewVideo || !src || !isDesktopPointer() || isModalOpen) return;
                if (!previewVideo.getAttribute('src')) {
                    previewVideo.setAttribute('src', src);
                }
                const playPromise = previewVideo.play();
                card.classList.add('is-previewing');
                if (playPromise && typeof playPromise.catch === 'function') {
                    playPromise.catch(() => {
                        card.classList.remove('is-previewing');
                    });
                }
            });

            card.addEventListener('mouseleave', () => {
                if (!previewVideo) return;
                card.classList.remove('is-previewing');
                previewVideo.pause();
            });

            const openThisCard = () => openModal(idx);
            card.addEventListener('click', openThisCard);
            card.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openThisCard();
                }
            });
        });

        function pauseAllPreviews() {
            cards.forEach((card) => {
                card.classList.remove('is-previewing');
                const pv = card.querySelector('.film-preview-video');
                if (pv) pv.pause();
            });
        }

        function loadModalReel(idx) {
            modalIndex = (idx + total) % total;
            const card = cards[modalIndex];
            if (!card || !modalVideo) return;
            const src = card.getAttribute('data-src') || '';
            const poster = card.getAttribute('data-poster') || '';
            const brand = card.getAttribute('data-brand') || '';
            const title = card.getAttribute('data-title') || '';

            if (modalBrand) modalBrand.textContent = brand;
            if (modalTitle) modalTitle.textContent = title;
            if (modalCounter) modalCounter.textContent = `${pad2(modalIndex + 1)} / ${pad2(total)}`;

            modalVideo.pause();
            modalVideo.setAttribute('poster', poster);
            modalVideo.setAttribute('src', src);
            modalVideo.muted = false;
            modalVideo.load();
            const p = modalVideo.play();
            if (p && typeof p.catch === 'function') {
                p.catch(() => {});
            }
        }

        function openModal(idx) {
            if (!modal || !modalVideo) return;
            isModalOpen = true;
            stopFilmAuto();
            pauseAllPreviews();
            modal.classList.add('active');
            modal.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
            loadModalReel(idx);
            if (modalClose) modalClose.focus({ preventScroll: true });
        }

        function closeModal() {
            if (!modal || !modalVideo) return;
            isModalOpen = false;
            modal.classList.remove('active');
            modal.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
            modalVideo.pause();
            modalVideo.removeAttribute('src');
            modalVideo.load();
            startFilmAuto();
        }

        if (modalClose) modalClose.addEventListener('click', closeModal);
        if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);
        if (modalPrev) modalPrev.addEventListener('click', () => loadModalReel(modalIndex - 1));
        if (modalNext) modalNext.addEventListener('click', () => loadModalReel(modalIndex + 1));

        document.addEventListener('keydown', (e) => {
            if (!isModalOpen) return;
            if (e.key === 'Escape') {
                e.preventDefault();
                closeModal();
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                loadModalReel(modalIndex - 1);
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                loadModalReel(modalIndex + 1);
            }
        });

        // Only auto-scroll when section is visible in viewport and tab is active
        if ('IntersectionObserver' in window) {
            const obs = new IntersectionObserver((entries) => {
                isSectionVisible = entries.some((entry) => entry.isIntersecting);
                if (isSectionVisible) startFilmAuto();
                else stopFilmAuto();
            }, { threshold: 0.2 });
            obs.observe(section);
        }

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) stopFilmAuto();
            else startFilmAuto();
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth <= 768) {
                stopFilmAuto();
                filmTrack.style.transform = '';
                currentTranslate = 0;
                const step = getStepSize();
                const idx = step > 0 ? Math.round(filmWrapper.scrollLeft / step) : 0;
                updateCounter(idx);
            } else {
                applyTranslate(currentTranslate);
                startFilmAuto();
            }
        }, { passive: true });

        updateCounter(0);
        startFilmAuto();
        window.openAIFilmModal = openModal;
    })();

    // 7.6 Latest Creatives 4:5 Poster Showcase (Filterable Carousel + Lightbox Modal)
    (function initLatestCreativesShowcase() {
        const section = document.getElementById('latest-creatives');
        const lcWrapper = document.getElementById('lcGalleryWrapper');
        const lcTrack = document.getElementById('lcTrack');
        const lcPrevBtn = document.getElementById('lcPrevBtn');
        const lcNextBtn = document.getElementById('lcNextBtn');
        const lcCounter = document.getElementById('lcCounter');
        const filterBtns = section ? Array.from(section.querySelectorAll('.lc-filter-btn')) : [];
        const allCards = lcTrack ? Array.from(lcTrack.querySelectorAll('.lc-card')) : [];

        const modal = document.getElementById('lcModal');
        const modalBackdrop = document.getElementById('lcModalBackdrop');
        const modalImg = document.getElementById('lcModalImg');
        const modalBrand = document.getElementById('lcModalBrand');
        const modalTitle = document.getElementById('lcModalTitle');
        const modalCounter = document.getElementById('lcModalCounter');
        const modalClose = document.getElementById('lcModalClose');
        const modalPrev = document.getElementById('lcModalPrev');
        const modalNext = document.getElementById('lcModalNext');

        if (!section || !lcWrapper || !lcTrack || !allCards.length) return;

        const pad2 = (n) => String(n).padStart(2, '0');
        let currentTranslate = 0;
        let modalPos = 0;
        let isModalOpen = false;
        let isSectionVisible = true;
        let autoTimer = null;

        const getVisibleCards = () => allCards.filter((c) => !c.classList.contains('is-hidden'));

        function getStepSize() {
            const visible = getVisibleCards();
            if (!visible.length) return 344;
            const gap = parseFloat(window.getComputedStyle(lcTrack).gap) || 24;
            return visible[0].offsetWidth + gap;
        }

        function updateCounter(pos) {
            const total = getVisibleCards().length;
            if (!lcCounter) return;
            if (!total) {
                lcCounter.textContent = '00 / 00';
                return;
            }
            const clamped = Math.max(0, Math.min(total - 1, pos));
            lcCounter.textContent = `${pad2(clamped + 1)} / ${pad2(total)}`;
        }

        function updateArrowVisibility() {
            if (!lcPrevBtn || !lcNextBtn) return;
            if (window.innerWidth <= 768) {
                lcPrevBtn.style.display = 'none';
                lcNextBtn.style.display = 'none';
                return;
            }
            const maxScroll = Math.max(0, lcTrack.scrollWidth - lcWrapper.clientWidth);
            const show = maxScroll > 8;
            lcPrevBtn.style.display = show ? '' : 'none';
            lcNextBtn.style.display = show ? '' : 'none';
        }

        function applyTranslate(value) {
            const maxScroll = Math.max(0, lcTrack.scrollWidth - lcWrapper.clientWidth);
            currentTranslate = Math.max(-maxScroll, Math.min(0, value));
            lcTrack.style.transform = `translateX(${currentTranslate}px)`;
            const step = getStepSize();
            const pos = step > 0 ? Math.round(-currentTranslate / step) : 0;
            updateCounter(pos);
        }

        function shiftLc(dir) {
            if (window.innerWidth <= 768) return;
            const maxScroll = Math.max(0, lcTrack.scrollWidth - lcWrapper.clientWidth);
            if (maxScroll <= 8) return;
            const step = getStepSize();
            if (dir === 'next') {
                if (-currentTranslate >= maxScroll - 8) applyTranslate(0);
                else applyTranslate(currentTranslate - step);
            } else {
                if (currentTranslate >= -8) applyTranslate(-maxScroll);
                else applyTranslate(currentTranslate + step);
            }
        }

        function stopAuto() {
            if (autoTimer) {
                clearInterval(autoTimer);
                autoTimer = null;
            }
        }

        function startAuto() {
            stopAuto();
            if (isModalOpen || !isSectionVisible || document.hidden || window.innerWidth <= 768) return;
            const maxScroll = Math.max(0, lcTrack.scrollWidth - lcWrapper.clientWidth);
            if (maxScroll <= 8) return;
            autoTimer = setInterval(() => shiftLc('next'), 4800);
        }

        filterBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
                const filter = btn.getAttribute('data-brand-filter') || 'all';
                filterBtns.forEach((b) => {
                    const active = b === btn;
                    b.classList.toggle('active', active);
                    b.setAttribute('aria-selected', active ? 'true' : 'false');
                });
                allCards.forEach((card) => {
                    const match = filter === 'all' || card.getAttribute('data-brand') === filter;
                    card.classList.toggle('is-hidden', !match);
                });
                if (window.innerWidth <= 768) {
                    lcWrapper.scrollLeft = 0;
                    updateCounter(0);
                } else {
                    applyTranslate(0);
                }
                requestAnimationFrame(() => {
                    updateArrowVisibility();
                    startAuto();
                });
            });
        });

        if (lcNextBtn) {
            lcNextBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                shiftLc('next');
                startAuto();
            });
        }

        if (lcPrevBtn) {
            lcPrevBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                shiftLc('prev');
                startAuto();
            });
        }

        lcWrapper.addEventListener('mouseenter', stopAuto);
        lcWrapper.addEventListener('mouseleave', startAuto);

        let scrollRaf = null;
        lcWrapper.addEventListener('scroll', () => {
            if (window.innerWidth > 768 || scrollRaf) return;
            scrollRaf = requestAnimationFrame(() => {
                const step = getStepSize();
                const pos = step > 0 ? Math.round(lcWrapper.scrollLeft / step) : 0;
                updateCounter(pos);
                scrollRaf = null;
            });
        }, { passive: true });

        function renderModalAt(pos) {
            const visible = getVisibleCards();
            if (!visible.length || !modalImg) return;
            modalPos = (pos + visible.length) % visible.length;
            const card = visible[modalPos];
            const src = card.getAttribute('data-src') || '';
            const brand = card.getAttribute('data-brand') || '';
            const title = card.getAttribute('data-title') || '';

            modalImg.setAttribute('src', src);
            modalImg.setAttribute('alt', `${brand} — ${title}`);
            if (modalBrand) modalBrand.textContent = brand;
            if (modalTitle) modalTitle.textContent = title;
            if (modalCounter) modalCounter.textContent = `${pad2(modalPos + 1)} / ${pad2(visible.length)}`;
        }

        function openModalForCard(card) {
            const visible = getVisibleCards();
            const pos = visible.indexOf(card);
            if (pos === -1 || !modal) return;
            isModalOpen = true;
            stopAuto();
            modal.classList.add('active');
            modal.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
            renderModalAt(pos);
            if (modalClose) modalClose.focus({ preventScroll: true });
        }

        function closeModal() {
            if (!modal) return;
            isModalOpen = false;
            modal.classList.remove('active');
            modal.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
            startAuto();
        }

        allCards.forEach((card) => {
            card.addEventListener('click', () => openModalForCard(card));
            card.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openModalForCard(card);
                }
            });
        });

        if (modalClose) modalClose.addEventListener('click', closeModal);
        if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);
        if (modalPrev) modalPrev.addEventListener('click', () => renderModalAt(modalPos - 1));
        if (modalNext) modalNext.addEventListener('click', () => renderModalAt(modalPos + 1));

        document.addEventListener('keydown', (e) => {
            if (!isModalOpen) return;
            if (e.key === 'Escape') {
                e.preventDefault();
                closeModal();
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                renderModalAt(modalPos - 1);
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                renderModalAt(modalPos + 1);
            }
        });

        if ('IntersectionObserver' in window) {
            const obs = new IntersectionObserver((entries) => {
                isSectionVisible = entries.some((entry) => entry.isIntersecting);
                if (isSectionVisible) startAuto();
                else stopAuto();
            }, { threshold: 0.2 });
            obs.observe(section);
        }

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) stopAuto();
            else startAuto();
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth <= 768) {
                stopAuto();
                lcTrack.style.transform = '';
                currentTranslate = 0;
                const step = getStepSize();
                const pos = step > 0 ? Math.round(lcWrapper.scrollLeft / step) : 0;
                updateCounter(pos);
            } else {
                applyTranslate(currentTranslate);
                startAuto();
            }
            updateArrowVisibility();
        }, { passive: true });

        updateCounter(0);
        updateArrowVisibility();
        startAuto();
        window.openCreativeModal = function(cardIndex) {
            const targetCard = allCards.find((c) => parseInt(c.getAttribute('data-index'), 10) === cardIndex) || allCards[cardIndex];
            if (!targetCard) return;
            // Temporarily open directly against allCards order if card is filtered out
            if (targetCard.classList.contains('is-hidden')) {
                const allBtn = filterBtns.find((b) => b.getAttribute('data-brand-filter') === 'all');
                if (allBtn) allBtn.click();
            }
            openModalForCard(targetCard);
        };
    })();

    // 8. Magic Wand Cursor Effect — Continuous Glowing Line Trail (Desktop Pointer Only)
    (function initMagicWandTrail() {
        const isTouchScreen = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || window.innerWidth <= 768;
        if (isTouchScreen) return; // Completely skip canvas allocation and listeners on touch devices

        let canvas = document.getElementById('wand-trail-canvas');
        if (!canvas) {
            canvas = document.createElement('canvas');
            canvas.id = 'wand-trail-canvas';
            document.body.appendChild(canvas);
        }
        const ctx = canvas.getContext('2d', { alpha: true });
        if (!ctx) return;

        let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        function resizeCanvas() {
            dpr = Math.min(window.devicePixelRatio || 1, 1.5);
            canvas.width = Math.round(window.innerWidth * dpr);
            canvas.height = Math.round(window.innerHeight * dpr);
        }
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas, { passive: true });

        const points = [];
        const particles = [];
        const TRAIL_LIFETIME = 450;
        let isRendering = false;
        let lastMoveTime = 0;
        let animFrameId = null;

        function addPoint(x, y) {
            const now = performance.now();
            const dt = now - lastMoveTime;
            lastMoveTime = now;

            if (points.length > 0) {
                const last = points[points.length - 1];
                const dx = x - last.x;
                const dy = y - last.y;
                const distSq = dx * dx + dy * dy;
                if (distSq < 2.5) return;

                if (dt > 0) {
                    const dist = Math.sqrt(distSq);
                    const speed = (dist / dt) * 1000;
                    triggerWandSound(x, y, speed, dist);
                }

                if (Math.random() > 0.45 && distSq > 9) {
                    particles.push({
                        x: x + (Math.random() - 0.5) * 6,
                        y: y + (Math.random() - 0.5) * 6,
                        vx: (Math.random() - 0.5) * 1.2,
                        vy: (Math.random() - 0.5) * 1.2 - 0.3,
                        size: Math.random() * 2.2 + 1.2,
                        alpha: 1,
                        decay: Math.random() * 0.035 + 0.025,
                        color: Math.random() > 0.4 ? '#00f2fe' : (Math.random() > 0.5 ? '#ffffff' : '#a163f7')
                    });
                }
            }

            points.push({ x, y, time: now });
            if (!isRendering) {
                isRendering = true;
                animFrameId = requestAnimationFrame(render);
            }
        }

        function drawWandStarFlare(cx, cy, size, alpha) {
            ctx.save();
            ctx.translate(cx, cy);

            const rad = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 2.2);
            rad.addColorStop(0, `rgba(255, 255, 255, ${alpha * 0.95})`);
            rad.addColorStop(0.35, `rgba(0, 242, 254, ${alpha * 0.75})`);
            rad.addColorStop(0.7, `rgba(161, 99, 247, ${alpha * 0.35})`);
            rad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = rad;
            ctx.beginPath();
            ctx.arc(0, 0, size * 2.2, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.9})`;
            ctx.beginPath();
            ctx.moveTo(0, -size * 1.6);
            ctx.quadraticCurveTo(0, 0, size * 1.6, 0);
            ctx.quadraticCurveTo(0, 0, 0, size * 1.6);
            ctx.quadraticCurveTo(0, 0, -size * 1.6, 0);
            ctx.quadraticCurveTo(0, 0, 0, -size * 1.6);
            ctx.fill();

            ctx.restore();
        }

        function render() {
            const now = performance.now();

            while (points.length > 0 && now - points[0].time > TRAIL_LIFETIME) {
                points.shift();
            }

            if (points.length === 0 && particles.length === 0) {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                isRendering = false;
                animFrameId = null;
                return;
            }

            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.save();
            ctx.scale(dpr, dpr);
            ctx.globalCompositeOperation = 'lighter';

            if (points.length >= 2) {
                const midpoints = [];
                for (let i = 0; i < points.length - 1; i++) {
                    midpoints.push({
                        x: (points[i].x + points[i + 1].x) / 2,
                        y: (points[i].y + points[i + 1].y) / 2
                    });
                }

                const passes = [
                    { widthMult: 3.1, stroke: (a) => `rgba(161, 99, 247, ${a * 0.28})` },
                    { widthMult: 1.6, stroke: (a) => `rgba(0, 242, 254, ${a * 0.72})` },
                    { widthMult: 0.55, stroke: (a) => `rgba(255, 255, 255, ${a * 0.95})` }
                ];

                for (let p = 0; p < passes.length; p++) {
                    const pass = passes[p];
                    ctx.lineCap = 'round';
                    ctx.lineJoin = 'round';

                    for (let i = 0; i < points.length - 1; i++) {
                        const pt = points[i + 1];
                        const age = now - pt.time;
                        let progress = 1 - (age / TRAIL_LIFETIME);
                        if (progress < 0) progress = 0;
                        if (progress > 1) progress = 1;

                        const baseWidth = 0.5 + 5.5 * Math.pow(progress, 1.2);
                        const width = Math.max(0.6, baseWidth * pass.widthMult);
                        const alpha = Math.pow(progress, 1.3);

                        ctx.lineWidth = width;
                        ctx.strokeStyle = pass.stroke(alpha);

                        ctx.beginPath();
                        if (i === 0) {
                            ctx.moveTo(points[0].x, points[0].y);
                            ctx.lineTo(midpoints[0].x, midpoints[0].y);
                        } else {
                            ctx.moveTo(midpoints[i - 1].x, midpoints[i - 1].y);
                            ctx.quadraticCurveTo(points[i].x, points[i].y, midpoints[i].x, midpoints[i].y);
                        }

                        if (i === points.length - 2) {
                            ctx.lineTo(points[points.length - 1].x, points[points.length - 1].y);
                        }
                        ctx.stroke();
                    }
                }

                const head = points[points.length - 1];
                const timeSinceMove = now - lastMoveTime;
                if (timeSinceMove < 150) {
                    const tipAlpha = Math.max(0, 1 - (timeSinceMove / 150));
                    drawWandStarFlare(head.x, head.y, 6.5, tipAlpha);
                }
            }

            for (let i = particles.length - 1; i >= 0; i--) {
                const pt = particles[i];
                pt.x += pt.vx;
                pt.y += pt.vy;
                pt.alpha -= pt.decay;

                if (pt.alpha <= 0) {
                    particles.splice(i, 1);
                    continue;
                }

                ctx.save();
                ctx.translate(pt.x, pt.y);
                ctx.fillStyle = pt.color;

                const pSize = pt.size * pt.alpha;
                ctx.beginPath();
                ctx.moveTo(0, -pSize);
                ctx.lineTo(pSize * 0.6, 0);
                ctx.lineTo(0, pSize);
                ctx.lineTo(-pSize * 0.6, 0);
                ctx.closePath();
                ctx.fill();
                ctx.restore();
            }

            ctx.restore();
            animFrameId = requestAnimationFrame(render);
        }

        // Wand glowing cursor trail is optimized exclusively for desktop mouse interaction.
        window.addEventListener('mousemove', (e) => {
            addPoint(e.clientX, e.clientY);
        }, { passive: true });

        // ==========================================
        // Real-time Wand Sound Effect Engine
        // ==========================================
        const WAND_SFX_URL = 'https://res.cloudinary.com/dwtfgjpcj/video/upload/v1789143820/15-magic-sound-effects-pizza-hunter-sound_vuPooTMz_gt0yky.mp3';
        const WAND_SFX_FALLBACK = 'images/wand-sfx.mp3';

        let audioCtx = null;
        let masterGain = null;
        let wandAudioBuffer = null;
        let isAudioLoading = false;
        let isMuted = localStorage.getItem('wand_sfx_muted') === 'true';

        let lastSoundTime = 0;
        let lastSoundX = 0;
        let lastSoundY = 0;

        // E Major Pentatonic Celestial Chimes (procedural fallback)
        const CHIME_FREQS = [
            659.25, 739.99, 830.61, 987.77, 1108.73,
            1318.51, 1479.98, 1661.22, 1975.53, 2217.46,
            2637.02, 2959.96, 3322.44
        ];
        let noteCycle = 0;

        // Lazy-fetch raw audio arrayBuffer ONLY after interaction when unmuted
        let audioArrayBufferPromise = null;
        function ensureWandAudioFetch() {
            if (audioArrayBufferPromise || isMuted) return audioArrayBufferPromise;
            audioArrayBufferPromise = (async () => {
                try {
                    const res = await fetch(WAND_SFX_URL);
                    if (res.ok) return await res.arrayBuffer();
                } catch (_) {}
                try {
                    const localRes = await fetch(WAND_SFX_FALLBACK);
                    if (localRes.ok) return await localRes.arrayBuffer();
                } catch (_) {}
                return null;
            })();
            return audioArrayBufferPromise;
        }

        function getAudioContext() {
            if (!audioCtx) {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (!AudioCtx) return null;
                audioCtx = new AudioCtx();
                window.__sharedAudioCtx = audioCtx;
                masterGain = audioCtx.createGain();
                masterGain.gain.setValueAtTime(isMuted ? 0 : 0.22, audioCtx.currentTime);
                masterGain.connect(audioCtx.destination);
            }
            if (audioCtx.state === 'suspended') {
                audioCtx.resume().catch(() => {});
            }
            if (!isMuted && !wandAudioBuffer) {
                decodeWandAudio();
            }
            return audioCtx;
        }

        async function decodeWandAudio() {
            if (wandAudioBuffer || isAudioLoading || isMuted) return;
            isAudioLoading = true;
            try {
                const rawBuffer = await ensureWandAudioFetch();
                if (rawBuffer && audioCtx) {
                    const bufCopy = rawBuffer.slice(0);
                    wandAudioBuffer = await audioCtx.decodeAudioData(bufCopy);
                }
            } catch (e) {
                console.warn('Wand audio buffer decode note:', e);
            } finally {
                isAudioLoading = false;
            }
        }

        // Silent unlock on first interaction (required by browser autoplay policy)
        const unlockAudio = () => {
            const ctx = getAudioContext();
            if (ctx && ctx.state === 'suspended') {
                ctx.resume().catch(() => {});
            }
            window.removeEventListener('pointerdown', unlockAudio);
            window.removeEventListener('keydown', unlockAudio);
            window.removeEventListener('touchstart', unlockAudio);
        };
        window.addEventListener('pointerdown', unlockAudio, { passive: true });
        window.addEventListener('keydown', unlockAudio, { passive: true });
        window.addEventListener('touchstart', unlockAudio, { passive: true });

        function triggerWandSound(x, y, speed, dist, forcePlay = false) {
            if (isMuted) return;
            const ctx = getAudioContext();
            if (!ctx || ctx.state !== 'running') return;

            const now = performance.now();
            const timeSinceLast = now - lastSoundTime;
            const distFromLast = Math.hypot(x - lastSoundX, y - lastSoundY);

            // Require decisive wand motion unless forcePlay is true (e.g. toggle preview)
            if (!forcePlay) {
                if (speed < 160 || timeSinceLast < 220 || distFromLast < 28) return;
            }

            lastSoundTime = now;
            lastSoundX = x;
            lastSoundY = y;

            const t = ctx.currentTime;
            const speedRatio = Math.min(Math.max((speed - 160) / 1400, 0), 1);

            // If authentic magic sound effect buffer is ready, play with dynamic modulation
            if (wandAudioBuffer) {
                try {
                    const source = ctx.createBufferSource();
                    source.buffer = wandAudioBuffer;

                    // Dynamic pitch based on wand gesture speed (0.96x to 1.20x)
                    source.playbackRate.setValueAtTime(0.96 + speedRatio * 0.22, t);

                    const soundGain = ctx.createGain();
                    const vol = Math.min(0.14 + speedRatio * 0.12, 0.28);
                    soundGain.gain.setValueAtTime(0.001, t);
                    soundGain.gain.linearRampToValueAtTime(vol, t + 0.02);
                    soundGain.gain.exponentialRampToValueAtTime(0.001, t + 1.25);

                    if (typeof ctx.createStereoPanner === 'function') {
                        const panner = ctx.createStereoPanner();
                        const panVal = Math.max(-0.85, Math.min(0.85, (x / (window.innerWidth || 1)) * 1.7 - 0.85));
                        panner.pan.setValueAtTime(panVal, t);

                        source.connect(soundGain);
                        soundGain.connect(panner);
                        panner.connect(masterGain);
                    } else {
                        source.connect(soundGain);
                        soundGain.connect(masterGain);
                    }

                    source.start(t);
                    source.stop(t + 1.3);
                    return;
                } catch (_) {}
            }

            // Procedural crystal chime fallback
            const baseIndex = Math.floor(speedRatio * (CHIME_FREQS.length - 5));
            const freq = CHIME_FREQS[(baseIndex + (noteCycle++ % 4)) % CHIME_FREQS.length];
            const vol = Math.min(0.04 + speedRatio * 0.07, 0.11);

            const osc1 = ctx.createOscillator();
            const gain1 = ctx.createGain();
            osc1.type = 'sine';
            osc1.frequency.setValueAtTime(freq, t);
            gain1.gain.setValueAtTime(0.0001, t);
            gain1.gain.linearRampToValueAtTime(vol, t + 0.006);
            gain1.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);

            const osc2 = ctx.createOscillator();
            const gain2 = ctx.createGain();
            osc2.type = 'sine';
            osc2.frequency.setValueAtTime(freq * 2.756, t);
            gain2.gain.setValueAtTime(0.0001, t);
            gain2.gain.linearRampToValueAtTime(vol * 0.28, t + 0.004);
            gain2.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);

            if (typeof ctx.createStereoPanner === 'function') {
                const panner = ctx.createStereoPanner();
                const panVal = Math.max(-0.85, Math.min(0.85, (x / (window.innerWidth || 1)) * 1.7 - 0.85));
                panner.pan.setValueAtTime(panVal, t);

                osc1.connect(gain1);
                osc2.connect(gain2);
                gain1.connect(panner);
                gain2.connect(panner);
                panner.connect(masterGain);
            } else {
                osc1.connect(gain1);
                osc2.connect(gain2);
                gain1.connect(masterGain);
                gain2.connect(masterGain);
            }

            osc1.start(t);
            osc1.stop(t + 0.24);
            osc2.start(t);
            osc2.stop(t + 0.13);
        }

        // Navbar Sound Toggle Management
        function setupSoundToggle() {
            const toggle = document.getElementById('sound-toggle');
            if (!toggle) return;

            const iconOn = toggle.querySelector('.sound-icon-on');
            const iconOff = toggle.querySelector('.sound-icon-off');

            function updateToggleUI() {
                if (isMuted) {
                    toggle.classList.add('muted');
                    toggle.setAttribute('aria-pressed', 'false');
                    toggle.setAttribute('title', 'Unmute Wand Sound');
                    if (iconOn) iconOn.style.display = 'none';
                    if (iconOff) iconOff.style.display = '';
                    if (masterGain && audioCtx) {
                        masterGain.gain.setValueAtTime(0, audioCtx.currentTime);
                    }
                } else {
                    toggle.classList.remove('muted');
                    toggle.setAttribute('aria-pressed', 'true');
                    toggle.setAttribute('title', 'Mute Wand Sound');
                    if (iconOn) iconOn.style.display = '';
                    if (iconOff) iconOff.style.display = 'none';
                    if (masterGain && audioCtx) {
                        masterGain.gain.setValueAtTime(0.22, audioCtx.currentTime);
                    }
                }
            }

            updateToggleUI();

            const handleToggleClick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                isMuted = !isMuted;
                localStorage.setItem('wand_sfx_muted', isMuted ? 'true' : 'false');
                updateToggleUI();

                // If unmuting, resume audio context and play a welcoming preview chime
                if (!isMuted) {
                    const ctx = getAudioContext();
                    if (ctx && ctx.state === 'suspended') {
                        ctx.resume().then(() => {
                            triggerWandSound(window.innerWidth / 2, window.innerHeight / 2, 800, 100, true);
                        }).catch(() => {});
                    } else {
                        triggerWandSound(window.innerWidth / 2, window.innerHeight / 2, 800, 100, true);
                    }
                }
            };

            toggle.addEventListener('click', handleToggleClick);
            toggle.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    handleToggleClick(e);
                }
            });
        }

        setupSoundToggle();
    })();

    function createSparkle(x, y) {
        const sparkle = document.createElement('div');
        sparkle.className = 'sparkle';

        // Randomize size
        const size = Math.random() * 8 + 4;
        sparkle.style.width = size + 'px';
        sparkle.style.height = size + 'px';

        // Positioning
        sparkle.style.left = x + 'px';
        sparkle.style.top = y + 'px';

        // Random drift (physics-like spread)
        const driftX = (Math.random() - 0.5) * 80;
        const driftY = (Math.random() - 0.5) * 40;
        sparkle.style.setProperty('--drift-x', driftX + 'px');
        sparkle.style.setProperty('--drift-y', driftY + 'px');

        // Randomize duration slightly for natural feel
        const duration = Math.random() * 400 + 600;
        sparkle.style.setProperty('--duration', duration + 'ms');

        // Pick a color pair from the gradient palette
        const colorPairs = [
            { from: '#00d2ff', to: '#a163f7' },
            { from: '#a163f7', to: '#00d2ff' },
            { from: '#00d2ff', to: '#ffffff' },
            { from: '#ffffff', to: '#a163f7' }
        ];
        const pair = colorPairs[Math.floor(Math.random() * colorPairs.length)];
        sparkle.style.setProperty('--color-from', pair.from);
        sparkle.style.setProperty('--color-to', pair.to);
        sparkle.style.setProperty('--glow-size', size + 'px');

        // Inner glowing dot
        const inner = document.createElement('div');
        inner.className = 'sparkle-inner';
        sparkle.appendChild(inner);

        document.body.appendChild(sparkle);

        setTimeout(() => sparkle.remove(), duration);
    }
    // Mobile & Tablet Tap Droplet Effect with Cursor Glazing
    function createDroplet(x, y) {
        const container = document.createElement('div');
        container.className = 'tap-droplet-container';
        container.style.left = x + 'px';
        container.style.top = y + 'px';

        const core = document.createElement('div');
        core.className = 'tap-droplet-core';

        const wave1 = document.createElement('div');
        wave1.className = 'tap-droplet-wave';

        const wave2 = document.createElement('div');
        wave2.className = 'tap-droplet-wave wave-2';

        container.appendChild(wave1);
        container.appendChild(wave2);
        container.appendChild(core);
        document.body.appendChild(container);

        // Radiant glazing sparkle burst around droplet
        const count = 5;
        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2 + (Math.random() * 0.4 - 0.2);
            const dist = Math.random() * 24 + 10;
            createSparkle(x + Math.cos(angle) * dist, y + Math.sin(angle) * dist);
        }

        setTimeout(() => container.remove(), 850);
    }

    // Touch & Tablet Tap listener
    let lastTapTime = 0;
    const handleTouchOrPointerTap = (x, y) => {
        const now = Date.now();
        if (now - lastTapTime < 140) return;
        lastTapTime = now;
        createDroplet(x, y);
    };

    document.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'touch' || e.pointerType === 'pen' || window.innerWidth <= 1024) {
            handleTouchOrPointerTap(e.clientX, e.clientY);
        }
    }, { passive: true });

    // Mobile scrolling is kept 100% clean and hardware-accelerated without continuous DOM insertions.


    // 9. Kibblix Pet Nutrition Showcase — pixel-based vertical slider
    (function () {
        const viewport = document.getElementById('kibblixViewport');
        const track    = document.getElementById('kibblixTrack');
        const upBtn    = document.getElementById('kibblixUpBtn');
        const downBtn  = document.getElementById('kibblixDownBtn');

        if (!viewport || !track || !upBtn || !downBtn) return;

        let scrollAmount = 0;

        function getMaxScroll() {
            return Math.max(0, track.scrollHeight - viewport.clientHeight);
        }

        function applyTranslate() {
            track.style.transform = 'translateY(-' + scrollAmount + 'px)';
            
            // Toggle disabled visual styles
            const atTop = scrollAmount <= 0;
            const atBottom = scrollAmount >= getMaxScroll();
            upBtn.classList.toggle('disabled', atTop);
            downBtn.classList.toggle('disabled', atBottom);
        }

        downBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const max = getMaxScroll();
            scrollAmount += viewport.clientHeight;
            if (scrollAmount > max) {
                scrollAmount = max;
            }
            applyTranslate();
        });

        upBtn.addEventListener('click', (e) => {
            e.preventDefault();
            scrollAmount -= viewport.clientHeight;
            if (scrollAmount < 0) {
                scrollAmount = 0;
            }
            applyTranslate();
        });

        // Debounced resize — prevents continuous main-thread work on mobile/orientation flip
        let resizeTimer;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                const max = getMaxScroll();
                if (scrollAmount > max) {
                    scrollAmount = max;
                }
                if (scrollAmount < 0) {
                    scrollAmount = 0;
                }
                applyTranslate();
            }, 150);
        });

        // Wait until images have loaded so scroll bounds are correct
        window.addEventListener('load', () => {
            applyTranslate();
        });

        // Fallback init — handles cases where DOMContentLoaded fires before images report height
        setTimeout(() => {
            applyTranslate();
        }, 600);
    })();

    // Mobile Slider Dots Synchronization (Brand Recognition & Upcoming Works)
    const setupMobileSliderDots = (trackId, dotsId, dotClass) => {
        const track = document.getElementById(trackId);
        const dotsContainer = document.getElementById(dotsId);
        if (!track || !dotsContainer) return;
        const dots = dotsContainer.querySelectorAll(`.${dotClass}`);
        if (dots.length === 0) return;

        const getStep = () => {
            const card = track.querySelector('.brand-card, .work-card');
            const gap = parseFloat(getComputedStyle(track).gap) || 20;
            return card ? card.offsetWidth + gap : track.offsetWidth;
        };

        track.addEventListener('scroll', () => {
            const scrollLeft = track.scrollLeft;
            if (scrollLeft <= 0) {
                dots.forEach((dot, idx) => {
                    dot.classList.toggle('active', idx === 0);
                });
                return;
            }
            const step = getStep();
            const activeIndex = Math.min(dots.length - 1, Math.max(0, Math.round(scrollLeft / step)));
            dots.forEach((dot, idx) => {
                dot.classList.toggle('active', idx === activeIndex);
            });
        }, { passive: true });

        dots.forEach((dot, idx) => {
            dot.addEventListener('click', () => {
                const step = getStep();
                track.scrollTo({ left: idx * step, behavior: 'smooth' });
            });
        });
    };

    setupMobileSliderDots('brandCardsTrack', 'brandSliderDots', 'brand-dot');
    setupMobileSliderDots('upcomingWorksTrack', 'upcomingSliderDots', 'upcoming-dot');

    // Projects Mobile Slider Controls & Live Counter
    const setupProjectsMobileSlider = () => {
        const grid = document.getElementById('main-work-grid');
        const prevBtn = document.getElementById('projPrevBtn');
        const nextBtn = document.getElementById('projNextBtn');
        const currentEl = document.getElementById('projCurrentIndex');
        const totalEl = document.getElementById('projTotalCount');
        if (!grid) return;

        let cachedStep = 0;
        const calculateStep = () => {
            const visible = grid.querySelector('.work-card:not(.hidden)');
            if (!visible) return grid.offsetWidth || 300;
            const gap = parseFloat(window.getComputedStyle(grid).gap) || 16;
            cachedStep = visible.offsetWidth + gap;
            return cachedStep;
        };

        const updateCounter = () => {
            const visibleCards = grid.querySelectorAll('.work-card:not(.hidden)');
            const total = visibleCards.length;
            if (totalEl) totalEl.textContent = total;
            if (total === 0) return;

            const scrollLeft = grid.scrollLeft;
            if (scrollLeft <= 4) {
                if (currentEl) currentEl.textContent = 1;
                return;
            }
            const step = cachedStep || calculateStep();
            const activeIdx = Math.min(total - 1, Math.max(0, Math.round(scrollLeft / step)));
            if (currentEl) currentEl.textContent = activeIdx + 1;
        };

        calculateStep();
        window.addEventListener('resize', calculateStep, { passive: true });
        grid.addEventListener('scroll', updateCounter, { passive: true });

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                const step = cachedStep || calculateStep();
                grid.scrollBy({ left: -step, behavior: 'smooth' });
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                const step = cachedStep || calculateStep();
                grid.scrollBy({ left: step, behavior: 'smooth' });
            });
        }

        window.updateProjectsCounter = () => {
            calculateStep();
            updateCounter();
        };
        updateCounter();
    };

    setupProjectsMobileSlider();

    // Skills & Expertise Mobile Slider Controls & Live Counter
    const setupSkillsMobileSlider = () => {
        const track = document.getElementById('skillsTrack');
        const prevBtn = document.getElementById('skillPrevBtn');
        const nextBtn = document.getElementById('skillNextBtn');
        const currentEl = document.getElementById('skillCurrentIndex');
        const totalEl = document.getElementById('skillTotalCount');
        if (!track) return;

        const cards = Array.from(track.querySelectorAll('.skill-card'));
        if (totalEl) totalEl.textContent = cards.length;

        const getStep = () => {
            const gap = parseFloat(getComputedStyle(track).gap) || 20;
            return cards[0] ? cards[0].offsetWidth + gap : track.offsetWidth;
        };

        const updateCounter = () => {
            if (cards.length === 0) return;
            const scrollLeft = track.scrollLeft;
            if (scrollLeft <= 0) {
                if (currentEl) currentEl.textContent = 1;
                return;
            }
            const step = getStep();
            const activeIdx = Math.min(cards.length - 1, Math.max(0, Math.round(scrollLeft / step)));
            if (currentEl) currentEl.textContent = activeIdx + 1;
        };

        track.addEventListener('scroll', updateCounter, { passive: true });

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                const step = getStep();
                track.scrollBy({ left: -step, behavior: 'smooth' });
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                const step = getStep();
                track.scrollBy({ left: step, behavior: 'smooth' });
            });
        }

        updateCounter();
    };

    setupSkillsMobileSlider();

    // 11. Testimonials - Torn Paper Interactive Slider with Tactile Card Flip SFX
    const setupTestimonialsSlider = () => {
        const stage = document.getElementById('testimonialStage');
        const prevBtn = document.getElementById('testimonialPrev');
        const nextBtn = document.getElementById('testimonialNext');
        const dotsContainer = document.getElementById('testimonialDots');
        
        if (!stage) return;

        const slides = stage.querySelectorAll('.testimonial-card-item');
        const dots = dotsContainer ? dotsContainer.querySelectorAll('.testimonial-dot') : [];
        if (slides.length <= 1) return;

        // ----------------------------------------------------
        // Testimonials Paper Flip Sound Effect Engine
        // ----------------------------------------------------
        const FLIP_SFX_URL = 'https://res.cloudinary.com/dwtfgjpcj/video/upload/v1789144151/flip-ct-md_e0hqo3.mp3';
        const FLIP_SFX_FALLBACK = 'images/flip-sfx.mp3';

        let flipAudioCtx = null;
        let flipAudioBuffer = null;
        let isFlipLoading = false;

        // Lazy-fetch flip audio once (reuses shared AudioContext, zero eager double-download)
        const initFlipAudio = async () => {
            if (flipAudioBuffer || isFlipLoading) return;
            if (localStorage.getItem('wand_sfx_muted') === 'true') return;
            try {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (AudioCtx && !flipAudioCtx) {
                    flipAudioCtx = window.__sharedAudioCtx || new AudioCtx();
                    window.__sharedAudioCtx = flipAudioCtx;
                }
                if (flipAudioCtx) {
                    isFlipLoading = true;
                    let rawBuf = null;
                    try {
                        const res = await fetch(FLIP_SFX_URL);
                        if (res.ok) rawBuf = await res.arrayBuffer();
                    } catch (_) {}
                    if (!rawBuf) {
                        try {
                            const resFallback = await fetch(FLIP_SFX_FALLBACK);
                            if (resFallback.ok) rawBuf = await resFallback.arrayBuffer();
                        } catch (_) {}
                    }
                    if (rawBuf && flipAudioCtx) {
                        const bufCopy = rawBuf.slice(0);
                        flipAudioBuffer = await flipAudioCtx.decodeAudioData(bufCopy);
                    }
                }
            } catch (_) {}
            finally {
                isFlipLoading = false;
            }
        };

        let isSliderVisible = false;
        if ('IntersectionObserver' in window && stage) {
            const stageObs = new IntersectionObserver((entries) => {
                if (entries[0]) {
                    isSliderVisible = entries[0].isIntersecting;
                    if (isSliderVisible) initFlipAudio();
                }
            }, { threshold: 0.1, rootMargin: '250px 0px' });
            stageObs.observe(stage);
        }
        const isSliderInView = () => isSliderVisible;

        const playFlipSound = () => {
            // Respect global navbar mute toggle
            if (localStorage.getItem('wand_sfx_muted') === 'true') return;
            if (!flipAudioBuffer) {
                initFlipAudio();
                return;
            }

            // Web Audio API (Zero latency, polyphonic overlapping)
            if (flipAudioCtx && flipAudioBuffer) {
                if (flipAudioCtx.state === 'suspended') {
                    flipAudioCtx.resume().catch(() => {});
                }
                try {
                    const source = flipAudioCtx.createBufferSource();
                    source.buffer = flipAudioBuffer;
                    // Natural tactile pitch variation (0.97x - 1.03x)
                    source.playbackRate.value = 0.97 + Math.random() * 0.06;
                    const gainNode = flipAudioCtx.createGain();
                    gainNode.gain.value = 0.42;
                    source.connect(gainNode);
                    gainNode.connect(flipAudioCtx.destination);
                    source.start(0);
                } catch (_) {}
            }
        };

        let currentIndex = 0;
        let autoSlideTimer = null;
        const autoSlideDelay = 6500; // 6.5s gentle auto-rotation

        const goToSlide = (index, isAuto = false) => {
            let targetIndex = index;
            if (targetIndex < 0) {
                targetIndex = slides.length - 1;
            } else if (targetIndex >= slides.length) {
                targetIndex = 0;
            }

            // Only transition and play SFX if slide actually changes
            if (targetIndex === currentIndex) return;

            currentIndex = targetIndex;

            // Play flip sound on user action, or on auto-turn if testimonials are visible in viewport
            if (!isAuto || isSliderInView()) {
                playFlipSound();
            }

            slides.forEach((slide, i) => {
                const isActive = i === currentIndex;
                slide.classList.toggle('active', isActive);
                slide.setAttribute('aria-hidden', isActive ? 'false' : 'true');
            });

            dots.forEach((dot, i) => {
                const isActive = i === currentIndex;
                dot.classList.toggle('active', isActive);
                dot.setAttribute('aria-selected', isActive ? 'true' : 'false');
            });
        };

        const nextSlide = (isAuto = false) => goToSlide(currentIndex + 1, isAuto);
        const prevSlide = () => goToSlide(currentIndex - 1, false);

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                prevSlide();
                resetAutoTimer();
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                nextSlide(false);
                resetAutoTimer();
            });
        }

        dots.forEach((dot, i) => {
            dot.addEventListener('click', () => {
                goToSlide(i, false);
                resetAutoTimer();
            });
        });

        // Touch & Swipe Support for Mobile / Tablet
        let touchStartX = 0;
        let touchStartY = 0;
        let touchEndX = 0;
        let touchEndY = 0;

        stage.addEventListener('touchstart', (e) => {
            if (e.touches && e.touches[0]) {
                touchStartX = e.touches[0].clientX;
                touchStartY = e.touches[0].clientY;
            }
        }, { passive: true });

        stage.addEventListener('touchend', (e) => {
            if (e.changedTouches && e.changedTouches[0]) {
                touchEndX = e.changedTouches[0].clientX;
                touchEndY = e.changedTouches[0].clientY;
                const diffX = touchStartX - touchEndX;
                const diffY = touchStartY - touchEndY;

                if (Math.abs(diffX) > 40 && Math.abs(diffX) > Math.abs(diffY)) {
                    if (diffX > 0) {
                        nextSlide(false);
                    } else {
                        prevSlide();
                    }
                    resetAutoTimer();
                }
            }
        }, { passive: true });

        // Keyboard navigation when hovering or focusing the slider container
        const sliderContainer = stage.closest('.testimonial-slider-container');
        if (sliderContainer) {
            sliderContainer.addEventListener('keydown', (e) => {
                if (e.key === 'ArrowLeft') {
                    prevSlide();
                    resetAutoTimer();
                } else if (e.key === 'ArrowRight') {
                    nextSlide(false);
                    resetAutoTimer();
                }
            });

            sliderContainer.addEventListener('mouseenter', () => clearInterval(autoSlideTimer));
            sliderContainer.addEventListener('mouseleave', () => resetAutoTimer());
        }

        const resetAutoTimer = () => {
            clearInterval(autoSlideTimer);
            autoSlideTimer = setInterval(() => nextSlide(true), autoSlideDelay);
        };

        resetAutoTimer();
    };

    setupTestimonialsSlider();

    /* -------------------------------------------------------------------------- */
    /* Luxury Site Footer: Back to Top & 1-Click Copy Email                       */
    /* -------------------------------------------------------------------------- */
    const setupSiteFooter = () => {
        // 1. Back to Top
        const backToTopBtn = document.getElementById('footerBackToTop');
        if (backToTopBtn) {
            backToTopBtn.addEventListener('click', () => {
                window.scrollTo({
                    top: 0,
                    behavior: 'smooth'
                });
            });
        }

        // 2. 1-Click Email Copy
        const emailBox = document.getElementById('footerEmailBox');
        const copyBtn = document.getElementById('footerCopyBtn');
        const copyStatus = document.getElementById('footerCopyStatus');

        if (emailBox) {
            const emailAddress = 'zidhandesigns@gmail.com';
            let resetTimer = null;

            const triggerSuccessState = () => {
                if (copyBtn) {
                    copyBtn.classList.add('copied');
                    const copyIcon = copyBtn.querySelector('.copy-icon-svg');
                    const checkIcon = copyBtn.querySelector('.check-icon-svg');
                    if (copyIcon) copyIcon.style.display = 'none';
                    if (checkIcon) checkIcon.style.display = 'block';
                }
                if (copyStatus) {
                    copyStatus.textContent = 'Copied to clipboard! ✓';
                    copyStatus.classList.add('copied');
                }

                if (resetTimer) clearTimeout(resetTimer);
                resetTimer = setTimeout(() => {
                    if (copyBtn) {
                        copyBtn.classList.remove('copied');
                        const copyIcon = copyBtn.querySelector('.copy-icon-svg');
                        const checkIcon = copyBtn.querySelector('.check-icon-svg');
                        if (copyIcon) copyIcon.style.display = 'block';
                        if (checkIcon) checkIcon.style.display = 'none';
                    }
                    if (copyStatus) {
                        copyStatus.textContent = 'Click to copy email';
                        copyStatus.classList.remove('copied');
                    }
                }, 2400);
            };

            const fallbackCopy = (text) => {
                const ta = document.createElement('textarea');
                ta.value = text;
                ta.style.position = 'fixed';
                ta.style.opacity = '0';
                document.body.appendChild(ta);
                ta.focus();
                ta.select();
                try {
                    document.execCommand('copy');
                    triggerSuccessState();
                } catch (err) {
                    console.warn('Could not copy email:', err);
                }
                document.body.removeChild(ta);
            };

            const copyEmail = () => {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(emailAddress)
                        .then(() => triggerSuccessState())
                        .catch(() => fallbackCopy(emailAddress));
                } else {
                    fallbackCopy(emailAddress);
                }
            };

            emailBox.addEventListener('click', copyEmail);
            emailBox.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    copyEmail();
                }
            });
        }
    };

    setupSiteFooter();

    // Lazy-load Cloudflare Turnstile when #contact approaches viewport or receives interaction
    (function lazyLoadTurnstile() {
        const contactSection = document.getElementById('contact');
        const contactFormEl = document.getElementById('contact-form');
        if (!contactSection || !contactFormEl) return;
        let loaded = false;

        function loadScript() {
            if (loaded || document.querySelector('script[src*="turnstile/v0/api.js"]')) return;
            loaded = true;
            const s = document.createElement('script');
            s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
            s.async = true;
            s.defer = true;
            s.crossOrigin = 'anonymous';
            s.onerror = function() {
                window.turnstileLoadFailed = true;
                console.warn('Turnstile failed to load — spam check skipped.');
            };
            document.head.appendChild(s);
        }

        contactFormEl.addEventListener('focusin', loadScript, { once: true });
        contactFormEl.addEventListener('pointerdown', loadScript, { once: true, passive: true });

        if ('IntersectionObserver' in window) {
            const obs = new IntersectionObserver((entries) => {
                if (entries.some(e => e.isIntersecting)) {
                    loadScript();
                    obs.disconnect();
                }
            }, { rootMargin: '500px 0px' });
            obs.observe(contactSection);
        } else {
            window.addEventListener('load', loadScript, { once: true });
        }
    })();
});

// Cloudflare Turnstile global callbacks.
// Declared as window properties so Turnstile can call them synchronously via
// data-callback / data-error-callback the moment the widget initialises,
// matching the browser's preload intent and silencing the preload-not-used warning.
window.onTurnstileSuccess = function(token) {
    // Token is automatically injected into the form field by Turnstile.
    // Nothing extra needed here — the token will be present in FormData on submit.
    console.debug('[Turnstile] Widget verified successfully.');
};

window.onTurnstileError = function() {
    // If the widget itself errors (bad network, sitekey mismatch, etc.),
    // mark the load as failed so the submit handler sends the fallback sentinel.
    window.turnstileLoadFailed = true;
    console.warn('[Turnstile] Widget encountered an error — spam checks will run without token verification.');
};
