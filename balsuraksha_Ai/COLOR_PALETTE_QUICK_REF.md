# 🎨 Balsuraksha_Ai Color Palette - Quick Reference

## Official Colours (Copy-Paste Ready)

```
PRIMARY DARK BLUE:     #3D52A0
PRIMARY SOFT BLUE:     #7091E6
MUTED BLUE:            #8697C4
SOFT NEUTRAL BLUE:     #ADBBDA
BACKGROUND LIGHT:      #EDE8F5
CARD WHITE:            #FFFFFF
TEXT PRIMARY:          #202124
TEXT SECONDARY:        #5F6368
ERROR RED:             #EA4335
```

## CSS Quick Usage

```css
:root {
  --color-primary: #3D52A0;
  --color-secondary: #7091E6;
  --color-muted: #8697C4;
  --color-neutral: #ADBBDA;
  --color-bg-main: #EDE8F5;
  --color-bg-card: #FFFFFF;
  --color-text-primary: #202124;
  --color-text-secondary: #5F6368;
  --color-error: #EA4335;
  --color-border: #ADBBDA;
}
```

## Component Colours (Most Common)

| Component | Colour | Code |
|---|---|---|
| **Buttons** | Primary Dark Blue | `#3D52A0` |
| **Button Hover** | Primary Soft Blue | `#7091E6` |
| **Input Border** | Soft Neutral | `#ADBBDA` |
| **Input Focus** | Primary Dark Blue | `#3D52A0` |
| **Headings** | Primary Dark Blue | `#3D52A0` |
| **Body Text** | Text Primary | `#202124` |
| **Cards** | Card White | `#FFFFFF` |
| **Card Border** | Soft Neutral | `#ADBBDA` |
| **Background** | Background Light | `#EDE8F5` |
| **Errors** | Error Red | `#EA4335` |
| **Disabled** | Muted Blue | `#8697C4` |

## NEVER Use (Old System - REMOVED)

```
❌ #4285F4  (Google Blue)
❌ #34A853  (Google Green)
❌ #F8F9FA  (Google Light BG)
❌ #E0E0E0  (Google Border)
```

## Common Element Styling

### Button
```css
.button {
  background: #3D52A0;
  color: white;
  border-radius: 8px;
}
.button:hover {
  background: #7091E6;
}
```

### Input
```css
.input {
  border: 1px solid #ADBBDA;
  background: #FFFFFF;
}
.input:focus {
  border-color: #3D52A0;
  box-shadow: 0 0 0 3px rgba(61, 82, 160, 0.12);
}
```

### Card
```css
.card {
  background: #FFFFFF;
  border: 1px solid #ADBBDA;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(61, 82, 160, 0.08);
}
```

### Left Panel (Gradient)
```css
.info-panel {
  background: linear-gradient(135deg, #3D52A0 0%, #7091E6 100%);
  color: #FFFFFF;
}
```

---

**Status:** ✅ Active & Enforced  
**Last Updated:** February 25, 2026  
**Scope:** All pages, current and future
