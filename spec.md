# Text Analyzer

## Current State
Project currently hosts Humanize.ai (Version 6).

## Requested Changes (Diff)

### Add
- Text Analyzer tool: real-time word, sentence, paragraph, character, chars-no-spaces, and avg word length counters
- Estimated reading time display (shown when word count > 0)
- Responsive stat cards grid

### Modify
- Replace current app with the Text Analyzer

### Remove
- Humanize.ai frontend

## Implementation Plan
1. Build Text Analyzer React component with textarea and 6 stat cards
2. All analysis runs client-side on every input/paste event
3. Reading time banner shown conditionally
4. Clean, accessible UI matching the provided design (white card, dark header, blue accent)
