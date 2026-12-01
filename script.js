(function () {
    'use strict';

    const GITHUB_USER = 'MarcosAndradeV';
    const REPOS_ENDPOINT = `https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=updated`;
    const CACHE_KEY = 'mvaa_github_repos_v1';
    const CACHE_TTL_MS = 10 * 60 * 1000;
    const MAX_PROJECTS = 6;
    const IGNORED_REPOS = new Set([
        'marcosandradev',
        'marcosandradev.github.io',
        'mvaa.github.io'
    ]);

    const GREETINGS = {
        'pt-BR': 'Oi! Meu nome é <strong>Marcos Vinicius Andrade Almeida</strong>.',
        'pt': 'Oi! Meu nome é <strong>Marcos Vinicius Andrade Almeida</strong>.',
        'en': 'Hi! My name is <strong>Marcos Vinicius Andrade Almeida</strong>.',
        'en-US': 'Hi! My name is <strong>Marcos Vinicius Andrade Almeida</strong>.',
        'en-GB': 'Hi! My name is <strong>Marcos Vinicius Andrade Almeida</strong>.',
        'es': '¡Hola! Mi nombre es <strong>Marcos Vinicius Andrade Almeida</strong>.',
        'es-ES': '¡Hola! Mi nombre es <strong>Marcos Vinicius Andrade Almeida</strong>.',
        'fr': 'Salut ! Mon nom est <strong>Marcos Vinicius Andrade Almeida</strong>.',
        'fr-FR': 'Salut ! Mon nom est <strong>Marcos Vinicius Andrade Almeida</strong>.',
        'de': 'Hallo! Mein Name ist <strong>Marcos Vinicius Andrade Almeida</strong>.',
        'de-DE': 'Hallo! Mein Name ist <strong>Marcos Vinicius Andrade Almeida</strong>.',
        'ja': 'こんにちは！私の名前は<strong>マルコス・ビニシウス・アンドラーデ・アルメイダ</strong>です。',
        'zh': '你好！我的名字是<strong>Marcos Vinicius Andrade Almeida</strong>。',
        'zh-CN': '你好！我的名字是<strong>Marcos Vinicius Andrade Almeida</strong>。',
        'it': 'Ciao! Il mio nome è <strong>Marcos Vinicius Andrade Almeida</strong>.',
        'it-IT': 'Ciao! Il mio nome è <strong>Marcos Vinicius Andrade Almeida</strong>.',
        'ko': '안녕하세요! 제 이름은 <strong>Marcos Vinicius Andrade Almeida</strong>입니다.',
        'ru': 'Привет! Меня зовут <strong>Маркос Винисиус Андраде Алмейда</strong>.'
    };

    const UI_COPY = {
        en: {
            htmlLang: 'en',
            role: 'Systems & Low-Level Software Developer · CS Student — Brazil',
            bio: 'Focused on building compilers, virtual machines, assemblers, and low-level systems software.',
            projectsLabel: '01 / PROJECTS',
            sortFeatured: 'Featured',
            sortRecent: 'Recent',
            viewAll: 'View all repositories on GitHub →',
            stackLabel: '02 / TECH STACK',
            stackLanguages: 'Languages & Systems',
            stackTooling: 'Data, Tooling & Platforms',
            cachedSnapshot: 'Showing curated snapshot'
        },
        pt: {
            htmlLang: 'pt-BR',
            role: 'Desenvolvedor de Sistemas & Baixo Nível · Ciência da Computação — Brasil',
            bio: 'Focado em compiladores, máquinas virtuais, assemblers e desenvolvimento de sistemas de baixo nível.',
            projectsLabel: '01 / PROJETOS',
            sortFeatured: 'Destaques',
            sortRecent: 'Recentes',
            viewAll: 'Ver todos os repositórios no GitHub →',
            stackLabel: '02 / TECNOLOGIAS',
            stackLanguages: 'Linguagens & Sistemas',
            stackTooling: 'Dados, Ferramentas & Plataformas',
            cachedSnapshot: 'Exibindo seleção curada'
        }
    };

    const CUSTOM_DESCRIPTIONS = {
        'minimal-async-rs': {
            en: 'Minimal single-threaded async executor and futures runtime built from scratch in Rust.',
            pt: 'Executor assíncrono minimalista e runtime de futures construído do zero em Rust.'
        },
        'ecs-c': {
            en: 'Lightweight Entity Component System (ECS) architecture implemented in pure C.',
            pt: 'Arquitetura Entity Component System (ECS) leve implementada em C puro.'
        },
        'seam-carving': {
            en: 'Content-aware image resizing algorithm using dynamic programming in Rust.',
            pt: 'Algoritmo de redimensionamento de imagem sensível ao conteúdo usando programação dinâmica em Rust.'
        },
        'mux': {
            en: 'Terminal multiplexer experiments and systems tooling in Rust.',
            pt: 'Experimentos de multiplexador de terminal e ferramentas de sistema em Rust.'
        },
        'muxui': {
            en: 'Terminal user interface layer built in Rust for mux.',
            pt: 'Camada de interface de terminal construída em Rust para o mux.'
        },
        'visualizer': {
            en: 'Real-time data and algorithm visualization experiments written in Rust.',
            pt: 'Experimentos de visualização de algoritmos e dados em tempo real em Rust.'
        },
        'computacao-grafica': {
            en: 'Computer graphics fundamentals, rendering pipelines, and math implementations in C++.',
            pt: 'Fundamentos de computação gráfica, pipelines de renderização e implementações matemáticas em C++.'
        },
        'algoritmo-de-huffman': {
            en: 'Lossless data compression tool implementing Huffman coding in Go.',
            pt: 'Ferramenta de compressão de dados sem perdas implementando codificação de Huffman em Go.'
        },
        'a-simple-game-of-life': {
            en: 'Conway\'s Game of Life cellular automaton simulation implemented in C.',
            pt: 'Simulação do autômato celular Jogo da Vida de Conway implementada em C.'
        }
    };

    const LANGUAGE_COLORS = {
        'Rust': '#dea584',
        'C': '#555555',
        'C++': '#f34b7d',
        'Go': '#00add8',
        'Python': '#3572a5',
        'TypeScript': '#3178c6',
        'JavaScript': '#f1e05a',
        'Odin': '#60affe',
        'Java': '#b07219',
        'C#': '#178600',
        'Assembly': '#6e4c13',
        'OCaml': '#3be133'
    };

    const FALLBACK_REPOS = [
        {
            name: 'castle',
            description: 'A custom programming language (prototype) compiling to WebAssembly (WASM).',
            language: 'Rust',
            stargazers_count: 0,
            pushed_at: '2026-08-01T00:00:00Z',
            html_url: 'https://github.com/MarcosAndradeV/castle'
        },
        {
            name: 'nes-emulator',
            description: 'A simple NES emulator.',
            language: 'Go',
            stargazers_count: 3,
            pushed_at: '2025-11-01T00:00:00Z',
            html_url: 'https://github.com/MarcosAndradeV/nes-emulator'
        },
        {
            name: 'raylib-rs',
            description: 'Simple Raylib bindings for Rust',
            language: 'C',
            stargazers_count: 2,
            pushed_at: '2026-06-01T00:00:00Z',
            html_url: 'https://github.com/MarcosAndradeV/raylib-rs'
        },
        {
            name: 'minimal-async-rs',
            description: null,
            language: 'Rust',
            stargazers_count: 1,
            pushed_at: '2026-05-01T00:00:00Z',
            html_url: 'https://github.com/MarcosAndradeV/minimal-async-rs'
        },
        {
            name: 'ecs-c',
            description: 'ECS in c',
            language: 'C',
            stargazers_count: 0,
            pushed_at: '2025-09-01T00:00:00Z',
            html_url: 'https://github.com/MarcosAndradeV/ecs-c'
        },
        {
            name: 'lex-just-parse',
            description: 'let  just parse!',
            language: 'Rust',
            stargazers_count: 1,
            pushed_at: '2026-04-01T00:00:00Z',
            html_url: 'https://github.com/MarcosAndradeV/lex-just-parse'
        }
    ];

    let savedLang = null;
    try {
        savedLang = localStorage.getItem('lang');
    } catch (e) {}

    const browserLang = navigator.language || navigator.userLanguage || 'en';
    let currentLang = savedLang === 'pt' || savedLang === 'en'
        ? savedLang
        : (browserLang.toLowerCase().startsWith('pt') ? 'pt' : 'en');
    let useBrowserGreeting = !(savedLang === 'pt' || savedLang === 'en');

    let currentSort = 'featured';
    let loadedRepos = [];
    let isFallbackMode = false;

    const greetingEl = document.getElementById('greeting');
    const langToggleBtn = document.getElementById('lang-toggle');
    const darkModeToggleBtn = document.getElementById('dark-mode-toggle');
    const projectsGridEl = document.getElementById('projects-grid');
    const projectsStatusEl = document.getElementById('projects-status');
    const sortButtons = document.querySelectorAll('.sort-btn');

    function resolveGreeting(langOverride) {
        if (langOverride) {
            return langOverride === 'pt' ? GREETINGS['pt-BR'] : GREETINGS['en'];
        }
        const base = browserLang.split('-')[0];
        return GREETINGS[browserLang] || GREETINGS[base] || GREETINGS['en'];
    }

    function applyLanguage() {
        const copy = UI_COPY[currentLang] || UI_COPY.en;
        document.documentElement.lang = copy.htmlLang;

        document.querySelectorAll('[data-i18n]').forEach((el) => {
            const key = el.getAttribute('data-i18n');
            if (copy[key]) {
                el.textContent = copy[key];
            }
        });

        if (greetingEl) {
            greetingEl.innerHTML = useBrowserGreeting
                ? resolveGreeting(null)
                : resolveGreeting(currentLang);
        }

        if (langToggleBtn) {
            langToggleBtn.querySelectorAll('[data-lang-option]').forEach((opt) => {
                const isActive = opt.getAttribute('data-lang-option') === currentLang;
                opt.classList.toggle('is-active', isActive);
            });
        }

        if (projectsStatusEl) {
            projectsStatusEl.textContent = isFallbackMode ? copy.cachedSnapshot : '';
        }

        if (loadedRepos.length > 0) {
            renderProjects();
        }
    }

    function syncThemeButton() {
        if (!darkModeToggleBtn) return;
        const isDark = document.documentElement.classList.contains('dark-mode');
        darkModeToggleBtn.setAttribute('aria-pressed', String(isDark));
    }

    function getRepoDescription(repo) {
        if (repo.description && repo.description.trim()) {
            return repo.description.trim();
        }
        const custom = CUSTOM_DESCRIPTIONS[repo.name.toLowerCase()];
        if (custom && custom[currentLang]) {
            return custom[currentLang];
        }
        const langName = repo.language || 'systems code';
        return currentLang === 'pt'
            ? `Projeto open-source desenvolvido em ${langName}.`
            : `Open-source project built with ${langName}.`;
    }

    function sortRepos(repos, mode) {
        const copy = repos.slice();
        if (mode === 'recent') {
            return copy.sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at));
        }

        const now = Date.now();
        const score = (repo) => {
            const stars = (repo.stargazers_count || 0) * 10;
            const hasDesc = repo.description && repo.description.trim() ? 4 : 0;
            const hasCustom = CUSTOM_DESCRIPTIONS[repo.name.toLowerCase()] ? 3 : 0;
            const ageDays = Math.max(0, (now - new Date(repo.pushed_at).getTime()) / (1000 * 60 * 60 * 24));
            const recency = Math.max(0, 12 - ageDays / 30);
            return stars + hasDesc + hasCustom + recency;
        };

        return copy.sort((a, b) => score(b) - score(a));
    }

    function buildProjectCard(repo) {
        const card = document.createElement('a');
        card.className = 'project-card';
        card.href = repo.html_url;
        card.target = '_blank';
        card.rel = 'noopener noreferrer';

        const top = document.createElement('div');
        top.className = 'project-top';

        const name = document.createElement('span');
        name.className = 'project-name';
        name.textContent = repo.name;

        const arrow = document.createElement('span');
        arrow.className = 'project-arrow';
        arrow.setAttribute('aria-hidden', 'true');
        arrow.textContent = '↗';

        top.appendChild(name);
        top.appendChild(arrow);

        const desc = document.createElement('p');
        desc.className = 'project-desc';
        desc.textContent = getRepoDescription(repo);

        const meta = document.createElement('div');
        meta.className = 'project-meta';

        if (repo.language) {
            const langSpan = document.createElement('span');
            langSpan.className = 'project-lang';

            const dot = document.createElement('span');
            dot.className = 'lang-dot';
            dot.style.backgroundColor = LANGUAGE_COLORS[repo.language] || 'var(--accent)';

            const langText = document.createElement('span');
            langText.textContent = repo.language;

            langSpan.appendChild(dot);
            langSpan.appendChild(langText);
            meta.appendChild(langSpan);
        }

        if (repo.stargazers_count > 0) {
            const starsSpan = document.createElement('span');
            starsSpan.className = 'project-stars';
            starsSpan.textContent = `★ ${repo.stargazers_count}`;
            meta.appendChild(starsSpan);
        }

        const bodyWrap = document.createElement('div');
        bodyWrap.appendChild(top);
        bodyWrap.appendChild(desc);

        card.appendChild(bodyWrap);
        card.appendChild(meta);
        return card;
    }

    function renderProjects() {
        if (!projectsGridEl) return;
        const selected = sortRepos(loadedRepos, currentSort).slice(0, MAX_PROJECTS);
        const fragment = document.createDocumentFragment();
        selected.forEach((repo) => {
            fragment.appendChild(buildProjectCard(repo));
        });
        projectsGridEl.replaceChildren(fragment);
    }

    function filterApiRepos(rawRepos) {
        return rawRepos.filter((repo) => {
            if (!repo || repo.fork || repo.archived) return false;
            return !IGNORED_REPOS.has((repo.name || '').toLowerCase());
        });
    }

    function readCachedRepos() {
        try {
            const raw = sessionStorage.getItem(CACHE_KEY);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (!parsed || !Array.isArray(parsed.repos)) return null;
            if (Date.now() - parsed.timestamp > CACHE_TTL_MS) return null;
            return parsed.repos;
        } catch (e) {
            return null;
        }
    }

    function writeCachedRepos(repos) {
        try {
            sessionStorage.setItem(CACHE_KEY, JSON.stringify({
                timestamp: Date.now(),
                repos: repos
            }));
        } catch (e) {}
    }

    async function loadProjects() {
        const cached = readCachedRepos();
        if (cached && cached.length > 0) {
            loadedRepos = cached;
            isFallbackMode = false;
            renderProjects();
            return;
        }

        try {
            const response = await fetch(REPOS_ENDPOINT, {
                headers: { 'Accept': 'application/vnd.github+json' }
            });
            if (!response.ok) {
                throw new Error(`GitHub API HTTP ${response.status}`);
            }
            const data = await response.json();
            if (!Array.isArray(data)) {
                throw new Error('Unexpected GitHub API payload');
            }
            const filtered = filterApiRepos(data);
            if (filtered.length === 0) {
                throw new Error('No public non-fork repositories returned');
            }
            loadedRepos = filtered;
            isFallbackMode = false;
            writeCachedRepos(filtered);
        } catch (err) {
            loadedRepos = FALLBACK_REPOS;
            isFallbackMode = true;
        }

        if (projectsStatusEl) {
            const copy = UI_COPY[currentLang] || UI_COPY.en;
            projectsStatusEl.textContent = isFallbackMode ? copy.cachedSnapshot : '';
        }
        renderProjects();
    }

    if (langToggleBtn) {
        langToggleBtn.addEventListener('click', function () {
            currentLang = currentLang === 'en' ? 'pt' : 'en';
            useBrowserGreeting = false;
            try {
                localStorage.setItem('lang', currentLang);
            } catch (e) {}
            applyLanguage();
        });
    }

    if (darkModeToggleBtn) {
        darkModeToggleBtn.addEventListener('click', function () {
            document.documentElement.classList.toggle('dark-mode');
            const isDark = document.documentElement.classList.contains('dark-mode');
            try {
                localStorage.setItem('dark-mode', String(isDark));
            } catch (e) {}
            syncThemeButton();
        });
    }

    sortButtons.forEach((btn) => {
        btn.addEventListener('click', function () {
            const nextSort = btn.getAttribute('data-sort');
            if (!nextSort || nextSort === currentSort) return;
            currentSort = nextSort;
            sortButtons.forEach((b) => {
                b.classList.toggle('is-active', b === btn);
            });
            if (loadedRepos.length > 0) {
                renderProjects();
            }
        });
    });

    syncThemeButton();
    applyLanguage();
    loadProjects();
})();
