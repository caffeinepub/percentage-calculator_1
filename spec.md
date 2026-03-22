# Text Analyzer (Urdu)

## Current State
A Text Analyzer app (English) is deployed that counts words, sentences, paragraphs, characters (with/without spaces), average word length, and estimates reading time.

## Requested Changes (Diff)

### Add
- Full RTL (right-to-left) layout for Urdu language
- Urdu font support: 'Jameel Noori Nastaleeq', 'Noto Nastaliq Urdu'
- Urdu UI labels: الفاظ, جملے, پیرا گراف, حروف, اوسط الفاظ کی لمبائی
- Urdu sentence detection using Urdu punctuation (۔؟!)
- Urdu word counting using Unicode range \u0600-\u06FF
- Reading time at 150 words/min (Urdu reading speed)
- lang="ur" dir="rtl" on html element

### Modify
- Replace all English UI text with Urdu
- textarea direction set to rtl, larger font size (1.2rem) for Urdu script
- characterCount bug fix: both characterCount and characterNoSpaces were assigned to characterNoSpacesEl; fix to show characterCount separately

### Remove
- English labels and English-only word splitting logic

## Implementation Plan
1. Build Urdu RTL Text Analyzer as a React component
2. Apply RTL styles, Urdu font loading via Google Fonts or system fonts
3. Implement Urdu-specific text analysis logic
4. Fix the characterCount display bug from original HTML
