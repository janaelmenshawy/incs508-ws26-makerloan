
### 2026-11-28 | Claude (Anthropic) | Valen George
**Purpose:** F1 catalog module, item list and screen navigation (`M1/prototype/src/features/F1/F1Page.jsx`).
**What the AI produced:** A React component that lists all items from the shared store in a table, shows Add/Edit buttons only to the Makerspace staff role, and switches between the list, form and detail screens. It also placed the R01 and R02 badges.
**How it was verified, tested and changed:** I ran the app with `npm run dev` and checked that the 9 seed items appear. As Student there are no Add/Edit buttons; as Makerspace staff the Add item and Edit buttons appear. I did not edit `shared/`, `data/` or `App.jsx`.

### 2026-11-28 | Claude (Anthropic) | Valen George
**Purpose:** F1 Item Form for creating and editing items (R01, R03) (`M1/prototype/src/features/F1/ItemForm.jsx`).
**What the AI produced:** A form with item ID, name, category, loan type (values from `BR.BR01`), a safety-flag checkbox and a manually typed asset register number field with no sync button. It validates required fields and shows an error for a duplicate item ID (case-insensitive). It saves through `updateDemoData`.
**How it was verified, tested and changed:** I created a new item and confirmed it appears in the list. I tried the duplicate ID `ITM-001` (and lowercase) and got an error with nothing saved. I submitted with an empty name and got the required error. I edited an item and confirmed the ID is locked. I confirmed the asset register field says it is entered manually and that no sync button exists. I refreshed the page and the item persisted, and Reset demo data removed it.

### 2026-11-28 | Claude (Anthropic) | Valen George
**Purpose:** F1 Item Detail screen with condition dropdown and note (R02) (`M1/prototype/src/features/F1/ItemDetail.jsx`).
**What the AI produced:** A detail screen showing the item's fields and its status, plus a condition dropdown (Good, Damaged, Missing from `CONDITIONS`) and a free-text note that only Makerspace staff can edit.
**How it was verified, tested and changed:** As Makerspace staff I set ITM-001 to Damaged with a note, saved, and saw the status update and the Condition column change in the list. I set it back to Good. As Student I opened Details and saw no dropdown. The change persisted after a refresh and Reset demo data restored it.

### 2026-11-28 | Claude (Anthropic) | Valen George
**Purpose:** Git help (cloning, branching, commit paths, pushing) while working on F1.
**What the AI produced:** Terminal commands and explanations only. No project code.
**How it was verified, tested and changed:** I ran the commands myself and checked the results with `git status` and `git log`.