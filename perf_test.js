const fs = require('fs');

// --- Mock DOM ---
class Element {
    constructor(tagName) {
        this.tagName = tagName;
        this.id = '';
        this.className = '';
        this.classList = {
            add: (cls) => this.className += ' ' + cls,
            remove: (cls) => this.className = this.className.replace(cls, ''),
            contains: (cls) => this.className.includes(cls)
        };
        this.children = [];
        this.innerHTML = '';
        this._textContent = '';
    }

    get textContent() { return this._textContent; }
    set textContent(v) { this._textContent = v; }
    get value() { return this._value; }
    set value(v) { this._value = v; }

    appendChild(child) {
        this.children.push(child);
        return child;
    }

    insertBefore(newNode, referenceNode) {
        const idx = this.children.indexOf(referenceNode);
        if (idx !== -1) {
            this.children.splice(idx, 0, newNode);
        } else {
            this.children.push(newNode);
        }
    }
}

const document = {
    getElementById: (id) => {
        if (!document._elements[id]) {
            document._elements[id] = new Element('div');
            document._elements[id].id = id;
        }
        return document._elements[id];
    },
    createElement: (tag) => new Element(tag),
    createDocumentFragment: () => new Element('fragment'),
    _elements: {},
    addEventListener: () => {},
    body: new Element('body')
};
document.body.appendChild = (child) => {};
document.body.removeChild = (child) => {};

// Set up global environment BEFORE loading script
global.document = document;
global.window = {
    localStorage: {
        getItem: () => null,
        setItem: () => {}
    }
};
global.localStorage = global.window.localStorage;
global.Blob = class {};
global.URL = { createObjectURL: () => '', revokeObjectURL: () => '' };
global.console = {
    log: () => {},
    error: console.error,
    time: console.time,
    timeEnd: console.timeEnd
};
global.alert = () => {};

// Read script.js
const scriptContent = fs.readFileSync('script.js', 'utf8');

// We append our test logic to the end of the script content so it has access to the variables defined in script.js
const testLogic = `
// --- Setup Test Data ---
roundData.players = [
    { name: 'P1', handicapIndex: 10, courseHandicap: 10 },
    { name: 'P2', handicapIndex: 12, courseHandicap: 12 },
    { name: 'P3', handicapIndex: 14, courseHandicap: 14 },
    { name: 'P4', handicapIndex: 16, courseHandicap: 16 }
];
roundData.holes = Array(18).fill(null).map((_, i) => ({
    scores: [4, 4, 4, 4],
    strokesReceived: [0, 0, 0, 0],
    netScores: [4, 4, 4, 4],
    points: { individual: [0, 0, 0, 0], team: 0 }
}));

// --- Benchmark New Batch Function ---
// The functions renderAllHoleResults and updateHoleByHoleResultsDisplay are now in script.js

console.time('Batch Render (New Implementation)');
renderAllHoleResults();
console.timeEnd('Batch Render (New Implementation)');

// Check correctness
const childCount = document.getElementById('holeResultsContainer').children.length;
console.log('Optimized generated ' + childCount + ' children (expected 18)');

// Verify content of first child
const firstChild = document.getElementById('holeResultsContainer').children[0];
if (firstChild && firstChild.innerHTML.includes('Hole 1')) {
    console.log('First child content verification: PASS');
} else {
    console.log('First child content verification: FAIL');
}

// --- Benchmark Old Way (Simulated loop calling the new singular function) ---
// Note: updateHoleByHoleResultsDisplay is now using generateHoleResultHTML internally too,
// so this tests the loop vs batch overhead, not string concatenation diff (since that is shared now).
console.time('Loop Render (Shared string gen)');
const container = document.getElementById('holeResultsContainer');
container.innerHTML = '';
container.children = [];
for (let i = 0; i < 18; i++) {
    updateHoleByHoleResultsDisplay(i);
}
console.timeEnd('Loop Render (Shared string gen)');

`;

// Run everything together
eval(scriptContent + testLogic);
