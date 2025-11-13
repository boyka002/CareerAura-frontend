# CareerAura Landing Page - Animation Guide

## Framer Motion Implementation Guide

This document explains all the animations used in the CareerAura landing page and how to customize them.

## Core Animation Concepts

### 1. Scroll-Based Animations

#### Hero Parallax Effect
```javascript
const { scrollYProgress } = useScroll({
  target: heroRef,
  offset: ["start start", "end start"]
});

const opacity = useTransform(scrollYProgress, [0, 1], [1, 0]);
const scale = useTransform(scrollYProgress, [0, 1], [1, 0.8]);
```

**What it does**: As you scroll down, the hero section fades out and scales down slightly, creating a depth effect.

**Customization**:
- Change `[1, 0]` to `[1, 0.5]` for less fade
- Change `[1, 0.8]` to `[1, 0.9]` for less scale

### 2. Viewport-Triggered Animations

#### Fade In Up Pattern
```javascript
const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

<motion.div
  initial="hidden"
  whileInView="visible"
  viewport={{ once: true, margin: "-100px" }}
  variants={fadeInUp}
>
```

**What it does**: Elements fade in and slide up when they enter the viewport.

**Customization**:
- Change `y: 20` to `y: 50` for more dramatic slide
- Change `margin: "-100px"` to `margin: "0px"` to trigger exactly at viewport edge
- Set `once: false` to re-trigger on every scroll

### 3. Stagger Children Animation

```javascript
const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

<motion.div variants={staggerContainer}>
  <motion.div variants={fadeInUp}>Child 1</motion.div>
  <motion.div variants={fadeInUp}>Child 2</motion.div>
  <motion.div variants={fadeInUp}>Child 3</motion.div>
</motion.div>
```

**What it does**: Children animate in sequence with 0.1s delay between each.

**Customization**:
- Change `staggerChildren: 0.1` to `0.2` for slower stagger
- Add `delayChildren: 0.5` to delay the entire sequence

## Animation Catalog

### Header Animations

#### 1. Header Slide Down
```javascript
<motion.header 
  initial={{ y: -100 }}
  animate={{ y: 0 }}
>
```
- **Duration**: Default (0.3s)
- **Effect**: Slides down from top on page load

#### 2. Logo Hover
```javascript
<motion.div 
  whileHover={{ scale: 1.1, rotate: 5 }}
>
```
- **Effect**: Scales up and rotates slightly on hover

#### 3. Button Hover
```javascript
<motion.button 
  whileHover={{ scale: 1.05 }}
  whileTap={{ scale: 0.95 }}
>
```
- **Effect**: Grows on hover, shrinks on click

### Hero Section Animations

#### 1. Testimonial Badge
```javascript
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.6 }}
>
```
- **Delay**: None
- **Duration**: 0.6s

#### 2. Main Headline
```javascript
<motion.h1
  initial={{ opacity: 0, y: 30 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.8, delay: 0.2 }}
>
```
- **Delay**: 0.2s
- **Duration**: 0.8s

#### 3. Subheading
```javascript
<motion.p
  initial={{ opacity: 0, y: 30 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.8, delay: 0.4 }}
>
```
- **Delay**: 0.4s
- **Duration**: 0.8s

#### 4. CTA Button
```javascript
<motion.div
  initial={{ opacity: 0, y: 30 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.8, delay: 0.6 }}
>
```
- **Delay**: 0.6s
- **Duration**: 0.8s

### Background Animations

#### 1. Rotating Gradient Orb
```javascript
<motion.div 
  animate={{
    scale: [1, 1.2, 1],
    rotate: [0, 90, 0],
  }}
  transition={{
    duration: 20,
    repeat: Infinity,
    ease: "linear"
  }}
>
```
- **Duration**: 20s per cycle
- **Effect**: Continuous rotation and scale pulse

#### 2. Pulsing Orb
```javascript
<motion.div 
  animate={{
    scale: [1, 1.2, 1],
    opacity: [0.3, 0.5, 0.3],
  }}
  transition={{
    duration: 8,
    repeat: Infinity,
    ease: "easeInOut"
  }}
>
```
- **Duration**: 8s per cycle
- **Effect**: Gentle pulsing effect

### Card Animations

#### 1. How It Works Cards
```javascript
<motion.div
  initial={{ opacity: 0, y: 50 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true }}
  transition={{ duration: 0.5, delay: index * 0.2 }}
>
```
- **Stagger**: 0.2s between cards
- **Effect**: Fade in and slide up

#### 2. Feature Cards
```javascript
<motion.div
  initial={{ opacity: 0, y: 50 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true }}
  transition={{ duration: 0.5, delay: index * 0.1 }}
  whileHover={{ scale: 1.02 }}
>
```
- **Stagger**: 0.1s between cards
- **Hover**: Slight scale up

#### 3. Testimonial Cards
```javascript
<motion.div
  initial={{ opacity: 0, x: -50 }}
  whileInView={{ opacity: 1, x: 0 }}
  viewport={{ once: true }}
  transition={{ duration: 0.5, delay: index * 0.1 }}
>
```
- **Effect**: Slide in from left
- **Stagger**: 0.1s between cards

#### 4. Pricing Cards
```javascript
<motion.div
  initial={{ opacity: 0, y: 50 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true }}
  transition={{ duration: 0.5, delay: index * 0.1 }}
>
```
- **Effect**: Fade in and slide up
- **Stagger**: 0.1s between cards

### Button Animations

#### 1. Primary CTA
```javascript
<motion.button
  whileHover={{ scale: 1.05 }}
  whileTap={{ scale: 0.95 }}
  className="... hover:shadow-2xl hover:shadow-emerald-500/50"
>
```
- **Hover**: Scale up + glow shadow
- **Tap**: Scale down

#### 2. Secondary Button
```javascript
<motion.button
  whileHover={{ scale: 1.02 }}
  whileTap={{ scale: 0.98 }}
>
```
- **Hover**: Subtle scale up
- **Tap**: Subtle scale down

### Footer Animations

#### Social Icons
```javascript
<motion.a 
  whileHover={{ scale: 1.1 }}
>
```
- **Effect**: Scale up on hover

## Performance Tips

### 1. Use GPU-Accelerated Properties
✅ Good: `transform`, `opacity`, `scale`, `rotate`
❌ Avoid: `width`, `height`, `top`, `left`

### 2. Optimize Viewport Detection
```javascript
viewport={{ once: true, margin: "-100px" }}
```
- `once: true` - Animate only once
- `margin: "-100px"` - Trigger before element is visible

### 3. Reduce Motion for Accessibility
```javascript
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

<motion.div
  initial={!prefersReducedMotion && { opacity: 0, y: 20 }}
  animate={!prefersReducedMotion && { opacity: 1, y: 0 }}
>
```

## Customization Examples

### Make Animations Faster
```javascript
// Change from
transition={{ duration: 0.8 }}

// To
transition={{ duration: 0.4 }}
```

### Add Bounce Effect
```javascript
transition={{ 
  duration: 0.6,
  type: "spring",
  bounce: 0.4
}}
```

### Add Delay to Entire Section
```javascript
<motion.section
  initial="hidden"
  whileInView="visible"
  viewport={{ once: true }}
  variants={{
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: 0.3,
        staggerChildren: 0.1
      }
    }
  }}
>
```

### Create Custom Easing
```javascript
transition={{
  duration: 0.8,
  ease: [0.43, 0.13, 0.23, 0.96] // Custom cubic-bezier
}}
```

## Common Issues & Solutions

### Issue: Animations are janky
**Solution**: Use `will-change` CSS property
```javascript
<motion.div style={{ willChange: 'transform' }}>
```

### Issue: Animations trigger too early/late
**Solution**: Adjust viewport margin
```javascript
viewport={{ margin: "-200px" }} // Trigger earlier
viewport={{ margin: "0px" }}    // Trigger at edge
```

### Issue: Animations don't work on mobile
**Solution**: Check if `once: true` is preventing re-triggers
```javascript
viewport={{ once: false }} // Allow re-triggering
```

## Testing Animations

1. **Scroll Performance**: Open DevTools > Performance > Record while scrolling
2. **FPS Counter**: Enable in Chrome DevTools > Rendering > FPS meter
3. **Reduced Motion**: Test with system preference enabled
4. **Mobile**: Test on actual devices, not just browser DevTools

---

**Pro Tip**: Use Chrome DevTools > Animations panel to slow down and inspect animations in detail!

