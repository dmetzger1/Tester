# Client-Side Golf Scoring Web Application

## Overview

This web application provides a client-side solution for scoring a specific team golf format. It allows users to manually input player and course details, or import them from a JSON file. The application calculates course handicaps, allocates strokes, tracks per-hole gross scores, and displays a live leaderboard and detailed hole-by-hole results. All processing is done in the browser (client-side). Progress can be saved via JSON export/import, and the application also attempts to auto-save to the browser's localStorage for session resumption.

## Features

*   **Game Format:**
    *   Two teams of two players (Player A & Player B vs. Player C & Player D).
    *   5-point scoring system per hole:
        1.  Player A vs. Player C (1 point for lowest net score)
        2.  Player A vs. Player D (1 point)
        3.  Player B vs. Player C (1 point)
        4.  Player B vs. Player D (1 point)
        5.  Team Better Ball (1 point for the team with the lowest net score between their two players)
*   **Data Input:**
    *   Manual entry of player names, handicap indexes, course name, tee name/color, slope rating, course rating, par, and 18 stroke index values.
    *   File Import: Load complete round data or just setup information from a JSON file.
*   **Course Handicap Calculation:**
    *   Uses the USGA formula: `Course Handicap = (Handicap Index * (Slope Rating / 113)) + (Course Rating - Par)`. Result is rounded to the nearest whole number and cannot be negative.
*   **Stroke Allocation:**
    *   Strokes received on a hole are determined by the player's Course Handicap and the hole's Stroke Index (SI). A player receives one stroke on holes with SIs less than or equal to their Course Handicap. If the Course Handicap exceeds 18, one stroke is given on all holes, and additional strokes are allocated on holes with SIs less than or equal to (Course Handicap - 18), and so on for CH > 36.
*   **Score Input & Editing:**
    *   Manual entry of gross scores for each of the 4 players on a per-hole basis.
    *   Ability to edit gross scores for previously played holes, triggering a full recalculation of net scores, points, and cumulative leaderboard scores for the edited hole and subsequent data.
*   **Live Leaderboard:**
    *   Displays real-time cumulative points for Team 1 (Players A & B) and Team 2 (Players C & D).
*   **Hole-by-Hole Results:**
    *   Shows a detailed breakdown for each completed hole, including each player's gross score, strokes received, net score, and a summary of points awarded for all five matches.
*   **Data Persistence:**
    *   **localStorage:** Automatically saves the current round's state (setup data, scores, current hole) to the browser's local storage. This can allow for session resumption if the tab is accidentally closed. *Disclaimer: This storage is for convenience, can be unreliable, and may be lost if browser data is cleared or due to browser storage limits.*
    *   **Export/Import (JSON):** Allows users to reliably save their entire round progress to a `.json` file and import it later to resume or share. This is the recommended method for long-term storage.
    *   **Setup Template (JSON):**
    *   Users can download a blank `golf_setup_template.json` file to prepare player and course information offline, which can then be imported to start a new round.
    *   **Excel Template Support:** Download a blank setup template in Excel (`.xlsx`) format for offline preparation. Import this template to pre-fill setup information.
    *   **Excel Full Round Export/Import:** Export the complete current round data (setup, all gross scores, current state) to an Excel (`.xlsx`) file. Import previously exported Excel files to resume or review rounds.

## How to Use

### Starting a New Round (Manual Setup)

1.  Open the `index.html` file in your web browser.
2.  **Player Information:** Fill in the names and exact Handicap Indexes for all four players.
3.  **Course Information:** Enter the Course Name, Tee Name/Color, Slope Rating, Course Rating, and the course Par.
4.  **Stroke Index:** Input the Stroke Index for each of the 18 holes. These values must be unique numbers from 1 to 18.
5.  Click the **"Confirm Setup & Calculate Handicaps"** button. Player course handicaps will be calculated and displayed, and the scoring interface will appear.

### Starting a New Round (Using JSON Setup Template)

1.  In the "Data Management" section, click **"Download Blank Setup Template (.json)"**. This will save `golf_setup_template.json` to your computer.
2.  Open `golf_setup_template.json` in a text editor.
3.  Fill in the required fields under `roundData.players` (name, handicapIndex) and `roundData.course` (name, teeName, slopeRating, courseRating, par, strokeIndexes). Ensure `strokeIndexes` is an array of 18 unique numbers from 1 to 18. Refer to the "JSON File Format Specification" below.
4.  Save your changes to the template file.
5.  Back in the web application, in the "Data Management" section, click the file input next to **"Import Round / Setup File (.json)"**.
6.  Select your edited template file. The setup form will be pre-filled with the data from your template.
7.  Review the pre-filled data. If correct, click **"Confirm Setup & Calculate Handicaps"**.

### Entering Scores

1.  The application will display "Hole 1 Scoring".
2.  Enter the gross score (actual strokes taken) for each of the four players in their respective input fields.
3.  Click the **"Submit Scores for Hole / Next Hole"** button.
4.  The Live Leaderboard and Hole-by-Hole Results sections will update. The application will advance to the next hole.
5.  Repeat for all 18 holes.

### Editing Scores

1.  In the "Edit Previous Hole" section, select the hole you wish to edit from the dropdown list. (Only completed holes will appear).
2.  Click the **"Edit Selected Hole"** button.
3.  The score entry section will now display "Editing Hole X", and the previously entered gross scores for that hole will be shown.
4.  Modify the gross scores as needed.
5.  Click the **"Confirm Edits for Hole X"** button.
6.  All scores, points, and leaderboard totals will be recalculated based on the change. The application will return to the current hole for new score entry (or the end-of-round state).

### Starting a New Round (Using Excel Setup Template)

1.  In the "Data Management" section, click **"Download Excel Setup Template (.xlsx)"**. This will save `golf_setup_template.xlsx` to your computer.
2.  Open the template in Excel (or compatible software).
3.  Fill in the required fields on the "Setup" sheet (player names, HIs, course details, SIs). Refer to the "Excel File Formats" section for details on the structure.
4.  Save your changes to the Excel file.
5.  Back in the app, click the file input next to **"Import Excel File (.xlsx)"**.
6.  Select your filled Excel template file.
7.  Review the pre-filled data on the setup page and click **"Confirm Setup & Calculate Handicaps"**.

### Saving/Sharing (Export)

*   **JSON Export:** At any point after the initial setup is complete, click the **"Export Round Data (.json)"** button in the "Data Management" section. A `.json` file (e.g., `golf_round_YYYY-MM-DD_HHMMSS.json`) containing the current state of your round (setup, scores, progress) will be downloaded.
*   **Excel Export:** Click **"Export Round to Excel (.xlsx)"** to save the current round state to a multi-sheet Excel file (e.g., `golf_round_export_YYYY-MM-DD_HHMMSS.xlsx`).

### Resuming/Loading (Import)

1.  Open `index.html`.
2.  In the "Data Management" section:
    *   For JSON files: Click the file input next to **"Import Round/Setup File (.json)"** and select a previously exported `golf_round_*.json` file.
    *   For Excel files: Click the file input next to **"Import Excel File (.xlsx)"** and select a previously exported `golf_round_export_*.xlsx` file.
3.  The application will load the round state, and you can continue where you left off.

### Resuming (localStorage)

1.  If you close the browser tab or window and reopen `index.html` later, the application will automatically attempt to load the last saved state from your browser's local storage.
2.  A notification "Previous round progress loaded." will appear if successful.

## File Format Specifications

### JSON File Format

The application uses a JSON file for exporting, importing, and JSON templates. The structure is as follows:

```json
{
  "roundData": {
    "players": [
      { "name": "Player A Name", "handicapIndex": 10.5, "courseHandicap": 12 },
      { "name": "Player B Name", "handicapIndex": 15.2, "courseHandicap": 17 },
      { "name": "Player C Name", "handicapIndex": 8.1, "courseHandicap": 9 },
      { "name": "Player D Name", "handicapIndex": 20.0, "courseHandicap": 22 }
    ],
    "course": {
      "name": "Sample Golf Course",
      "teeName": "Blue Tees",
      "slopeRating": 125, // Integer
      "courseRating": 70.5, // Number (float)
      "par": 72, // Integer
      "strokeIndexes": [9, 15, 1, 17, 5, 11, 7, 13, 3, 8, 14, 2, 18, 6, 12, 10, 4, 16] // Array of 18 unique integers (1-18)
    },
    "holes": [ // Array of 18 hole objects
      {
        "scores": [4, 5, 4, 6], // Gross scores for players A, B, C, D (or [null,null,null,null] if not played)
        "strokesReceived": [1, 1, 1, 2], // Strokes received by each player on this hole
        "netScores": [3, 4, 3, 4], // Net scores
        "points": { // Points awarded for this hole
          "individual": [1, 1, 1, -1], // A vs C, A vs D, B vs C, B vs D (1 for row player, -1 for col player, 0 for tie)
          "team": 1 // 1 for Team 1 (A&B) win, -1 for Team 2 (C&D) win, 0 for tie
        }
      }
      // ... (17 more hole objects) ...
    ],
    "team1TotalScore": 5, // Integer
    "team2TotalScore": 0  // Integer
  },
  "currentHole": 2, // Integer, 1-18 for current hole to play, 19 if round finished
  "isRoundSetupComplete": true // Boolean: true if setup was confirmed, false for a blank template
}
```

**Data Types:**
*   `name`, `teeName`: string
*   `handicapIndex`, `courseRating`: number (can be float)
*   `courseHandicap`, `slopeRating`, `par`, scores, strokesReceived, netScores, points, `team1TotalScore`, `team2TotalScore`, `currentHole`: number (integer)
*   `strokeIndexes`: array of numbers (integers)
*   `players`, `holes`: array of objects
*   `course`, `points`: object
*   `isRoundSetupComplete`: boolean

**For a JSON Setup Template (`golf_setup_template.json`):**
*   `isRoundSetupComplete` is `false`.
*   `players[i].handicapIndex` can be `null`.
*   `course.slopeRating`, `course.courseRating`, `course.par` can be `null`.
*   `course.strokeIndexes` can be an array of 18 `null` values.
*   All fields in `roundData.holes` (like `scores`, `netScores`, etc.) will typically be `null` or default (e.g., points object with 0s).
*   `currentHole` is `1`.
*   `team1TotalScore` and `team2TotalScore` are `0`.

### Excel File Formats

**A. `golf_setup_template.xlsx` Structure:**
*   This file contains one sheet named "**Setup**".
*   **"Setup" Sheet Structure:**
    *   **Column A:** Contains labels for the data points (e.g., "Player A Name", "Course Name", "Hole 1 Stroke Index").
    *   **Column B:** Intended for user-entered values corresponding to the labels in Column A.
    *   **Column C (Optional in actual file, but present in downloaded template):** Provides notes or examples for the expected data format or range.
    *   **Key Sections:** The sheet is organized into:
        1.  Player Information (Player A-D Names and Handicap Indexes).
        2.  Course Information (Course Name, Tee Name/Color, Slope Rating, Course Rating, Course Par).
        3.  Hole Stroke Indexes (Hole 1 SI to Hole 18 SI).

**B. `golf_round_export_*.xlsx` (Full Round Export) Structure:**
*   This file contains three sheets: "**Setup**", "**Scores**", and "**Metadata**".
    *   **"Setup" Sheet:**
        *   Identical in structure and content to the `golf_setup_template.xlsx` "Setup" sheet, but populated with the actual data from the exported round.
    *   **"Scores" Sheet:**
        *   **Column A:** "Hole" (header), with values 1 through 18 in subsequent rows.
        *   **Columns B-E:** Player names + " Gross" as headers (e.g., if Player A's name is "John Doe", the header will be "John Doe Gross"). These columns contain the gross scores for each player for each corresponding hole. Cells will be blank if a score has not yet been entered for that hole.
    *   **"Metadata" Sheet:**
        *   **Column A:** "Key" (header).
        *   **Column B:** "Value" (header).
        *   This sheet contains key-value pairs essential for restoring the round's state:
            *   `currentHole`: The hole number that was next to be played (or 19 if the round was finished).
            *   `isRoundSetupComplete`: `TRUE` (boolean, indicating the setup was finalized).
            *   `playerAName`: Actual name of Player A.
            *   `playerBName`: Actual name of Player B.
            *   `playerCName`: Actual name of Player C.
            *   `playerDName`: Actual name of Player D.

For both JSON and Excel imports, the application uses these defined structures and performs validation against them to ensure data integrity.

## Limitations of localStorage Persistence

The automatic saving to `localStorage` is a convenience feature. It is subject to browser limitations, such as:
*   **Storage Limits:** Browsers have limits on how much data a site can store.
*   **Data Clearing:** Users can clear their browser data (cache, site data, cookies), which will erase `localStorage`.
*   **Incognito/Private Mode:** `localStorage` might not persist or work as expected in private browsing modes.
*   **No Cross-Browser/Device Sync:** Data saved in one browser or on one device is not accessible on another.

**For reliable saving and sharing, always use the "Export Round Data (.json)" feature.**

## Technology Stack

*   HTML
*   CSS
*   Vanilla JavaScript (no external libraries or frameworks)

## Deployment

This is a static web application. To deploy it:
1.  Ensure you have the three main files: `index.html`, `style.css`, and `script.js` in the same directory.
2.  (Optional) Include `golf_setup_template.json` and `golf_setup_template.xlsx` (if manually created based on the provided structure) in the same directory as ready-to-use templates.
3.  Upload these files to any static web hosting service. Examples include:
    *   GitHub Pages
    *   Netlify
    *   Vercel
    *   AWS S3 (configured for static website hosting)
    *   Firebase Hosting
    *   Any traditional web server capable of serving static files.

Simply open the `index.html` file in a web browser locally to run the application without deployment.
