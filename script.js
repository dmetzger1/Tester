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

function updateHoleByHoleResultsDisplay(holeIndex) { // 0-indexed
    const container = document.getElementById('holeResultsContainer'); if (!container) return;
    const holeData = roundData.holes[holeIndex];
    if (!holeData || !holeData.scores.some(s => s !== null)) return;
    
    let div = document.getElementById(`holeResultDisplay-${holeIndex + 1}`);
    if (!div) {
        div = document.createElement('div'); div.id = `holeResultDisplay-${holeIndex + 1}`; div.classList.add('hole-result-item');
        const existingHoles = Array.from(container.children).map(child => parseInt(child.id.split('-')[2]));
        let inserted = false;
        for(let i=0; i < existingHoles.length; i++){
            if((holeIndex + 1) < existingHoles[i]){ container.insertBefore(div, container.children[i]); inserted = true; break; }
        }
        if(!inserted) container.appendChild(div);
    }

    const playerNames = roundData.players.map(p => p.name || `Player ${String.fromCharCode(65 + roundData.players.indexOf(p))}`);
    const grossScores = holeData.scores;
    const strokesReceived = holeData.strokesReceived;
    const netScores = holeData.netScores;

    let resultsHTML = `<h3>Hole ${holeIndex + 1}</h3>`;
    resultsHTML += `<div class="player-hole-scores-container">`; // Wrapper for all player scores
    for (let i = 0; i < 4; i++) {
        resultsHTML += `<div class="player-score-details">
            <span class="player-name">${playerNames[i]}:</span> 
            <span class="score-item">Gross: ${grossScores[i]}</span>
            <span class="score-item">Strokes: ${strokesReceived[i]}</span>
            <span class="score-item">Net: ${netScores[i]}</span>
        </div>`;
    }
    resultsHTML += `</div>`;

    resultsHTML += `<p class="points-summary-title"><strong>Points Awarded:</strong></p><ul>`;
    resultsHTML += `<li>${describeMatchResult(holeData.points.individual[0], playerNames[0], playerNames[2])} (${playerNames[0]} vs ${playerNames[2]})</li>`;
    resultsHTML += `<li>${describeMatchResult(holeData.points.individual[1], playerNames[0], playerNames[3])} (${playerNames[0]} vs ${playerNames[3]})</li>`;
    resultsHTML += `<li>${describeMatchResult(holeData.points.individual[2], playerNames[1], playerNames[2])} (${playerNames[1]} vs ${playerNames[2]})</li>`;
    resultsHTML += `<li>${describeMatchResult(holeData.points.individual[3], playerNames[1], playerNames[3])} (${playerNames[1]} vs ${playerNames[3]})</li>`;
    resultsHTML += `<li>${describeTeamResult(holeData.points.team)} (Team Better Ball)</li>`;
    resultsHTML += `</ul>`;
    div.innerHTML = resultsHTML;
}

function populateEditHoleSelector(){const sel=document.getElementById('editHoleSelector');if(!sel)return;sel.innerHTML='<option value="">Select Hole to Edit...</option>';const lim=(currentHole>18)?18:currentHole-1;for(let i=1;i<=lim;i++){if(roundData.holes[i-1]&&roundData.holes[i-1].scores.some(s=>s!==null)){const opt=document.createElement('option');opt.value=i;opt.textContent=`Hole ${i}`;sel.appendChild(opt);}}}

// --- Export/Import/Template Functions ---
function exportRoundData() { const stateToExport={roundData:roundData,currentHole:currentHole,isRoundSetupComplete:isRoundSetupComplete};const jsonString=JSON.stringify(stateToExport,null,2);const blob=new Blob([jsonString],{type:'application/json'});const now=new Date();const dateStr=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;const timeStr=`${String(now.getHours()).padStart(2,'0')}${String(now.getMinutes()).padStart(2,'0')}${String(now.getSeconds()).padStart(2,'0')}`;const filename=`golf_round_${dateStr}_${timeStr}.json`;const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();document.body.removeChild(a);URL.revokeObjectURL(url);displayNotification("Round data exported successfully!", "success"); }
function downloadSetupTemplate() { const template={roundData:{players:[{name:"",handicapIndex:null,courseHandicap:0},{name:"",handicapIndex:null,courseHandicap:0},{name:"",handicapIndex:null,courseHandicap:0},{name:"",handicapIndex:null,courseHandicap:0}],course:{name:"",teeName:"",slopeRating:null,courseRating:null,par:null,strokeIndexes:Array(18).fill(null)},holes:Array(18).fill(null).map(()=>({scores:[null,null,null,null],strokesReceived:[null,null,null,null],netScores:[null,null,null,null],points:{individual:[0,0,0,0],team:0}})),team1TotalScore:0,team2TotalScore:0},currentHole:1,isRoundSetupComplete:false};const jsonString=JSON.stringify(template,null,2);const blob=new Blob([jsonString],{type:'application/json'});const filename="golf_setup_template.json";const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();document.body.removeChild(a);URL.revokeObjectURL(url);displayNotification("Setup template downloaded.", "success"); }
function importRoundData(event) {
    const file = event.target.files[0]; if (!file) return;
    if (file.type !== 'application/json') { displayNotification("Invalid file type. Please select a .json file.", "error", 0); event.target.value = ''; return; }
    const reader = new FileReader();
    reader.onload = function(e) {
        const jsonString = e.target.result; let importedState;
        try { importedState = JSON.parse(jsonString); } catch (error) { displayNotification("Invalid JSON file or file is corrupted.", "error", 0); event.target.value = ''; return; }

        if (!importedState || typeof importedState !== 'object' || !importedState.hasOwnProperty('roundData') || !importedState.hasOwnProperty('currentHole') || !importedState.hasOwnProperty('isRoundSetupComplete')) {
            displayNotification("Imported file has invalid data structure: Missing key properties.", "error", 0); event.target.value = ''; return;
        }
        const rd = importedState.roundData;
        if (!rd || typeof rd !== 'object' || !Array.isArray(rd.players) || rd.players.length !== 4 || typeof rd.course !== 'object' || !Array.isArray(rd.holes) || rd.holes.length !== 18 || typeof rd.team1TotalScore !== 'number' || typeof rd.team2TotalScore !== 'number' || !Array.isArray(rd.course.strokeIndexes) || rd.course.strokeIndexes.length !== 18) {
            displayNotification("Imported file has invalid roundData structure or array lengths.", "error", 0); event.target.value = ''; return;
        }
        for(const p of rd.players){ if(typeof p.name !== 'string' || typeof p.handicapIndex !== 'number' && p.handicapIndex !== null || typeof p.courseHandicap !== 'number'){ displayNotification("Imported file has invalid player data structure.", "error", 0); event.target.value = ''; return;}}
        const filledSIs = rd.course.strokeIndexes.filter(si => si !== null);
        if (filledSIs.length > 0 && filledSIs.length < 18) { displayNotification("If Stroke Indexes are provided, all 18 must be present.", "error", 0); event.target.value = ''; return; }
        if (filledSIs.length === 18) {
            const siSet = new Set(filledSIs);
            if (siSet.size !== 18) { displayNotification("Stroke Indexes in imported file are not unique.", "error", 0); event.target.value = ''; return; }
            for(let i=1; i<=18; i++) { if(!siSet.has(i)) { displayNotification(`Stroke Index ${i} is missing in imported file.`, "error", 0); event.target.value = ''; return;}}
        }

        roundData = rd; currentHole = importedState.currentHole; isRoundSetupComplete = importedState.isRoundSetupComplete;
        isEditingMode = false; holeBeingEdited = -1;

        if (isRoundSetupComplete) {
            const [pAN,pBN,pCN,pDN]=[document.getElementById('playerAName'),document.getElementById('playerBName'),document.getElementById('playerCName'),document.getElementById('playerDName')];
            const [pAI,pBI,pCI,pDI]=[document.getElementById('playerAIndex'),document.getElementById('playerBIndex'),document.getElementById('playerCIndex'),document.getElementById('playerDIndex')];
            const [cnI,tnI,slI,crI,prI]=[document.getElementById('courseName'),document.getElementById('teeName'),document.getElementById('slopeRating'),document.getElementById('courseRating'),document.getElementById('par')];
            pAN.value=rd.players[0].name;pBN.value=rd.players[1].name;pCN.value=rd.players[2].name;pDN.value=rd.players[3].name;
            pAI.value=rd.players[0].handicapIndex;pBI.value=rd.players[1].handicapIndex;pCI.value=rd.players[2].handicapIndex;pDI.value=rd.players[3].handicapIndex;
            cnI.value=rd.course.name;tnI.value=rd.course.teeName;slI.value=rd.course.slopeRating;crI.value=rd.course.courseRating;prI.value=rd.course.par;
            rd.course.strokeIndexes.forEach((si,idx)=>{const siIn=document.getElementById(`hole${idx+1}SI`);if(siIn)siIn.value=(si === null ? '' : si);});
            document.getElementById('playerACourseHandicap').textContent=`CH: ${rd.players[0].courseHandicap}`; document.getElementById('playerBCourseHandicap').textContent=`CH: ${rd.players[1].courseHandicap}`;
            document.getElementById('playerCCourseHandicap').textContent=`CH: ${rd.players[2].courseHandicap}`; document.getElementById('playerDCourseHandicap').textContent=`CH: ${rd.players[3].courseHandicap}`;
            hideSection('setupSection'); showSection('scoreEntrySection'); showSection('leaderboardSection'); showSection('holeResultsSection'); showSection('navigationSection');
            updateCurrentHoleDisplay(); displayScoresForHole(currentHole > 18 && !isEditingMode ? 18 : (isEditingMode ? holeBeingEdited + 1 : currentHole) );
            updateCumulativeScores(); 
            const hrCont=document.getElementById('holeResultsContainer');if(hrCont)hrCont.innerHTML='';
            for(let i=0;i<18;i++){if(rd.holes[i]&&rd.holes[i].scores.some(s=>s!==null)){updateHoleByHoleResultsDisplay(i);}}
            populateEditHoleSelector();
            const [pasI,pbsI,pcsI,pdsI,sbmBtn] = [document.getElementById('playerAScore'),document.getElementById('playerBScore'),document.getElementById('playerCScore'),document.getElementById('playerDScore'), document.getElementById('submitScoresForHole')];
            if(currentHole>=19){pasI.disabled=true;pbsI.disabled=true;pcsI.disabled=true;pdsI.disabled=true;if(sbmBtn){sbmBtn.disabled=true;sbmBtn.textContent="Round Finished";}}
            else{pasI.disabled=false;pbsI.disabled=false;pcsI.disabled=false;pdsI.disabled=false;if(sbmBtn){sbmBtn.disabled=false;sbmBtn.textContent="Submit Scores for Hole / Next Hole";}}
            displayNotification("Round data imported successfully!", "success");
        } else { 
            const [pAN,pBN,pCN,pDN]=[document.getElementById('playerAName'),document.getElementById('playerBName'),document.getElementById('playerCName'),document.getElementById('playerDName')];
            const [pAI,pBI,pCI,pDI]=[document.getElementById('playerAIndex'),document.getElementById('playerBIndex'),document.getElementById('playerCIndex'),document.getElementById('playerDIndex')];
            const [cnI,tnI,slI,crI,prI]=[document.getElementById('courseName'),document.getElementById('teeName'),document.getElementById('slopeRating'),document.getElementById('courseRating'),document.getElementById('par')];
            pAN.value=rd.players[0].name;pBN.value=rd.players[1].name;pCN.value=rd.players[2].name;pDN.value=rd.players[3].name;
            pAI.value=rd.players[0].handicapIndex === null ? '' : rd.players[0].handicapIndex; 
            pBI.value=rd.players[1].handicapIndex === null ? '' : rd.players[1].handicapIndex;
            pCI.value=rd.players[2].handicapIndex === null ? '' : rd.players[2].handicapIndex;
            pDI.value=rd.players[3].handicapIndex === null ? '' : rd.players[3].handicapIndex;
            cnI.value=rd.course.name;tnI.value=rd.course.teeName;
            slI.value=rd.course.slopeRating === null ? '' : rd.course.slopeRating;
            crI.value=rd.course.courseRating === null ? '' : rd.course.courseRating;
            prI.value=rd.course.par === null ? '' : rd.course.par;
            rd.course.strokeIndexes.forEach((si,idx)=>{const siIn=document.getElementById(`hole${idx+1}SI`);if(siIn)siIn.value=(si === null ? '' : si);});
            initializeHoleData(true); 
            showSection('setupSection'); hideSection('scoreEntrySection'); hideSection('leaderboardSection'); hideSection('holeResultsSection'); hideSection('navigationSection');
            displayNotification("Setup data imported. Review and confirm setup.", "success");
        }
        saveStateToLocalStorage(); 
        event.target.value = ''; 
    };
    reader.onerror = function() { displayNotification("Error reading file.", "error", 0); event.target.value = ''; };
    reader.readAsText(file);
}


// --- DOMContentLoaded ---
document.addEventListener('DOMContentLoaded', () => {
    const exportBtn = document.getElementById('exportRoundButton');
    const importInput = document.getElementById('importFile');
    const downloadTemplateBtn = document.getElementById('downloadTemplateButton'); 
    if(exportBtn) exportBtn.addEventListener('click', exportRoundData);
    if(importInput) importInput.addEventListener('change', importRoundData);
    if(downloadTemplateBtn) downloadTemplateBtn.addEventListener('click', downloadSetupTemplate); 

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
        const hrC=document.getElementById('holeResultsContainer');if(hrC)hrC.innerHTML='';
        for(let i=0;i<18;i++){if(roundData.holes[i]&&roundData.holes[i].scores.some(s=>s!==null)){updateHoleByHoleResultsDisplay(i);}}
        populateEditHoleSelector();
        if(currentHole>=19&&!isEditingMode){pAScrIn.disabled=true;pBScrIn.disabled=true;pCScrIn.disabled=true;pDScrIn.disabled=true;if(submitScoresButton){submitScoresButton.disabled=true;submitScoresButton.textContent="Round Finished";}}
        if(isEditingMode){if(submitScoresButton)submitScoresButton.textContent=`Confirm Edits for Hole ${holeBeingEdited+1}`;if(editHSel)editHSel.disabled=true;if(goEdBtn)goEdBtn.disabled=true;}
        displayNotification("Previous round progress loaded.", "info");
    } else {
        initializeHoleData(true); hideSection('scoreEntrySection');hideSection('leaderboardSection');hideSection('holeResultsSection');hideSection('navigationSection');showSection('setupSection');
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
        const hrCont=document.getElementById('holeResultsContainer');if(hrCont)hrCont.innerHTML='';
        if(submitScoresButton){submitScoresButton.textContent="Submit Scores for Hole / Next Hole";submitScoresButton.disabled=false;}
        pAScrIn.disabled=false;pBScrIn.disabled=false;pCScrIn.disabled=false;pDScrIn.disabled=false;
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
