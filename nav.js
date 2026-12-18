(() => {
    const NAV_CONFIGS = {
        // Standard navigation shown to everyone by default
        default: [
            { label: 'Uppercase Tool', href: 'uppercase.html' },
            { label: 'Door Calculator', href: 'door-calc.html' }
        ],
        // Expanded navigation for visitors using ?access=full
        full: [
            { label: 'Uppercase Tool', href: 'uppercase.html' },
            { label: 'PDF Viewer', href: 'pdfviewer.html' },
            { label: 'Project Creator', href: 'project-creator.html' },
            { label: 'Quick Notes', href: 'notes.html' },
            { label: 'Door Calculator', href: 'door-calc.html' }
        ]
    };

    const STORAGE_KEY = 'design_hub_nav_mode';
    const QUERY_PARAM = 'access'; // e.g. ?access=full or ?access=reset

    function resolveNavMode() {
        const url = new URL(window.location.href);
        const paramValue = url.searchParams.get(QUERY_PARAM);

        if (paramValue) {
            const normalized = paramValue.toLowerCase();

            if (normalized === 'reset' || normalized === 'default') {
                localStorage.removeItem(STORAGE_KEY);
            } else if (NAV_CONFIGS[normalized]) {
                localStorage.setItem(STORAGE_KEY, normalized);
            }

            // Strip the query param so the address bar stays clean
            url.searchParams.delete(QUERY_PARAM);
            window.history.replaceState({}, '', url.toString());
        }

        const savedMode = localStorage.getItem(STORAGE_KEY);
        return NAV_CONFIGS[savedMode] ? savedMode : 'default';
    }

    function detectCurrentPage() {
        const fileName = window.location.pathname.split('/').pop();
        return fileName || 'uppercase.html';
    }

    function setActiveNav(pageName) {
        const container = document.getElementById('nav-container');
        if (!container) return;

        const activePage = pageName || detectCurrentPage();
        const activeMode = resolveNavMode();
        const links = NAV_CONFIGS[activeMode];
        const isPdfViewer = activePage === 'pdfviewer.html';

        const linksHTML = links.map(({ label, href }) => {
            const isActive = href === activePage;
            const classes = isActive
                ? 'bg-blue-800 font-semibold'
                : 'bg-blue-600 hover:bg-blue-700';

            return `
                <a href="${href}" class="px-3 py-2 rounded text-white ${classes}"${isActive ? ' aria-current="page"' : ''}>
                    ${label}
                </a>
            `;
        }).join('');

        const folderControlsHTML = isPdfViewer ? `
            <button id="folderButton" onclick="document.getElementById('folderInput').click()" class="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded ml-2">
                📁 Load PDF Folder
            </button>
            <input type="file" id="folderInput" webkitdirectory directory multiple class="hidden" onchange="handleFolderSelect(event)">
        ` : '';

        container.innerHTML = `
            <header class="bg-white shadow p-4 flex items-center justify-between" data-nav-mode="${activeMode}">
                <h1 class="text-xl font-bold text-gray-800">
                    Design Utility Hub
                </h1>
                <div class="flex gap-2 items-center flex-wrap">
                    ${linksHTML}
                    ${folderControlsHTML}
                </div>
            </header>
        `;
    }

    window.setActiveNav = setActiveNav;
})();
