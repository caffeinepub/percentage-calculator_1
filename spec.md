# Percentage Calculator

## Current State
New project with empty backend actor and default frontend scaffolding.

## Requested Changes (Diff)

### Add
- Backend: persistent storage of calculation history (last 10 entries), with query/update methods to add and retrieve history records
- Frontend: Two calculator cards side-by-side
  - Card 1: "What is X% of Y?" — takes percentage + total, computes result
  - Card 2: "X is what % of Y?" — takes part + whole, computes percentage
  - Each card: Calculate button, result display box
- Calculation History section below the cards showing last 10 entries with timestamps, sorted newest first
- Toast notifications for success (result computed) and error (invalid input) states
- Responsive layout, works on mobile

### Modify
- Backend main.mo: implement history storage and API
- Frontend App.tsx: full UI replacement with the calculator design

### Remove
- Default scaffolded placeholder content

## Implementation Plan
1. Generate Motoko backend with:
   - HistoryEntry type: id, calcType ("percentOf" | "whatPercent"), expression string, result float, timestamp nanoseconds
   - addHistory(entry) update call
   - getHistory() query returning last 10 sorted newest first
   - clearHistory() update call
2. Frontend:
   - Purple gradient background (#2b1b55 → #4a2b84 → #b79cff)
   - Two glassmorphism calculator cards side by side
   - Card inputs with segment style (label + number field)
   - Full-width blue Calculate buttons (#4361ee)
   - Result display area per card
   - Calculation History table below
   - Toast notifications (shadcn/ui)
   - Fade-in + slide-up animation on load
   - Hover lift on cards and buttons
   - Fully responsive (stack cards on mobile)
