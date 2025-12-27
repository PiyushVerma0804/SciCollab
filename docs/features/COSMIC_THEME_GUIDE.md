# Cosmic Theme - Quick Reference Guide

## 🎨 Color Classes

### Cosmic Colors
```jsx
// Backgrounds
bg-cosmic-50 to bg-cosmic-950

// Text
text-cosmic-400  // Light cosmic
text-cosmic-600  // Medium cosmic

// Borders
border-cosmic-500/50  // 50% opacity
```

### Nebula Accents
```jsx
text-nebula-pink
text-nebula-purple
text-nebula-blue
text-nebula-cyan
text-nebula-orange

bg-nebula-purple/20  // With opacity
```

## 🎭 Component Classes

### Cards
```jsx
// Basic glassmorphism card
<div className="card">

// 3D hover effect card
<div className="card card-3d">

// Pure glass card
<div className="glass-card">
```

### Buttons
```jsx
// Primary cosmic button
<button className="btn btn-primary">

// Secondary glass button
<button className="btn btn-secondary">

// Danger button
<button className="btn btn-danger">
```

### Inputs
```jsx
// Cosmic themed input
<input className="input" />
```

## ✨ Animation Classes

### Entrance Animations
```jsx
className="animate-slide-up"
className="animate-slide-down"
className="animate-fade-in"
className="animate-scale-in"

// With delay
style={{ animationDelay: '0.2s' }}
```

### Continuous Animations
```jsx
className="animate-float"        // Floating motion
className="animate-glow"         // Pulsing glow
className="animate-pulse-slow"   // Slow pulse
className="animate-bounce-slow"  // Slow bounce
className="animate-gradient"     // Gradient animation
```

## 🌟 Text Effects

### Gradient Text
```jsx
// Static gradient
<h1 className="cosmic-text">

// Animated gradient
<h1 className="gradient-text-animated">

// With glow
<h1 className="gradient-text-animated glow-text">
```

## 🎯 Layout Utilities

### Cosmic Background
```jsx
<div className="cosmic-bg">
  {/* Adds starfield effect */}
</div>
```

### Floating Elements
```jsx
<div className="absolute top-20 left-10 w-32 h-32 bg-cosmic-500/20 rounded-full blur-3xl animate-float"></div>
```

## 🔮 Shadow Effects

```jsx
shadow-cosmic      // Medium cosmic glow
shadow-cosmic-lg   // Large cosmic glow
shadow-glow-sm     // Small glow
shadow-glow-md     // Medium glow
shadow-glow-lg     // Large glow
```

## 📐 Common Patterns

### Glassmorphism Card with Icon
```jsx
<div className="card card-3d">
  <div className="w-16 h-16 bg-gradient-to-br from-cosmic-500 to-cosmic-600 rounded-2xl flex items-center justify-center mb-4 shadow-cosmic">
    <Icon className="w-8 h-8 text-white" />
  </div>
  <h3 className="text-xl font-display font-bold text-white mb-3">
    Title
  </h3>
  <p className="text-white/70">
    Description
  </p>
</div>
```

### Animated List Items
```jsx
{items.map((item, index) => (
  <div 
    key={item.id}
    className="animate-fade-in"
    style={{ animationDelay: `${index * 0.1}s` }}
  >
    {/* Content */}
  </div>
))}
```

### Cosmic Button with Icon
```jsx
<button className="btn btn-primary flex items-center space-x-2 group">
  <Icon className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
  <span>Button Text</span>
</button>
```

### Loading Spinner
```jsx
<div className="w-16 h-16 border-4 border-cosmic-500 border-t-transparent rounded-full animate-spin shadow-cosmic"></div>
```

### Floating Decorative Elements
```jsx
{/* Add to page background */}
<div className="absolute top-20 left-10 w-20 h-20 bg-cosmic-500/20 rounded-full blur-2xl animate-float"></div>
<div className="absolute bottom-20 right-10 w-32 h-32 bg-nebula-purple/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }}></div>
```

## 🎨 Typography Scale

```jsx
// Display headings
className="text-4xl font-display font-bold"
className="text-5xl font-display font-bold"

// Body text
className="text-lg text-white/80"
className="text-sm text-white/70"
className="text-xs text-white/60"
```

## 🌈 Gradient Backgrounds

```jsx
// Cosmic gradient
bg-cosmic-gradient

// Nebula gradient
bg-nebula-gradient

// Space gradient
bg-space-gradient

// Custom gradient
bg-gradient-to-r from-cosmic-600 to-cosmic-500
```

## 💡 Pro Tips

1. **Stagger Animations**: Use `animationDelay` for sequential reveals
2. **Layer Opacity**: Use `/70`, `/50` suffixes for transparency
3. **Hover States**: Combine with `group` for coordinated effects
4. **Z-Index**: Use `relative z-10` for content above background
5. **Backdrop Blur**: Pair with low opacity backgrounds for glass effect

## 🚀 Quick Start Template

```jsx
import CosmicBackground from '../components/CosmicBackground';

const MyPage = () => {
  return (
    <div className="min-h-screen cosmic-bg relative overflow-hidden">
      <CosmicBackground />
      
      {/* Floating elements */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-cosmic-500/20 rounded-full blur-3xl animate-float"></div>
      
      <div className="max-w-7xl mx-auto px-4 py-8 relative z-10">
        <h1 className="text-4xl font-display font-bold gradient-text-animated glow-text mb-4">
          Page Title
        </h1>
        
        <div className="card card-3d animate-slide-up">
          {/* Content */}
        </div>
      </div>
    </div>
  );
};
```

## 📱 Responsive Considerations

```jsx
// Mobile-first approach maintained
className="text-3xl md:text-5xl"
className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
```

## ⚡ Performance Tips

1. Use CSS transforms over position changes
2. Limit backdrop-filter usage on mobile
3. Use `will-change` sparingly
4. Prefer opacity animations over color
5. Batch DOM reads/writes

---

**Remember**: The cosmic theme is all about creating depth, motion, and a sense of space. Layer effects thoughtfully and maintain consistency across the application.
