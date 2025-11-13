# CareerAura Design System Guide

Quick reference for developers working on the CareerAura platform.

---

## 🎨 Color Palette

### Primary Colors
```css
--color-primary: #6366f1        /* Indigo */
--color-secondary: #8b5cf6      /* Purple */
--color-accent: #06b6d4         /* Cyan */
```

### Semantic Colors
```css
--color-success: #10b981        /* Emerald - Positive actions */
--color-warning: #f59e0b        /* Amber - Warnings */
--color-danger: #ef4444         /* Red - Errors */
--color-info: #3b82f6           /* Blue - Information */
```

### Neutral Colors
```css
--color-text: #0f172a           /* Primary text */
--color-text-light: #475569     /* Secondary text */
--color-muted: #64748b          /* Muted text */
--color-bg-soft: #f8fafc        /* Soft background */
--color-border: #e2e8f0         /* Borders */
```

---

## 🧩 Component Classes

### Buttons
```html
<!-- Primary button with gradient -->
<button class="btn-primary">Click me</button>

<!-- Secondary button -->
<button class="btn-secondary">Secondary</button>

<!-- Accent button -->
<button class="btn-accent">Accent</button>

<!-- Success button -->
<button class="btn-success">Success</button>

<!-- Outline button -->
<button class="btn-outline">Outline</button>

<!-- Ghost button -->
<button class="btn-ghost">Ghost</button>
```

### Cards
```html
<!-- Standard card -->
<div class="card">Content</div>

<!-- Card with hover effect -->
<div class="card-hover">Content</div>

<!-- Card with gradient -->
<div class="card-gradient">Content</div>

<!-- Modern rounded card -->
<div class="bg-white rounded-2xl border border-gray-100 p-6">
  Content
</div>
```

### Badges
```html
<!-- Primary badge -->
<span class="badge-primary">Primary</span>

<!-- Success badge -->
<span class="badge-success">Success</span>

<!-- Warning badge -->
<span class="badge-warning">Warning</span>

<!-- Danger badge -->
<span class="badge-danger">Danger</span>

<!-- Info badge -->
<span class="badge-info">Info</span>
```

---

## 🎭 Gradient Utilities

### Background Gradients
```html
<!-- Primary gradient -->
<div class="gradient-bg-primary">Content</div>

<!-- Secondary gradient -->
<div class="gradient-bg-secondary">Content</div>

<!-- Accent gradient -->
<div class="gradient-bg-accent">Content</div>

<!-- Hero gradient -->
<div class="gradient-bg-hero">Content</div>
```

### Text Gradients
```html
<!-- Gradient text -->
<h1 class="gradient-text">Gradient Text</h1>
```

### Custom Gradients
```html
<!-- Module-specific gradients -->
<div class="bg-gradient-to-br from-orange-50 via-white to-primary-50">
  Resume Module Background
</div>

<div class="bg-gradient-to-br from-green-50 via-white to-primary-50">
  Jobs Module Background
</div>
```

---

## 🎨 Pattern Utilities

### Dot Pattern
```html
<div class="pattern-dots opacity-10">
  <!-- Dot pattern overlay -->
</div>
```

### Grid Pattern
```html
<div class="pattern-grid opacity-5">
  <!-- Grid pattern overlay -->
</div>
```

---

## 📐 Layout Patterns

### Module Header (Sticky)
```tsx
<div className="bg-white/80 backdrop-blur-lg border-b border-gray-200 sticky top-0 z-40">
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <div className="py-8">
      <div className="flex items-center space-x-3 mb-3">
        <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center">
          <Icon className="h-7 w-7 text-white" />
        </div>
        <h1 className="text-4xl font-extrabold gradient-text">Module Name</h1>
      </div>
      <p className="text-lg text-text-light">Module description</p>
    </div>
  </div>
</div>
```

### Tab Navigation
```tsx
<div className="flex space-x-2 overflow-x-auto pb-px">
  {tabs.map((tab) => {
    const isActive = activeTab === tab.id;
    return (
      <button
        key={tab.id}
        className={`group relative flex items-center space-x-2 px-6 py-3 rounded-t-xl font-semibold text-sm whitespace-nowrap transition-all ${
          isActive
            ? 'bg-white text-primary-600 shadow-md'
            : 'text-text-light hover:text-text hover:bg-white/50'
        }`}
      >
        <Icon className={`h-5 w-5 ${isActive ? 'text-primary-600' : ''}`} />
        <span>{tab.name}</span>
        {isActive && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-t-full"></div>
        )}
      </button>
    );
  })}
</div>
```

### Stat Card
```tsx
<div className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-lg transition-all">
  <div className="flex items-center justify-between mb-4">
    <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
      <Icon className="h-6 w-6 text-primary-600" />
    </div>
    <div className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold">
      +12%
    </div>
  </div>
  <div className="text-3xl font-extrabold text-text mb-1">1,234</div>
  <div className="text-sm text-text-light">Metric Name</div>
</div>
```

### List Item with Status
```tsx
<div className="flex items-center space-x-4 p-4 hover:bg-gray-50 rounded-xl transition-colors">
  <div className="w-12 h-12 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-xl flex items-center justify-center">
    <Icon className="h-6 w-6 text-primary-600" />
  </div>
  <div className="flex-1">
    <h4 className="text-base font-semibold text-text">Item Title</h4>
    <p className="text-sm text-text-light">Item description</p>
  </div>
  <span className="badge-success">Active</span>
</div>
```

---

## 🎯 Module-Specific Themes

### Color Assignments
```
Landing:    Primary/Secondary/Accent gradient
Dashboard:  Blue/Primary gradient
Resume:     Orange/Primary gradient
Interviews: Secondary/Accent gradient
Portfolio:  Primary/Secondary gradient
Jobs:       Green/Primary gradient
Billing:    Amber/Primary gradient
Settings:   Purple/Primary gradient
Admin:      Red/Primary gradient
```

### Page Background Pattern
```tsx
<div className="min-h-screen bg-gradient-to-br from-{color}-50 via-white to-primary-50">
  {/* Page content */}
</div>
```

---

## 📱 Responsive Breakpoints

```css
/* Tailwind breakpoints */
sm: 640px   /* Small devices */
md: 768px   /* Medium devices */
lg: 1024px  /* Large devices */
xl: 1280px  /* Extra large devices */
2xl: 1536px /* 2X large devices */
```

### Usage Example
```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
  {/* Responsive grid */}
</div>
```

---

## ✨ Animation Classes

### Fade In
```html
<div class="animate-fade-in">Content</div>
```

### Slide Up
```html
<div class="animate-slide-up">Content</div>
```

### Scale In
```html
<div class="animate-scale-in">Content</div>
```

---

## 🎨 Form Elements

### Input Field
```tsx
<input 
  type="text"
  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
  placeholder="Enter text..."
/>
```

### Select Dropdown
```tsx
<select className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent">
  <option>Option 1</option>
  <option>Option 2</option>
</select>
```

### Checkbox
```tsx
<input 
  type="checkbox"
  className="w-5 h-5 text-primary-600 rounded focus:ring-primary-500"
/>
```

### Radio Button
```tsx
<input 
  type="radio"
  className="w-4 h-4 text-primary-600 focus:ring-primary-500"
/>
```

---

## 🎯 Best Practices

### 1. Consistency
- Always use the design system classes
- Maintain consistent spacing (use Tailwind spacing scale)
- Use consistent border radius (rounded-xl, rounded-2xl)

### 2. Accessibility
- Include proper ARIA labels
- Ensure sufficient color contrast
- Make interactive elements keyboard accessible

### 3. Performance
- Use Tailwind's JIT mode for optimal bundle size
- Lazy load images and heavy components
- Minimize custom CSS

### 4. Responsive Design
- Mobile-first approach
- Test on multiple screen sizes
- Use responsive utilities (hidden, flex, grid)

### 5. Code Organization
- Group related Tailwind classes
- Use consistent ordering (layout → spacing → colors → effects)
- Extract repeated patterns into components

---

## 📚 Resources

### Documentation
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [Heroicons](https://heroicons.com/)
- [Next.js Docs](https://nextjs.org/docs)

### Tools
- [Tailwind CSS IntelliSense](https://marketplace.visualstudio.com/items?itemName=bradlc.vscode-tailwindcss)
- [Headless UI](https://headlessui.com/) - For complex components
- [Color Palette Generator](https://coolors.co/)

---

## 🚀 Quick Start

### Adding a New Page
1. Create page file in `src/pages/`
2. Use module header pattern
3. Apply module-specific gradient theme
4. Add tab navigation if needed
5. Use stat cards for metrics
6. Maintain consistent spacing and styling

### Example Template
```tsx
import React, { useState } from 'react';
import ProtectedRoute from '@/components/Auth/ProtectedRoute';
import { Icon } from '@heroicons/react/24/outline';

const NewPage: React.FC = () => {
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-primary-50">
        {/* Header */}
        <div className="bg-white/80 backdrop-blur-lg border-b border-gray-200 sticky top-0 z-40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="py-8">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-primary-500 rounded-xl flex items-center justify-center">
                  <Icon className="h-7 w-7 text-white" />
                </div>
                <h1 className="text-4xl font-extrabold gradient-text">Page Title</h1>
              </div>
              <p className="text-lg text-text-light">Page description</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Your content here */}
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default NewPage;
```

---

**Last Updated:** January 2024
**Maintained by:** CareerAura Development Team

