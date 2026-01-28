console.log("JavaScript file loaded");

// Data storage
let roundData = {
    players: [
        { name: '', handicapIndex: 0, courseHandicap: 0 },
        { name: '', handicapIndex: 0, courseHandicap: 0 },
        { name: '', handicapIndex: 0, courseHandicap: 0 },
        { name: '', handicapIndex: 0, courseHandicap: 0 }
    ],
    course: {
        name: '',
        teeName: '',
        slopeRating: 0,
        courseRating: 0,
        par: 0,
        strokeIndexes: [] 
    },
    holes: [], 
    team1TotalScore: 0, 
    team2TotalScore: 0  
};

// Global state
let currentHole = 1; 
let isEditingMode = false;
let holeBeingEdited = -1; 
let isRoundSetupComplete = false;
let notificationTimeoutId = null; // For clearing notification timeouts

// --- Notification Display Function ---
function displayNotification(message, type = 'info', duration = 5000) {
    const messageArea = document.getElementById('dynamicMessageArea');
    if (!messageArea) {
        console.error("Dynamic message area not found!");
        alert(`${type.toUpperCase()}: ${message}`);
        return;
    }
    if (notificationTimeoutId) {
        clearTimeout(notificationTimeoutId);
        notificationTimeoutId = null;
    }
    messageArea.textContent = message;
    messageArea.className = 'dynamic-message'; 
    messageArea.classList.add(type); 
    messageArea.style.display = 'block';
    if (duration > 0 && (type === 'info' || type === 'success')) {
        notificationTimeoutId = setTimeout(() => {
            messageArea.style.display = 'none';
            notificationTimeoutId = null;
        }, duration);
    }
}

// --- LocalStorage Functions ---
function saveStateToLocalStorage() {
    const stateToSave = {
        roundData: roundData,
        currentHole: currentHole,
        isEditingMode: isEditingMode,
        holeBeingEdited: holeBeingEdited,
        isRoundSetupComplete: isRoundSetupComplete
    };
    try {
        localStorage.setItem('golfRoundState', JSON.stringify(stateToSave));
        console.log("Round state saved to localStorage.");
    } catch (e) {
        console.error("Error saving state to localStorage:", e);
        displayNotification("Failed to save progress to browser storage. Export data if needed.", "error", 0);
    }
}

function loadStateFromLocalStorage() {
    try {
        const savedStateJSON = localStorage.getItem('golfRoundState');
        if (savedStateJSON) {
            const savedState = JSON.parse(savedStateJSON);
            roundData = savedState.roundData;
            currentHole = savedState.currentHole;
            isEditingMode = savedState.isEditingMode || false;
            holeBeingEdited = savedState.holeBeingEdited || -1;
            isRoundSetupComplete = savedState.isRoundSetupComplete;
            console.log("Round state loaded from localStorage.");
            return true;
        }
        return false;
    } catch (e) {
        console.error("Error loading state from localStorage:", e);
        displayNotification("Could not load saved progress. Starting fresh.", "error");
        return false;
    }
}

// --- Initialization and Core Logic ---
function initializeHoleData(forceReset = false) {
    if (forceReset || !roundData.holes || roundData.holes.length !== 18 || !roundData.holes[0] || !roundData.holes[0].hasOwnProperty('strokesReceived')) {
        roundData.holes = Array(18).fill(null).map(() => ({
            scores: [null, null, null, null], strokesReceived: [null, null, null, null], 
            netScores: [null, null, null, null], points: { individual: [0,0,0,0], team: 0 }
        }));
    }
    if (forceReset) {
        roundData.team1TotalScore = 0; roundData.team2TotalScore = 0;
    }
}
initializeHoleData();

// --- UI Update Functions (condensed for brevity, no change in logic) ---
function showSection(id) { const el = document.getElementById(id); if (el) el.classList.remove('hidden'); }
function hideSection(id) { const el = document.getElementById(id); if (el) el.classList.add('hidden'); }
function calculateCourseHandicaps() { roundData.players.forEach(p => { const { slopeRating:s, courseRating:cr, par } = roundData.course; if(typeof p.handicapIndex!=='number'||typeof s!=='number'||typeof cr!=='number'||typeof par!=='number'){p.courseHandicap=0;return;} const effS=s===0?113:s; const raw=(p.handicapIndex*(effS/113))+(cr-par);p.courseHandicap=Math.max(0,Math.round(raw));}); }
function getStrokesReceived(ch, si) { if(typeof ch!=='number'||typeof si!=='number'||isNaN(ch)||isNaN(si)||si<1||si>18)return 0;let str=0;let hr=ch;while(hr>=18){str++;hr-=18;}if(si<=hr)str++;return str;}
function updateCurrentHoleDisplay() { const el=document.getElementById('currentHoleDisplay'); if(el)el.textContent=isEditingMode?`Editing Hole ${holeBeingEdited+1}`:(currentHole>18?"Round Finished":`Hole ${currentHole} Scoring`);}
function displayScoresForHole(holeNum) { const [pas,pbs,pcs,pds]=[document.getElementById('playerAScore'),document.getElementById('playerBScore'),document.getElementById('playerCScore'),document.getElementById('playerDScore')]; if(!pas||!pbs||!pcs||!pds)return;const hIdx=holeNum-1;if(hIdx>=0&&hIdx<18&&roundData.holes[hIdx]&&roundData.holes[hIdx].scores.some(s=>s!==null)){const sc=roundData.holes[hIdx].scores;pas.value=sc[0]!==null?sc[0]:'';pbs.value=sc[1]!==null?sc[1]:'';pcs.value=sc[2]!==null?sc[2]:'';pds.value=sc[3]!==null?sc[3]:'';}else{pas.value='';pbs.value='';pcs.value='';pds.value='';}}
function describeMatchResult(pv,p1,p2){if(pv>0)return`${p1||'P1'} wins (1pt)`;if(pv<0)return`${p2||'P2'} wins (1pt)`;return"Tie (0pt)";}
function describeTeamResult(pv,t1="Team 1",t2="Team 2"){if(pv>0)return`${t1} wins (1pt)`;if(pv<0)return`${t2} wins (1pt)`;return"Tie (0pt)";}
function calculatePointsForHole(hIdx){if(!roundData.holes[hIdx]||!roundData.holes[hIdx].netScores.every(s=>typeof s==='number'))return;const[nA,nB,nC,nD]=roundData.holes[hIdx].netScores;const pts={individual:[0,0,0,0],team:0};if(nA<nC)pts.individual[0]=1;else if(nC<nA)pts.individual[0]=-1;if(nA<nD)pts.individual[1]=1;else if(nD<nA)pts.individual[1]=-1;if(nB<nC)pts.individual[2]=1;else if(nC<nB)pts.individual[2]=-1;if(nB<nD)pts.individual[3]=1;else if(nD<nB)pts.individual[3]=-1;const bT1=Math.min(nA,nB),bT2=Math.min(nC,nD);if(bT1<bT2)pts.team=1;else if(bT2<bT1)pts.team=-1;roundData.holes[hIdx].points=pts;}
function updateCumulativeScores(){roundData.team1TotalScore=0;roundData.team2TotalScore=0;for(const h of roundData.holes){if(h&&h.scores.some(s=>s!==null)){const p=h.points;if(p.individual[0]>0)roundData.team1TotalScore++;if(p.individual[1]>0)roundData.team1TotalScore++;if(p.individual[2]>0)roundData.team1TotalScore++;if(p.individual[3]>0)roundData.team1TotalScore++;if(p.individual[0]<0)roundData.team2TotalScore++;if(p.individual[1]<0)roundData.team2TotalScore++;if(p.individual[2]<0)roundData.team2TotalScore++;if(p.individual[3]<0)roundData.team2TotalScore++;if(p.team>0)roundData.team1TotalScore++;else if(p.team<0)roundData.team2TotalScore++;}}updateLeaderboardDisplay();}
function updateLeaderboardDisplay(){const t1e=document.getElementById('team1Score'),t2e=document.getElementById('team2Score');if(t1e&&t2e){t1e.textContent=roundData.team1TotalScore;t2e.textContent=roundData.team2TotalScore;}}

function createHoleResultElement(holeIndex) {
    const holeData = roundData.holes[holeIndex];
    if (!holeData || !holeData.scores.some(s => s !== null)) return null;

    const div = document.createElement('div');
    div.id = `holeResultDisplay-${holeIndex + 1}`;
    div.classList.add('hole-result-item');

    const playerNames = roundData.players.map(p => p.name || `Player ${String.fromCharCode(65 + roundData.players.indexOf(p))}`);
    const grossScores = holeData.scores;
    const strokesReceived = holeData.strokesReceived;
    const netScores = holeData.netScores;

    let resultsHTML = `<h3>Hole ${holeIndex + 1}</h3><div class="player-hole-scores-container">`;
    for (let i = 0; i < 4; i++) {
        resultsHTML += `<div class="player-score-details"><span class="player-name">${playerNames[i]}:</span><span class="score-item">Gross: ${grossScores[i]}</span><span class="score-item">Strokes: ${strokesReceived[i]}</span><span class="score-item">Net: ${netScores[i]}</span></div>`;
    }
    resultsHTML += `</div><p class="points-summary-title"><strong>Points Awarded:</strong></p><ul>`;
    resultsHTML += `<li>${describeMatchResult(holeData.points.individual[0], playerNames[0], playerNames[2])} (${playerNames[0]} vs ${playerNames[2]})</li>`;
    resultsHTML += `<li>${describeMatchResult(holeData.points.individual[1], playerNames[0], playerNames[3])} (${playerNames[0]} vs ${playerNames[3]})</li>`;
    resultsHTML += `<li>${describeMatchResult(holeData.points.individual[2], playerNames[1], playerNames[2])} (${playerNames[1]} vs ${playerNames[2]})</li>`;
    resultsHTML += `<li>${describeMatchResult(holeData.points.individual[3], playerNames[1], playerNames[3])} (${playerNames[1]} vs ${playerNames[3]})</li>`;
    resultsHTML += `<li>${describeTeamResult(holeData.points.team)} (Team Better Ball)</li></ul>`;
    div.innerHTML = resultsHTML;
    return div;
}

function renderAllHoleResults() {
    const container = document.getElementById('holeResultsContainer');
    if (!container) return;

    container.innerHTML = '';
    const fragment = document.createDocumentFragment();

    for(let i=0; i < 18; i++) {
        const div = createHoleResultElement(i);
        if (div) {
            fragment.appendChild(div);
        }
    }
    container.appendChild(fragment);
}

function updateHoleByHoleResultsDisplay(holeIndex) {
    const container = document.getElementById('holeResultsContainer'); if (!container) return;
    const newDiv = createHoleResultElement(holeIndex);
    if (!newDiv) return;

    let existingDiv = document.getElementById(`holeResultDisplay-${holeIndex + 1}`);
    if (existingDiv) {
        container.replaceChild(newDiv, existingDiv);
    } else {
        const existingHoles = Array.from(container.children).map(child => parseInt(child.id.split('-')[2]));
        let inserted = false;
        for(let i=0; i < existingHoles.length; i++){
            if((holeIndex + 1) < existingHoles[i]){ container.insertBefore(newDiv, container.children[i]); inserted = true; break; }
        }
        if(!inserted) container.appendChild(newDiv);
    }
}
function populateEditHoleSelector(){const sel=document.getElementById('editHoleSelector');if(!sel)return;sel.innerHTML='<option value="">Select Hole to Edit...</option>';const lim=(currentHole>18)?18:currentHole-1;for(let i=1;i<=lim;i++){if(roundData.holes[i-1]&&roundData.holes[i-1].scores.some(s=>s!==null)){const opt=document.createElement('option');opt.value=i;opt.textContent=`Hole ${i}`;sel.appendChild(opt);}}}

// --- Export/Import/Template Functions ---
function exportRoundData() { const stateToExport={roundData:roundData,currentHole:currentHole,isRoundSetupComplete:isRoundSetupComplete};const jsonString=JSON.stringify(stateToExport,null,2);const blob=new Blob([jsonString],{type:'application/json'});const now=new Date();const dateStr=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;const timeStr=`${String(now.getHours()).padStart(2,'0')}${String(now.getMinutes()).padStart(2,'0')}${String(now.getSeconds()).padStart(2,'0')}`;const filename=`golf_round_${dateStr}_${timeStr}.json`;const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();document.body.removeChild(a);URL.revokeObjectURL(url);displayNotification("Round data exported successfully!", "success"); }

function importRoundData(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const imported = JSON.parse(e.target.result);
            if (imported.roundData && imported.currentHole) {
                roundData = imported.roundData;
                currentHole = imported.currentHole;
                isRoundSetupComplete = imported.isRoundSetupComplete;
                isEditingMode = false;
                holeBeingEdited = -1;

                initializeHoleData(false);

                const pANIn=document.getElementById('playerAName'),pBNIn=document.getElementById('playerBName'),pCNIn=document.getElementById('playerCName'),pDNIn=document.getElementById('playerDName');
                const pAIdxIn=document.getElementById('playerAIndex'),pBIdxIn=document.getElementById('playerBIndex'),pCIdxIn=document.getElementById('playerCIndex'),pDIdxIn=document.getElementById('playerDIndex');
                const crsNIn=document.getElementById('courseName'),teeNIn=document.getElementById('teeName'),slpIn=document.getElementById('slopeRating'),crsRIn=document.getElementById('courseRating'),parVIn=document.getElementById('par');

                pANIn.value=roundData.players[0].name;pBNIn.value=roundData.players[1].name;pCNIn.value=roundData.players[2].name;pDNIn.value=roundData.players[3].name;
                pAIdxIn.value=roundData.players[0].handicapIndex;pBIdxIn.value=roundData.players[1].handicapIndex;pCIdxIn.value=roundData.players[2].handicapIndex;pDIdxIn.value=roundData.players[3].handicapIndex;
                crsNIn.value=roundData.course.name;teeNIn.value=roundData.course.teeName;slpIn.value=roundData.course.slopeRating;crsRIn.value=roundData.course.courseRating;parVIn.value=roundData.course.par;
                roundData.course.strokeIndexes.forEach((si,idx)=>{const siIn=document.getElementById(`hole${idx+1}SI`);if(siIn)siIn.value = (si === null ? '' : si);});

                document.getElementById('playerACourseHandicap').textContent=`CH: ${roundData.players[0].courseHandicap}`; document.getElementById('playerBCourseHandicap').textContent=`CH: ${roundData.players[1].courseHandicap}`;
                document.getElementById('playerCCourseHandicap').textContent=`CH: ${roundData.players[2].courseHandicap}`; document.getElementById('playerDCourseHandicap').textContent=`CH: ${roundData.players[3].courseHandicap}`;

                hideSection('setupSection');showSection('scoreEntrySection');showSection('leaderboardSection');showSection('holeResultsSection');showSection('navigationSection');
                updateCurrentHoleDisplay();displayScoresForHole(currentHole);updateCumulativeScores();

                renderAllHoleResults();
                populateEditHoleSelector();

                saveStateToLocalStorage();
                displayNotification("Round data imported successfully!", "success");
            } else {
                displayNotification("Invalid JSON data.", "error");
            }
        } catch (ex) {
            console.error(ex);
            displayNotification("Error parsing JSON.", "error");
        }
    };
    reader.readAsText(file);
    event.target.value = '';
}
function downloadSetupTemplate() { const template={roundData:{players:[{name:"",handicapIndex:null,courseHandicap:0},{name:"",handicapIndex:null,courseHandicap:0},{name:"",handicapIndex:null,courseHandicap:0},{name:"",handicapIndex:null,courseHandicap:0}],course:{name:"",teeName:"",slopeRating:null,courseRating:null,par:null,strokeIndexes:Array(18).fill(null)},holes:Array(18).fill(null).map(()=>({scores:[null,null,null,null],strokesReceived:[null,null,null,null],netScores:[null,null,null,null],points:{individual:[0,0,0,0],team:0}})),team1TotalScore:0,team2TotalScore:0},currentHole:1,isRoundSetupComplete:false};const jsonString=JSON.stringify(template,null,2);const blob=new Blob([jsonString],{type:'application/json'});const filename="golf_setup_template.json";const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();document.body.removeChild(a);URL.revokeObjectURL(url);displayNotification("Setup template downloaded.", "success"); }
function exportRoundToExcel() {
    displayNotification("Export to Excel not implemented.", "info");
}

function downloadExcelSetupTemplate() {
    if (typeof XLSX === 'undefined') { displayNotification('Excel library not loaded. Cannot download template.', 'error', 0); return; }
    const sheetData = [
        ["Player Information", null, null], ["Player A Name", null, "Text"], ["Player A Handicap Index", null, "Number (e.g., -5.0 to 54.0)"],
        ["Player B Name", null, "Text"], ["Player B Handicap Index", null, "Number"],
        ["Player C Name", null, "Text"], ["Player C Handicap Index", null, "Number"],
        ["Player D Name", null, "Text"], ["Player D Handicap Index", null, "Number"],
        [null, null, null], 
        ["Course Information", null, null], ["Course Name", null, "Text"], ["Tee Name/Color", null, "Text"],
        ["Slope Rating", null, "Whole Number (55-155)"], ["Course Rating", null, "Number (e.g., 60-80)"], ["Course Par", null, "Whole Number (e.g., 65-75)"],
        [null, null, null], 
        ["Hole Stroke Indexes", null, "Enter unique numbers 1-18 for each hole"],
    ];
    for (let i = 1; i <= 18; i++) { sheetData.push([`Hole ${i} Stroke Index`, null, "Number (1-18, unique)"]); }
    const ws = XLSX.utils.aoa_to_sheet(sheetData);
    ws['!cols'] = [ { wch: 30 }, { wch: 25 }, { wch: 40 } ];
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, "Setup");
    XLSX.writeFile(wb, "golf_setup_template.xlsx");
    displayNotification("Excel setup template downloaded.", "success");
}
function getCellValueByLabel(labelToFind, worksheet, utils) {
    if (!worksheet || !worksheet['!ref']) return undefined;
    const range = utils.decode_range(worksheet['!ref']);
    for (let R = range.s.r; R <= range.e.r; ++R) {
        const cellAddressA = utils.encode_cell({r: R, c: 0}); 
        const cellA = worksheet[cellAddressA];
        if (cellA && cellA.v && String(cellA.v).trim() === labelToFind) {
            const cellAddressB = utils.encode_cell({r: R, c: 1}); 
            const cellB = worksheet[cellAddressB];
            return cellB ? cellB.v : undefined; 
        }
    }
    return undefined;
}

function parseScore(value) {
    if (value === null || value === undefined || String(value).trim() === "") {
        return null;
    }
    const num = parseInt(value);
    return !isNaN(num) ? num : null;
}

function handleExcelImport(event) { // Renamed from importExcelSetupTemplate
    if (typeof XLSX === 'undefined') {
        displayNotification('Excel library not loaded. Cannot import Excel file.', 'error', 0);
        event.target.value = ''; return;
    }
    const file = event.target.files[0];
    if (!file) { event.target.value = ''; return; }

    const reader = new FileReader();
    reader.onload = function(e) {
        const arrayBuffer = e.target.result;
        const data = new Uint8Array(arrayBuffer);
        let workbook;
        try {
            workbook = XLSX.read(data, { type: "array" });
        } catch (err) {
            displayNotification("Error reading Excel file. It might be corrupted or not a valid Excel file.", "error", 0);
            event.target.value = ''; return;
        }
        
        const utils = XLSX.utils;
        const wsSetup = workbook.Sheets["Setup"];
        const wsScores = workbook.Sheets["Scores"];
        const wsMetadata = workbook.Sheets["Metadata"];

        if (!wsSetup || !wsMetadata) { // Scores sheet is optional for a setup-only template
            displayNotification("Invalid Excel file: missing required sheets (Setup, Metadata).", "error", 0);
            event.target.value = ''; return;
        }

        // A. Parse "Metadata" Sheet
        const importedCurrentHole = parseInt(getCellValueByLabel("currentHole", wsMetadata, utils));
        const importedIsRoundSetupCompleteStr = String(getCellValueByLabel("isRoundSetupComplete", wsMetadata, utils)).toLowerCase();
        const importedIsRoundSetupComplete = importedIsRoundSetupCompleteStr === 'true' || importedIsRoundSetupCompleteStr === '1';
        
        const playerANameMeta = String(getCellValueByLabel("playerAName", wsMetadata, utils) || "");
        const playerBNameMeta = String(getCellValueByLabel("playerBName", wsMetadata, utils) || "");
        const playerCNameMeta = String(getCellValueByLabel("playerCName", wsMetadata, utils) || "");
        const playerDNameMeta = String(getCellValueByLabel("playerDName", wsMetadata, utils) || "");

        if (isNaN(importedCurrentHole) || importedCurrentHole < 1 || importedCurrentHole > 19) {
            displayNotification("Invalid 'currentHole' in Metadata sheet.", "error", 0); event.target.value = ''; return;
        }
        if (typeof importedIsRoundSetupComplete !== 'boolean') {
            displayNotification("Invalid 'isRoundSetupComplete' in Metadata sheet.", "error", 0); event.target.value = ''; return;
        }

        // B. Parse "Setup" Sheet
        const setupData = { players: [{}, {}, {}, {}], course: { strokeIndexes: [] } };
        setupData.players[0].name = String(getCellValueByLabel("Player A Name", wsSetup, utils) || "").trim();
        setupData.players[0].handicapIndex = parseFloat(getCellValueByLabel("Player A Handicap Index", wsSetup, utils));
        setupData.players[1].name = String(getCellValueByLabel("Player B Name", wsSetup, utils) || "").trim();
        setupData.players[1].handicapIndex = parseFloat(getCellValueByLabel("Player B Handicap Index", wsSetup, utils));
        setupData.players[2].name = String(getCellValueByLabel("Player C Name", wsSetup, utils) || "").trim();
        setupData.players[2].handicapIndex = parseFloat(getCellValueByLabel("Player C Handicap Index", wsSetup, utils));
        setupData.players[3].name = String(getCellValueByLabel("Player D Name", wsSetup, utils) || "").trim();
        setupData.players[3].handicapIndex = parseFloat(getCellValueByLabel("Player D Handicap Index", wsSetup, utils));
        
        if (setupData.players[0].name !== playerANameMeta || setupData.players[1].name !== playerBNameMeta || 
            setupData.players[2].name !== playerCNameMeta || setupData.players[3].name !== playerDNameMeta) {
            displayNotification("Player names in Setup sheet do not match Metadata sheet.", "error", 0); event.target.value = ''; return;
        }
        // Add more validation for H.I. ranges if needed, similar to manual setup

        setupData.course.name = String(getCellValueByLabel("Course Name", wsSetup, utils) || "").trim();
        setupData.course.teeName = String(getCellValueByLabel("Tee Name/Color", wsSetup, utils) || "").trim();
        setupData.course.slopeRating = parseInt(getCellValueByLabel("Slope Rating", wsSetup, utils));
        setupData.course.courseRating = parseFloat(getCellValueByLabel("Course Rating", wsSetup, utils));
        setupData.course.par = parseInt(getCellValueByLabel("Course Par", wsSetup, utils));
        // Add validation for course numeric fields (slope, rating, par)

        for (let i = 1; i <= 18; i++) { setupData.course.strokeIndexes.push(parseScore(getCellValueByLabel(`Hole ${i} Stroke Index`, wsSetup, utils))); }
        const filledSIs = setupData.course.strokeIndexes.filter(si => si !== null);
        if (filledSIs.length > 0 && filledSIs.length < 18) { displayNotification("If Stroke Indexes are provided in Setup, all 18 must be present.", "error", 0); event.target.value = ''; return; }
        if (filledSIs.length === 18) {
            const siSet = new Set(filledSIs);
            if (siSet.size !== 18 || filledSIs.some(si => si < 1 || si > 18)) { displayNotification("Stroke Indexes in Setup must be unique numbers from 1 to 18.", "error", 0); event.target.value = ''; return;}
        }


        // C. Parse "Scores" Sheet (if it exists and round is setup complete)
        const importedGrossScores = Array(18).fill(null).map(() => Array(4).fill(null));
        if (wsScores && importedIsRoundSetupComplete) {
            const scoreSheetData = utils.sheet_to_json(wsScores, { header: 1 });
            if (scoreSheetData.length > 1) { // Header + data rows
                const scoreHeaders = scoreSheetData[0].map(h => String(h).trim());
                const expectedScoreHeaders = [
                    "Hole", 
                    playerANameMeta ? playerANameMeta + " Gross" : "Player A Gross",
                    playerBNameMeta ? playerBNameMeta + " Gross" : "Player B Gross",
                    playerCNameMeta ? playerCNameMeta + " Gross" : "Player C Gross",
                    playerDNameMeta ? playerDNameMeta + " Gross" : "Player D Gross"
                ];
                // Basic header check - more robust check could map columns by name
                if (scoreHeaders.length < 5 || scoreHeaders[0] !== expectedScoreHeaders[0]) {
                    displayNotification("Scores sheet has unexpected headers.", "error", 0); event.target.value = ''; return;
                }

                for (let i = 1; i < scoreSheetData.length; i++) {
                    const row = scoreSheetData[i];
                    const holeNum = parseInt(row[0]);
                    if (holeNum >= 1 && holeNum <= 18) {
                        for (let p = 0; p < 4; p++) {
                            importedGrossScores[holeNum - 1][p] = parseScore(row[p + 1]);
                        }
                    }
                }
            }
        }
        
        // D. Final Validation and Data Assignment
        roundData.players = setupData.players.map(p => ({...p, courseHandicap: 0})); // Reset course handicap
        roundData.course = setupData.course;
        currentHole = importedCurrentHole;
        isRoundSetupComplete = importedIsRoundSetupComplete;
        isEditingMode = false; holeBeingEdited = -1;
        initializeHoleData(true); // Resets scores, team totals, points

        // E. Rebuild UI
        const [pAN,pBN,pCN,pDN]=[document.getElementById('playerAName'),document.getElementById('playerBName'),document.getElementById('playerCName'),document.getElementById('playerDName')];
        const [pAI,pBI,pCI,pDI]=[document.getElementById('playerAIndex'),document.getElementById('playerBIndex'),document.getElementById('playerCIndex'),document.getElementById('playerDIndex')];
        const [cnI,tnI,slI,crI,prI]=[document.getElementById('courseName'),document.getElementById('teeName'),document.getElementById('slopeRating'),document.getElementById('courseRating'),document.getElementById('par')];
        pAN.value=roundData.players[0].name;pBN.value=roundData.players[1].name;pCN.value=roundData.players[2].name;pDN.value=roundData.players[3].name;
        pAI.value=isNaN(roundData.players[0].handicapIndex) ? '' : roundData.players[0].handicapIndex;
        pBI.value=isNaN(roundData.players[1].handicapIndex) ? '' : roundData.players[1].handicapIndex;
        pCI.value=isNaN(roundData.players[2].handicapIndex) ? '' : roundData.players[2].handicapIndex;
        pDI.value=isNaN(roundData.players[3].handicapIndex) ? '' : roundData.players[3].handicapIndex;
        cnI.value=roundData.course.name;tnI.value=roundData.course.teeName;
        slI.value=isNaN(roundData.course.slopeRating) ? '' : roundData.course.slopeRating;
        crI.value=isNaN(roundData.course.courseRating) ? '' : roundData.course.courseRating;
        prI.value=isNaN(roundData.course.par) ? '' : roundData.course.par;
        roundData.course.strokeIndexes.forEach((si,idx)=>{const siIn=document.getElementById(`hole${idx+1}SI`);if(siIn)siIn.value=(si === null ? '' : si);});

        if (isRoundSetupComplete) {
            calculateCourseHandicaps(); // Calculate based on imported setup
            document.getElementById('playerACourseHandicap').textContent=`CH: ${roundData.players[0].courseHandicap}`; document.getElementById('playerBCourseHandicap').textContent=`CH: ${roundData.players[1].courseHandicap}`;
            document.getElementById('playerCCourseHandicap').textContent=`CH: ${roundData.players[2].courseHandicap}`; document.getElementById('playerDCourseHandicap').textContent=`CH: ${roundData.players[3].courseHandicap}`;
            
            // Populate hole data from imported scores
            for(let h=0; h < 18; h++){
                if(importedGrossScores[h].some(s => s !== null)){ // If any score exists for this hole
                    roundData.holes[h].scores = importedGrossScores[h];
                    for(let p=0; p < 4; p++){
                        const playerCH = roundData.players[p].courseHandicap;
                        const holeSIVal = roundData.course.strokeIndexes[h];
                        roundData.holes[h].strokesReceived[p] = getStrokesReceived(playerCH, holeSIVal);
                        if(roundData.holes[h].scores[p] !== null){
                             roundData.holes[h].netScores[p] = roundData.holes[h].scores[p] - roundData.holes[h].strokesReceived[p];
                        }
                    }
                    calculatePointsForHole(h);
                }
            }
            updateCumulativeScores();
            renderAllHoleResults();
            
            hideSection('setupSection'); showSection('scoreEntrySection'); showSection('leaderboardSection'); showSection('holeResultsSection'); showSection('navigationSection');
            updateCurrentHoleDisplay(); displayScoresForHole(currentHole > 18 ? 18 : currentHole); 
            populateEditHoleSelector();
            const [pasI,pbsI,pcsI,pdsI,sbmBtn] = [document.getElementById('playerAScore'),document.getElementById('playerBScore'),document.getElementById('playerCScore'),document.getElementById('playerDScore'), document.getElementById('submitScoresForHole')];
            if(currentHole>=19){pasI.disabled=true;pbsI.disabled=true;pcsI.disabled=true;pdsI.disabled=true;if(sbmBtn){sbmBtn.disabled=true;sbmBtn.textContent="Round Finished";}}
            else{pasI.disabled=false;pbsI.disabled=false;pcsI.disabled=false;pdsI.disabled=false;if(sbmBtn){sbmBtn.disabled=false;sbmBtn.textContent="Submit Scores for Hole / Next Hole";}}
            displayNotification("Excel round data imported successfully!", "success");
        } else { // This case handles an Excel file that's just a setup template
            showSection('setupSection'); hideSection('scoreEntrySection'); hideSection('leaderboardSection'); hideSection('holeResultsSection'); hideSection('navigationSection');
            displayNotification("Excel setup data imported. Review and confirm setup.", "success");
        }
        saveStateToLocalStorage(); 
        event.target.value = ''; 
    };
    reader.onerror = function() { displayNotification("Error reading the Excel file.", 'error', 0); event.target.value = ''; };
    reader.readAsArrayBuffer(file);
}


// --- DOMContentLoaded ---
document.addEventListener('DOMContentLoaded', () => {
    const exportRoundExcelBtn = document.getElementById('exportRoundExcelButton'); 
    if (typeof XLSX === 'undefined') {
        console.error('SheetJS/xlsx library failed to load.');
        displayNotification('Error: Excel functionality may be unavailable (library not loaded).', 'error', 0); 
        if(exportRoundExcelBtn) exportRoundExcelBtn.disabled = true; 
        const downloadExcelTemplateBtn = document.getElementById('downloadExcelTemplateButton');
        if(downloadExcelTemplateBtn) downloadExcelTemplateBtn.disabled = true;
        const importExcelInput = document.getElementById('importExcelFile'); // Corrected ID
        if(importExcelInput) importExcelInput.disabled = true;

    } else {
        console.log('SheetJS/xlsx library loaded successfully.');
    }

    const exportBtn = document.getElementById('exportRoundButton');
    const importInput = document.getElementById('importFile'); // JSON import
    const downloadTemplateBtn = document.getElementById('downloadTemplateButton'); 
    const downloadExcelTemplateBtn = document.getElementById('downloadExcelTemplateButton'); 
    const importExcelInput = document.getElementById('importExcelFile'); // Corrected ID
    
    if(exportBtn) exportBtn.addEventListener('click', exportRoundData);
    if(importInput) importInput.addEventListener('change', importRoundData); // JSON import
    if(downloadTemplateBtn) downloadTemplateBtn.addEventListener('click', downloadSetupTemplate); 
    if(downloadExcelTemplateBtn) downloadExcelTemplateBtn.addEventListener('click', downloadExcelSetupTemplate); 
    if(importExcelInput) importExcelInput.addEventListener('change', handleExcelImport); // Excel import
    if(exportRoundExcelBtn) exportRoundExcelBtn.addEventListener('click', exportRoundToExcel); 

    const pANIn=document.getElementById('playerAName'),pBNIn=document.getElementById('playerBName'),pCNIn=document.getElementById('playerCName'),pDNIn=document.getElementById('playerDName');
    const pAIdxIn=document.getElementById('playerAIndex'),pBIdxIn=document.getElementById('playerBIndex'),pCIdxIn=document.getElementById('playerCIndex'),pDIdxIn=document.getElementById('playerDIndex');
    const crsNIn=document.getElementById('courseName'),teeNIn=document.getElementById('teeName'),slpIn=document.getElementById('slopeRating'),crsRIn=document.getElementById('courseRating'),parVIn=document.getElementById('par');
    const submitSetupButton=document.getElementById('submitSetup');
    const pAScrIn=document.getElementById('playerAScore'),pBScrIn=document.getElementById('playerBScore'),pCScrIn=document.getElementById('playerCScore'),pDScrIn=document.getElementById('playerDScore');
    const submitScoresButton=document.getElementById('submitScoresForHole');
    const editHSel=document.getElementById('editHoleSelector'),goEdBtn=document.getElementById('goToEditHoleButton');
    const strIdxCont=document.getElementById('strokeIndexInputsContainer');

    if (strIdxCont) {for(let i=1;i<=18;i++){const d=document.createElement('div');d.classList.add('si-input-group');const l=document.createElement('label');l.setAttribute('for',`hole${i}SI`);l.textContent=`Hole ${i} SI:`;const inp=document.createElement('input');inp.setAttribute('type','number');inp.setAttribute('id',`hole${i}SI`);inp.setAttribute('name',`hole${i}SI`);inp.setAttribute('min','1');inp.setAttribute('max','18');d.appendChild(l);d.appendChild(inp);strIdxCont.appendChild(d);}}

    if (loadStateFromLocalStorage() && isRoundSetupComplete) {
        pANIn.value=roundData.players[0].name;pBNIn.value=roundData.players[1].name;pCNIn.value=roundData.players[2].name;pDNIn.value=roundData.players[3].name;
        pAIdxIn.value=roundData.players[0].handicapIndex;pBIdxIn.value=roundData.players[1].handicapIndex;pCIdxIn.value=roundData.players[2].handicapIndex;pDIdxIn.value=roundData.players[3].handicapIndex;
        crsNIn.value=roundData.course.name;teeNIn.value=roundData.course.teeName;slpIn.value=roundData.course.slopeRating;crsRIn.value=roundData.course.courseRating;parVIn.value=roundData.course.par;
        roundData.course.strokeIndexes.forEach((si,idx)=>{const siIn=document.getElementById(`hole${idx+1}SI`);if(siIn)siIn.value = (si === null ? '' : si);});
        document.getElementById('playerACourseHandicap').textContent=`CH: ${roundData.players[0].courseHandicap}`; document.getElementById('playerBCourseHandicap').textContent=`CH: ${roundData.players[1].courseHandicap}`;
        document.getElementById('playerCCourseHandicap').textContent=`CH: ${roundData.players[2].courseHandicap}`; document.getElementById('playerDCourseHandicap').textContent=`CH: ${roundData.players[3].courseHandicap}`;
        hideSection('setupSection');showSection('scoreEntrySection');showSection('leaderboardSection');showSection('holeResultsSection');showSection('navigationSection');
        updateCurrentHoleDisplay();displayScoresForHole(isEditingMode?holeBeingEdited+1:currentHole);updateCumulativeScores();
        renderAllHoleResults();
        populateEditHoleSelector();
        if(currentHole>=19&&!isEditingMode){pAScrIn.disabled=true;pBScrIn.disabled=true;pCScrIn.disabled=true;pDScrIn.disabled=true;if(submitScoresButton){submitScoresButton.disabled=true;submitScoresButton.textContent="Round Finished";}}
        if(isEditingMode){if(submitScoresButton)submitScoresButton.textContent=`Confirm Edits for Hole ${holeBeingEdited+1}`;if(editHSel)editHSel.disabled=true;if(goEdBtn)goEdBtn.disabled=true;}
        displayNotification("Previous round progress loaded.", "info");
        if(exportRoundExcelBtn) exportRoundExcelBtn.disabled = false;
    } else {
        initializeHoleData(true); hideSection('scoreEntrySection');hideSection('leaderboardSection');hideSection('holeResultsSection');hideSection('navigationSection');showSection('setupSection');
        if(exportRoundExcelBtn) exportRoundExcelBtn.disabled = true; 
    }

    if(submitSetupButton){submitSetupButton.addEventListener('click',()=>{
        const pAn=pANIn.value.trim(),pBn=pBNIn.value.trim(),pCn=pCNIn.value.trim(),pDn=pDNIn.value.trim();
        let pAi=parseFloat(pAIdxIn.value),pBi=parseFloat(pBIdxIn.value),pCi=parseFloat(pCIdxIn.value),pDi=parseFloat(pDIdxIn.value);
        const cN=crsNIn.value.trim(),tN=teeNIn.value.trim();
        let sL=parseInt(slpIn.value),cR=parseFloat(crsRIn.value),pR=parseInt(parVIn.value);

        if(!pAn||!pBn||!pCn||!pDn){ displayNotification("All player names are required.", "error", 0); return; }
        if(isNaN(pAi)||pAi<-10||pAi>54){ displayNotification("Player A H.I. must be between -10 and 54.", "error", 0); return; }
        if(isNaN(pBi)||pBi<-10||pBi>54){ displayNotification("Player B H.I. must be between -10 and 54.", "error", 0); return; }
        if(isNaN(pCi)||pCi<-10||pCi>54){ displayNotification("Player C H.I. must be between -10 and 54.", "error", 0); return; }
        if(isNaN(pDi)||pDi<-10||pDi>54){ displayNotification("Player D H.I. must be between -10 and 54.", "error", 0); return; }
        
        if(!cN){ displayNotification("Course name is required.", "error", 0); return; }
        if(isNaN(sL)||sL<55||sL>155){ displayNotification("Slope Rating must be between 55 and 155.", "error", 0); return; }
        if(isNaN(cR)||cR<60||cR>80){ displayNotification("Course Rating must be between 60 and 80.", "error", 0); return; }
        if(isNaN(pR)||pR<65||pR>75){ displayNotification("Par must be between 65 and 75.", "error", 0); return; }

        const SIs=[];const siVs=[];let siE=false;
        for(let i=1;i<=18;i++){const siI=document.getElementById(`hole${i}SI`);if(!siI){siE=true;break;}const siVS=siI.value;if(siVS===''){siE=true;break;}const siV=parseInt(siVS);if(isNaN(siV)||siV<1||siV>18){siE=true;break;}siVs.push(siV);SIs[i-1]=siV;}
        if(siE){displayNotification("All Stroke Indexes must be filled and be numbers between 1-18.", "error", 0);return;}
        const siSt=new Set(siVs);if(siVs.length!==18||siSt.size!==18){displayNotification("Stroke Indexes must be unique numbers from 1 to 18. Please check your entries.", "error", 0);return;}
        for(let i=1;i<=18;i++){if(!siSt.has(i)){displayNotification(`Stroke Index ${i} is missing. All SIs from 1-18 must be used.`, "error", 0);return;}}
        
        roundData.players[0].name=pAn;roundData.players[1].name=pBn;roundData.players[2].name=pCn;roundData.players[3].name=pDn;
        roundData.players[0].handicapIndex=pAi;roundData.players[1].handicapIndex=pBi;roundData.players[2].handicapIndex=pCi;roundData.players[3].handicapIndex=pDi;
        roundData.course.name=cN;roundData.course.teeName=tN;roundData.course.slopeRating=sL;roundData.course.courseRating=cR;roundData.course.par=pR;roundData.course.strokeIndexes=SIs;
        calculateCourseHandicaps();initializeHoleData(true);
        document.getElementById('playerACourseHandicap').textContent=`CH: ${roundData.players[0].courseHandicap}`;document.getElementById('playerBCourseHandicap').textContent=`CH: ${roundData.players[1].courseHandicap}`;document.getElementById('playerCCourseHandicap').textContent=`CH: ${roundData.players[2].courseHandicap}`;document.getElementById('playerDCourseHandicap').textContent=`CH: ${roundData.players[3].courseHandicap}`;
        currentHole=1;isEditingMode=false;holeBeingEdited=-1;isRoundSetupComplete=true;
        updateCurrentHoleDisplay();displayScoresForHole(currentHole);updateLeaderboardDisplay();populateEditHoleSelector();
        renderAllHoleResults();
        if(submitScoresButton){submitScoresButton.textContent="Submit Scores for Hole / Next Hole";submitScoresButton.disabled=false;}
        pAScrIn.disabled=false;pBScrIn.disabled=false;pCScrIn.disabled=false;pDScrIn.disabled=false;
        if(exportRoundExcelBtn) exportRoundExcelBtn.disabled = false; 
        saveStateToLocalStorage();
        hideSection('setupSection');showSection('scoreEntrySection');showSection('leaderboardSection');showSection('holeResultsSection');showSection('navigationSection');
        displayNotification("Setup confirmed. Round started!", "success");
    });}

    if(goEdBtn&&editHSel){goEdBtn.addEventListener('click',()=>{const selV=editHSel.value;if(!selV){displayNotification("Select a hole to edit.", "error");return;}isEditingMode=true;holeBeingEdited=parseInt(selV)-1;updateCurrentHoleDisplay();displayScoresForHole(holeBeingEdited+1);if(submitScoresButton)submitScoresButton.textContent=`Confirm Edits for Hole ${holeBeingEdited+1}`;showSection('scoreEntrySection');editHSel.disabled=true;goEdBtn.disabled=true;});}

    if(submitScoresButton){submitScoresButton.addEventListener('click',()=>{
        const scrs=[parseInt(pAScrIn.value),parseInt(pBScrIn.value),parseInt(pCScrIn.value),parseInt(pDScrIn.value)];
        if(scrs.some(s => !Number.isInteger(s) || s <= 0 || s > 20 )) { 
            displayNotification("Please enter valid gross scores (positive integers, max 20).", "error", 0); return;
        }
        const targetHIdx=isEditingMode?holeBeingEdited:currentHole-1;
        if(targetHIdx<0||targetHIdx>=18){console.error("Invalid targetHIdx");return;} 
        roundData.holes[targetHIdx].scores=[...scrs];
        roundData.holes[targetHIdx].strokesReceived=[0,0,0,0];roundData.holes[targetHIdx].netScores=[0,0,0,0];
        for(let i=0;i<4;i++){const p=roundData.players[i];const si=roundData.course.strokeIndexes[targetHIdx];const sr=getStrokesReceived(p.courseHandicap,si);roundData.holes[targetHIdx].strokesReceived[i]=sr;roundData.holes[targetHIdx].netScores[i]=scrs[i]-sr;}
        calculatePointsForHole(targetHIdx);updateHoleByHoleResultsDisplay(targetHIdx);updateCumulativeScores();
        
        if(isEditingMode){
            isEditingMode=false;holeBeingEdited=-1;
            updateCurrentHoleDisplay();displayScoresForHole(currentHole);
            if(submitScoresButton)submitScoresButton.textContent="Submit Scores for Hole / Next Hole";
            if(editHSel)editHSel.disabled=false;if(goEdBtn)goEdBtn.disabled=false;
            displayNotification(`Hole ${targetHIdx + 1} scores updated.`, "success");
        } else {
            displayNotification(`Scores for Hole ${currentHole} submitted.`, "success");
            if(currentHole<18){currentHole++;updateCurrentHoleDisplay();displayScoresForHole(currentHole);}
            else{currentHole=19;updateCurrentHoleDisplay();pAScrIn.disabled=true;pBScrIn.disabled=true;pCScrIn.disabled=true;pDScrIn.disabled=true;if(submitScoresButton){submitScoresButton.disabled=true;submitScoresButton.textContent="Round Finished";} displayNotification("Round finished! View final results.", "success", 0);}
        }
        populateEditHoleSelector();saveStateToLocalStorage();
    });}
});
