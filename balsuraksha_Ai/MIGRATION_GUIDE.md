# 🔄 Color System Migration Guide

**For Developers Migrating from Google Palette to Balsuraksha_Ai Palette**

---

## Quick Find & Replace

If you have old code with Google colours, use this guide to update:

### Find & Replace Table
| Component | Old Colour | New Colour | What Changed |
|---|---|---|---|
| **Primary Button** | `#4285F4` | `#3D52A0` | Google Blue → Darker Blue |
| **Button Hover** | `#1967D2` | `#7091E6` | Dark Google → Soft Blue |
| **Button Active** | `#1557B0` | `#293D77` | Darkest Google → Dark Blue |
| **Success Color** | `#34A853` | `#3D52A0` | Green → Blue (consistency) |
| **Main Background** | `#F8F9FA` | `#EDE8F5` | Light Grey → Light Purple-Blue |
| **Card Background** | `#FFFFFF` | `#FFFFFF` | White (unchanged) |
| **Input Border** | `#E0E0E0` | `#ADBBDA` | Light Grey → Light Blue |
| **Input Focus** | `rgba(66,133,244,0.1)` | `rgba(61,82,160,0.12)` | Google → New Primary |
| **Card Border** | `#E0E0E0` | `#ADBBDA` | Light Grey → Light Blue |
| **Card Shadow** | `rgba(32,33,36,0.1)` | `rgba(61,82,160,0.08)` | Grey → Blue shadow |
| **Select SVG Icon** | `%234285F4` | `%233D52A0` | Google Blue → Primary Dark |
| **Error Red** | `#EA4335` | `#EA4335` | (unchanged) |
| **Text Primary** | `#202124` | `#202124` | (unchanged) |
| **Text Secondary** | `#5F6368` | `#5F6368` | (unchanged) |

---

## Before & After Examples

### Example 1: Button
```css
/* BEFORE (Google Palette) */
.button {
  background: #4285F4;
  color: white;
  border-radius: 8px;
}
.button:hover {
  background: #1967D2;
  box-shadow: 0 2px 4px rgba(66, 133, 244, 0.3);
}

/* AFTER (Balsuraksha_Ai Palette) */
.button {
  background: var(--color-primary);  /* #3D52A0 */
  color: white;
  border-radius: 8px;
}
.button:hover {
  background: var(--color-secondary);  /* #7091E6 */
  box-shadow: 0 2px 4px rgba(61, 82, 160, 0.3);
}
```

### Example 2: Input Field
```css
/* BEFORE (Google Palette) */
.input {
  border: 1px solid #E0E0E0;
  background: #FFFFFF;
}
.input:focus {
  border-color: #4285F4;
  box-shadow: 0 0 0 3px rgba(66, 133, 244, 0.1);
}

/* AFTER (Balsuraksha_Ai Palette) */
.input {
  border: 1px solid var(--color-neutral);  /* #ADBBDA */
  background: var(--color-bg-card);  /* #FFFFFF */
}
.input:focus {
  border-color: var(--color-primary);  /* #3D52A0 */
  box-shadow: 0 0 0 3px rgba(61, 82, 160, 0.12);
}
```

### Example 3: Card
```css
/* BEFORE (Google Palette) */
.card {
  background: #FFFFFF;
  border: 1px solid #E0E0E0;
  box-shadow: 0 2px 8px rgba(32, 33, 36, 0.1);
}

/* AFTER (Balsuraksha_Ai Palette) */
.card {
  background: var(--color-bg-card);  /* #FFFFFF */
  border: 1px solid var(--color-neutral);  /* #ADBBDA */
  box-shadow: 0 2px 8px rgba(61, 82, 160, 0.08);
}
```

### Example 4: Info Panel
```css
/* BEFORE (Google Palette) */
.info-panel {
  background: linear-gradient(135deg, #F8F9FA 0%, #E8EAED 100%);
  color: #202124;
}

/* AFTER (Balsuraksha_Ai Palette) */
.info-panel {
  background: linear-gradient(135deg, #3D52A0 0%, #7091E6 100%);
  color: #FFFFFF;
}
```

---

## CSS Variable Reference

### Always use these variables:
```css
:root {
  /* PRIMARY PALETTE */
  --color-primary: #3D52A0;           /* Primary Dark Blue */
  --color-secondary: #7091E6;         /* Primary Soft Blue */
  --color-muted: #8697C4;             /* Muted Blue */
  --color-neutral: #ADBBDA;           /* Soft Neutral Blue */
  --color-bg-main: #EDE8F5;           /* Background Light */
  --color-bg-card: #FFFFFF;           /* Card White */
  
  /* SECONDARY COLORS */
  --color-success: #3D52A0;           /* Success - uses primary */
  --color-error: #EA4335;             /* Error Red */
  --color-text-primary: #202124;      /* Dark Text */
  --color-text-secondary: #5F6368;    /* Secondary Text */
  --color-border: #ADBBDA;            /* Borders (uses neutral) */
}
```

---

## Common Mistakes to Avoid

### ❌ WRONG: Hardcoding old Google colours
```css
.button {
  background: #4285F4;  /* This is Google Blue! Don't use! */
}
```

### ✅ CORRECT: Using new variables
```css
.button {
  background: var(--color-primary);  /* Uses #3D52A0 */
}
```

### ❌ WRONG: Using old rgba values
```css
.input:focus {
  box-shadow: 0 0 0 3px rgba(66, 133, 244, 0.1);  /* Google colour! */
}
```

### ✅ CORRECT: Using new rgba values
```css
.input:focus {
  box-shadow: 0 0 0 3px rgba(61, 82, 160, 0.12);  /* New primary! */
}
```

### ❌ WRONG: Inline styles with colors
```jsx
<div style={{ color: '#4285F4' }}>Text</div>
```

### ✅ CORRECT: Using class names with CSS variables
```jsx
<div className="primary-text">Text</div>
```
```css
.primary-text {
  color: var(--color-primary);
}
```

---

## Colour Psychology: Why These Changes

### Google Blue (#4285F4) → Primary Dark Blue (#3D52A0)
- **Why:** Government-grade systems use deeper, more institutional blues
- **Effect:** More professional, trustworthy, serious appearance
- **Use Case:** Perfect for child safety/government infant health platform

### Light Grey (#F8F9FA) → Light Purple-Blue (#EDE8F5)
- **Why:** Softer, more welcoming background while maintaining professionalism
- **Effect:** Less clinical feeling, more approachable for rural health workers
- **Use Case:** Better for inclusive, government health initiative

### Light Grey (#E0E0E0) → Soft Neutral Blue (#ADBBDA)
- **Why:** Borders now match the colour system instead of being neutral grey
- **Effect:** More cohesive visual design, better colour harmony
- **Use Case:** Every element reinforces the branded colour palette

---

## Testing Colours in Development

### Verify Colours Visually
```bash
npm run dev
# Open http://localhost:3000/
# Check all buttons, inputs, cards display correct colours
```

### Verify Contrast Ratios
Use any WCAG contrast checker:
- Text on background
- Button text
- Placeholder text
- Link text

All should meet 4.5:1 minimum (AA standard)

### Verify CSS Variables Work
Open browser DevTools (F12):
```javascript
// In Console:
getComputedStyle(document.documentElement).getPropertyValue('--color-primary')
// Should return: " #3D52A0"
```

---

## Rollback Instructions (if needed)

If you need to revert to Google colours (not recommended):

1. Open `frontend/src/styles.css`
2. Find the `:root` block at the top
3. Change back:
   ```css
   --color-primary: #4285F4;     /* Google Blue */
   --color-bg-main: #F8F9FA;     /* Google Light */
   --color-border: #E0E0E0;      /* Google Border */
   ```
4. Update gradients: `linear-gradient(135deg, #F8F9FA 0%, #E8EAED 100%)`
5. Run `npm run build`

**Note:** Rollback not recommended. New colours are part of official brand identity.

---

## Questions?

1. **Where are colours defined?**
   - `frontend/src/styles.css` - Line 8-25 (`:root` block)

2. **Can I use a different blue?**
   - No. These 5 colours are the official, mandatory palette.

3. **What if my component needs a different colour?**
   - First check if existing colours work for your use case.
   - If truly needed, edit `:root` in styles.css and update this guide.

4. **How do I test colour changes?**
   - Run `npm run dev`, check http://localhost:3000/
   - Run `npm run build` to verify no errors.

5. **Do I need to update old code?**
   - Only if you're touching existing component CSS.
   - New code should always use variables.

---

## Migration Checklist

When updating components to new colour system:

- [ ] Replace all hardcoded hex codes with variables
- [ ] Update rgba values to match new primary (#3D52A0)
- [ ] Change button hover colours to #7091E6
- [ ] Update border colours to #ADBBDA
- [ ] Update background to #EDE8F5 where appropriate
- [ ] Update shadows to use new rgb values
- [ ] Test contrast ratios with new colours
- [ ] Test focus indicators are visible
- [ ] Run `npm run build` to verify
- [ ] Test in dev server at http://localhost:3000/

---

## Summary

The change from Google's palette to Balsuraksha_Ai's official palette is **mandatory and permanent**. All new code must use the new colours, and old code should be updated as components are touched.

**Key point:** Always use CSS variables. Never hardcode colours. This ensures consistency and makes future updates easy.

---

**Version:** 1.0  
**Last Updated:** February 25, 2026  
**Status:** ✅ Active & Enforced
