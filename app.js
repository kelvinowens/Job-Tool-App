/* ===========================================
   NAVIGATION (Redirects for multi-page setup)
=========================================== */
function showPdfViewer() { window.location.href = "index.html"; }
function showUppercaseTool() { window.location.href = "uppercase.html"; }
function showProjectCreator() { window.location.href = "project-creator.html"; }

/* ===========================================
   PDF VIEWER
=========================================== */
let currentPdfFiles = [];
let currentIndex = 0;

function handleFolderSelect(event) {
    currentPdfFiles = Array.from(event.target.files).filter(file => file.name.toLowerCase().endsWith(".pdf"));
    document.getElementById("fileCount").textContent = currentPdfFiles.length + " Files";
    renderFileList();
    if (currentPdfFiles.length > 0) { selectFile(0); }
}

function renderFileList() {
    const fileList = document.getElementById("fileList");
    fileList.innerHTML = "";
    currentPdfFiles.forEach((file, index) => {
        const div = document.createElement("div");
        div.className = "p-3 border rounded mb-2 cursor-pointer hover:bg-blue-50";
        div.textContent = file.name;
        div.onclick = () => selectFile(index);
        fileList.appendChild(div);
    });
}

function selectFile(index) {
    currentIndex = index;
    const file = currentPdfFiles[index];
    const url = URL.createObjectURL(file);
    document.getElementById("previewContainer").innerHTML = `<iframe src="${url}" class="w-full h-full border-0"></iframe>`;
}

const sidebarEl = document.getElementById("sidebar");
if (sidebarEl) {
    sidebarEl.addEventListener("keydown", function(e){
        if(currentPdfFiles.length===0) return;
        if(e.key==="ArrowDown"){
            e.preventDefault();
            if(currentIndex < currentPdfFiles.length-1){ selectFile(currentIndex+1); }
        }
        if(e.key==="ArrowUp"){
            e.preventDefault();
            if(currentIndex>0){ selectFile(currentIndex-1); }
        }
    });

    sidebarEl.addEventListener("wheel", function(e){
        if(currentPdfFiles.length===0) return;
        e.preventDefault();
        if(e.deltaY>0){
            if(currentIndex < currentPdfFiles.length-1){ selectFile(currentIndex+1); }
        } else {
            if(currentIndex>0){ selectFile(currentIndex-1); }
        }
    },{passive:false});
}

/* ===========================================
   UPPERCASE TOOL
=========================================== */
const upperInputEl = document.getElementById("upperInput");
if (upperInputEl) {
    upperInputEl.addEventListener("input", convertUpper);
}

function convertUpper() {
    let text = document.getElementById("upperInput").value;
    const div = document.createElement("div");
    div.innerHTML = text;
    text = div.textContent || div.innerText || "";
    document.getElementById("upperOutput").value = text.toUpperCase();
}

function copyUppercase() {
    navigator.clipboard.writeText(document.getElementById("upperOutput").value);
}

function clearUppercase() {
    document.getElementById("upperInput").value = "";
    document.getElementById("upperOutput").value = "";
}

async function pasteClipboard() {
    try {
        const text = await navigator.clipboard.readText();
        document.getElementById("upperInput").value = text;
        convertUpper();
    } catch {
        alert("Clipboard access denied.");
    }
}

/* ===========================================
   PROJECT CREATOR
=========================================== */
const projectNumberEl = document.getElementById("projectNumber");
if (projectNumberEl) {
    projectNumberEl.addEventListener("input", previewFolderName);
}

function previewFolderName() {
    const value = document.getElementById("projectNumber").value.trim();
    if(!value){
        document.getElementById("folderPreview").value = "";
        return;
    }
    const type = document.querySelector('input[name="projectType"]:checked').value;
    let folderName="";
    if(type==="QP"){
        folderName = value;
    } else {
        const number = value.substring(2,9);
        const suffix = value.substring(11);
        folderName = "D" + number + suffix;
    }
    document.getElementById("folderPreview").value = folderName;
}

async function createProjectFolder() {
    previewFolderName();
    const folderName = document.getElementById("folderPreview").value;
    if (!folderName) {
        alert("Enter a project number.");
        return;
    }
    try {
        const root = await window.showDirectoryPicker();
        const projectFolder = await root.getDirectoryHandle(folderName, { create: true });
        await projectFolder.getDirectoryHandle("Computair DWG", { create: true });
        await projectFolder.getDirectoryHandle("References", { create: true });
        document.getElementById("projectStatus").innerHTML = `<pre>${folderName}\n└── Computair DWG\n└── References\n</pre>`;
    } catch {
        document.getElementById("projectStatus").innerHTML = '<span class="text-red-600">Operation Cancelled</span>';
    }
}

/* ===========================================
   QUICK NOTES & REFERENCES
=========================================== */
const defaultNotes = [
    { title: "Standard Door Header Note", content: "PROVIDE SOLID BLOCKING AT DOOR JAMBS AND HEADER AS SPECIFIED ON STRUCTURAL DRAWINGS." },
    { title: "General Metal Building Tolerance", content: "Erection tolerances shall conform to MBMA Common Industry Practices, Section 6." },
    { title: "Deflection Limits", content: "Roof Purlin live load deflection: L/240. Wall Girt wind load deflection: L/180." }
];

function getSavedNotes() {
    const saved = localStorage.getItem('design_hub_notes');
    return saved ? JSON.parse(saved) : defaultNotes;
}

function renderNotes() {
    const grid = document.getElementById('notesGrid');
    if (!grid) return;

    const notes = getSavedNotes();
    grid.innerHTML = '';

    notes.forEach((note, index) => {
        const card = document.createElement('div');
        card.className = 'bg-white p-4 rounded-xl shadow flex flex-col justify-between border border-gray-100';
        card.innerHTML = `
            <div>
                <h3 class="font-bold text-gray-800 mb-2">${note.title}</h3>
                <textarea id="noteText_${index}" class="w-full border rounded p-2 text-sm text-gray-700 h-24 bg-gray-50 mb-3">${note.content}</textarea>
            </div>
            <div class="flex justify-between items-center pt-2 border-t">
                <button onclick="copyNoteText(${index})" class="bg-blue-600 hover:bg-blue-700 text-white text-xs px-3 py-1.5 rounded">
                    📋 Copy Text
                </button>
                <button onclick="deleteNote(${index})" class="text-red-500 hover:text-red-700 text-xs font-semibold">
                    Delete
                </button>
            </div>
        `;
        grid.appendChild(card);
    });
}

function copyNoteText(index) {
    const el = document.getElementById(`noteText_${index}`);
    if (el) {
        navigator.clipboard.writeText(el.value);
        alert("Copied to clipboard!");
    }
}

function addNewNote() {
    const notes = getSavedNotes();
    notes.unshift({ title: "New Reference Note", content: "Enter note details here..." });
    localStorage.setItem('design_hub_notes', JSON.stringify(notes));
    renderNotes();
}

function deleteNote(index) {
    const notes = getSavedNotes();
    notes.splice(index, 1);
    localStorage.setItem('design_hub_notes', JSON.stringify(notes));
    renderNotes();
}

if (document.getElementById('notesGrid')) {
    renderNotes();
}

/* ===========================================
   FREEZER / COOLER DOOR & ACCESSORY CALCULATOR
   (Reading exclusively from physical doors.js)
=========================================== */

const fallbackDoorData = {
    "doors": [],
    "accessories": []
};

function getActiveDoorData() {
    return window.physicalDoorData || fallbackDoorData;
}

function populateCalculatorUI() {
    const select = document.getElementById('doorSelect');
    const data = getActiveDoorData();

    if (select) {
        select.innerHTML = '<option value="">-- Choose a Door --</option>';

        if (data.doors && data.doors.length > 0) {
            const groups = {};
            data.doors.forEach((door, idx) => {
                const type = door.tempType || 'Freezer';
                if (!groups[type]) {
                    groups[type] = [];
                }
                groups[type].push({ door: door, originalIndex: idx });
            });

            Object.keys(groups).forEach(type => {
                groups[type].sort((a, b) => (a.door.model || "").localeCompare(b.door.model || ""));
            });

            const sortedTypes = Object.keys(groups).sort();

            sortedTypes.forEach(type => {
                const groupEl = document.createElement('optgroup');
                groupEl.label = type.toUpperCase();

                groups[type].forEach(item => {
                    const door = item.door;
                    const opt = document.createElement('option');
                    opt.value = item.originalIndex;
                    opt.textContent = `${door.model} (${door.baseAmps}A / ${door.tempType || 'Freezer'})`;
                    
                    const modelLower = (door.model || '').trim().toLowerCase();
                    const tempTypeLower = type.toLowerCase();
                    if (tempTypeLower.includes('freezer')) {
                        opt.style.backgroundColor = '#e0f2fe'; // Light blue
                    } else if (tempTypeLower.includes('cooler')) {
                        opt.style.backgroundColor = '#ffedd5'; // Light orange
                    }else if (tempTypeLower.includes('common')) {
                        opt.style.backgroundColor = '#ff0000'; // Red for Common
                    }

                    else if (modelLower.includes('EDP36X78C')) {
                        opt.style.backgroundColor = '#ff0000'; // Red for EDP36X78C
                    } else if (modelLower.includes('EDP36X78F')) {
                        opt.style.backgroundColor = '#ff0000'; // Red for EDP36X78F
                    }
                    groupEl.appendChild(opt);
                });

                select.appendChild(groupEl);
            });
        }
    }

    const container = document.getElementById('accessoriesContainer');
    if (container) {
        container.innerHTML = '';
        const accessories = data.accessories || [];
        
        if (accessories.length === 0) {
            container.innerHTML = '<p class="text-xs text-gray-400">No accessories loaded.</p>';
        }

        accessories.forEach((acc, index) => {
            const div = document.createElement('div');
            div.className = 'p-3 border rounded bg-gray-50 flex items-center justify-between';
            div.innerHTML = `
                <div>
                    <span class="font-medium text-gray-800">${acc.name}</span>
                    <p class="text-xs text-gray-500">+${acc.amps} Amps each</p>
                </div>
                <div class="flex items-center gap-2">
                    <label class="text-xs font-semibold text-gray-600">Qty:</label>
                    <input type="number" id="acc_qty_${index}" min="0" value="0" 
                           data-amps="${acc.amps}" data-index="${index}"
                           class="w-16 border rounded p-1 text-center text-sm bg-white font-medium shadow-sm" 
                           oninput="calculateDoorElectrical()">
                </div>
            `;
            container.appendChild(div);
        });
    }
}

function calculateDoorElectrical() {
    const select = document.getElementById('doorSelect');
    if (!select) return;

    const doorIdx = select.value;
    const detailsCard = document.getElementById('doorDetailsCard');
    const totalDisplay = document.getElementById('totalAmpsDisplay');
    const summaryContainer = document.getElementById('selectedAccessoriesSummary');

    if (doorIdx === "") {
        if (detailsCard) detailsCard.classList.add('hidden');
        if (totalDisplay) totalDisplay.textContent = "0.00";
        if (summaryContainer) summaryContainer.innerHTML = '<p class="text-xs text-gray-400 italic">No accessories selected</p>';
        return;
    }

    const data = getActiveDoorData();
    const door = data.doors[doorIdx];

    if (detailsCard) {
        detailsCard.classList.remove('hidden');
        document.getElementById('baseAmpsDisplay').textContent = `${door.baseAmps} A`;
        document.getElementById('tempTypeDisplay').textContent = door.tempType || "Freezer";
    }

    let totalAmps = parseFloat(door.baseAmps) || 0;
    let summaryHtml = '';

    const accessories = data.accessories || [];
    const quantityInputs = document.querySelectorAll('#accessoriesContainer input[type="number"]');
    
    quantityInputs.forEach(input => {
        const qty = parseFloat(input.value) || 0;
        const unitAmps = parseFloat(input.dataset.amps) || 0;
        const index = parseInt(input.dataset.index, 10);
        
        // Safely look up the name from the original data array using the index
        const acc = accessories[index];
        const name = acc ? acc.name : '';

        if (qty > 0) {
            const subtotal = qty * unitAmps;
            totalAmps += subtotal;
            summaryHtml += `
                <div class="flex justify-between items-center text-xs py-1 border-b border-gray-100">
                    <span class="text-gray-700">${name} (x${qty})</span>
                    <span class="font-semibold text-blue-600">+${subtotal.toFixed(2)} A</span>
                </div>
            `;
        }
    });

    if (summaryContainer) {
        summaryContainer.innerHTML = summaryHtml ? summaryHtml : '<p class="text-xs text-gray-400 italic">No accessories selected</p>';
    }

    if (totalDisplay) {
        totalDisplay.textContent = totalAmps.toFixed(2);
    }
}

if (document.getElementById('doorSelect')) {
    populateCalculatorUI();
}