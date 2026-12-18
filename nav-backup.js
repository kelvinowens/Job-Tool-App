function setActiveNav(pageName) {
    const isIndex = (pageName === 'index.html');

    const navHTML = `
    <header class="bg-white shadow p-4 flex items-center justify-between">
        <h1 class="text-xl font-bold text-gray-800">
            Design Utility Hub
        </h1>
        <div class="flex gap-2 items-center flex-wrap">
            <a href="index.html" class="px-3 py-2 rounded text-white ${pageName === 'index.html' ? 'bg-blue-800 font-semibold' : 'bg-blue-600 hover:bg-blue-700'}">
                PDF Viewer
            </a>
            <a href="uppercase.html" class="px-3 py-2 rounded text-white ${pageName === 'uppercase.html' ? 'bg-blue-800 font-semibold' : 'bg-blue-600 hover:bg-blue-700'}">
                Uppercase Tool
            </a>
            <a href="project-creator.html" class="px-3 py-2 rounded text-white ${pageName === 'project-creator.html' ? 'bg-blue-800 font-semibold' : 'bg-blue-600 hover:bg-blue-700'}">
                Project Creator
            </a>
            <a href="notes.html" class="px-3 py-2 rounded text-white ${pageName === 'notes.html' ? 'bg-blue-800 font-semibold' : 'bg-blue-600 hover:bg-blue-700'}">
                Quick Notes
            </a>
            <a href="door-calc.html" class="px-3 py-2 rounded text-white ${pageName === 'door-calc.html' ? 'bg-blue-800 font-semibold' : 'bg-blue-600 hover:bg-blue-700'}">
                Door Calculator
            </a>
            ${isIndex ? `
                <button id="folderButton" onclick="document.getElementById('folderInput').click()" class="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded ml-2">
                    📁 Load PDF Folder
                </button>
                <input type="file" id="folderInput" webkitdirectory directory multiple class="hidden" onchange="handleFolderSelect(event)">
            ` : ''}
        </div>
    </header>
    `;

    document.getElementById('nav-container').innerHTML = navHTML;
}