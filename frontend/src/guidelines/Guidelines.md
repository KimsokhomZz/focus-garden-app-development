# Focus Garden Design System Guidelines

## Core Principles
* **Mobile-First**: Always design for mobile first, then enhance for larger screens
* **Clean & Outline-Free**: No visual focus outlines or click indicators - rely on subtle background changes and animations
* **Accessible by Design**: Maintain full keyboard navigation and screen reader support despite clean visual design
* **Responsive Touch Targets**: Minimum 44px touch targets on mobile for all interactive elements
* **Premium Dark Mode**: Sophisticated glassmorphism effects with Material Design elevation system

## Color System
* **Primary**: #2BD89A (Mint Green) - Light mode | #4AEDC4 (Brighter Mint) - Dark mode
* **Secondary**: #8C7BFF (Lavender Purple) - Light mode | #A18AFF (Enhanced Lavender) - Dark mode  
* **Accent**: #8FD694 (Leaf Green) - Light mode | #6EE7B7 (Enhanced Leaf Green) - Dark mode
* **Background**: #F7F3EC (Sand Beige) - Light mode | #121212 (Material Dark) - Dark mode

## Typography
* **Never override** font-size, font-weight, or line-height with Tailwind classes unless explicitly requested
* Use semantic HTML elements (h1, h2, p, button) to inherit proper typography from globals.css
* **Font Weights**: Medium (500) for headings/buttons, Normal (400) for body text
* **Responsive Scaling**: Automatic scaling with large-text accessibility mode

## Interactive Elements

### Buttons
* **Clean Design**: No visible focus rings or outlines
* **Subtle Feedback**: Background color changes on focus for keyboard users
* **Touch Targets**: Minimum 44px height/width on mobile
* **Premium Effects**: Glassmorphism and elevation in dark mode
* **Accessibility**: Full keyboard navigation with screen reader support

### Form Fields  
* **Enhanced Styling**: Use `.enhanced-input` class for consistent styling
* **Responsive**: 16px font-size on mobile to prevent iOS zoom
* **Focus States**: Subtle glow effects instead of harsh outlines
* **Placeholder Support**: Proper contrast in both light and dark modes

### Navigation
* **Mobile Bottom Bar**: Hidden on desktop, prominent on mobile
* **Desktop Sidebar**: Fixed sidebar with glassmorphism effects
* **Icon Consistency**: Use Lucide React icons exclusively
* **Badge System**: Subtle notification indicators (hidden on mobile navigation)

## Responsive Breakpoints
* **Mobile**: < 640px (primary focus)
* **Tablet**: 640px - 1024px
* **Desktop**: > 1024px
* **Touch Devices**: Special handling for hover:none and pointer:coarse

## Accessibility Requirements
* **Keyboard Navigation**: Full tab navigation without visible focus rings
* **Screen Reader**: Comprehensive ARIA labels and live regions
* **High Contrast**: Automatic detection and enhanced contrast mode
* **Reduced Motion**: Respect prefers-reduced-motion with static alternatives
* **Touch Accessibility**: 44px minimum touch targets on mobile

## Animation System
* **Subtle & Premium**: Glassmorphism, elevation changes, gentle scaling
* **Progress Cat**: Mood-based animations (wiggle, sway, celebrate, etc.)
* **Respect Preferences**: Full reduced-motion support
* **Performance**: Use transform and opacity for smooth animations

## Dark Mode
* **Material Design**: Follow Material Design dark theme guidelines  
* **Glassmorphism**: Transparency, blur effects, and elevation system
* **Enhanced Colors**: Brighter, more saturated colors for dark backgrounds
* **Premium Effects**: Subtle gradients and glow effects throughout

## Component Structure
* **ShadCN UI**: Use provided components from /components/ui/ 
* **Custom Components**: Place in /components/ directory
* **Separation**: Keep business logic in contexts, UI logic in components
* **Reusability**: Create reusable components for common patterns

## Performance Guidelines
* **Lazy Loading**: Load components only when needed
* **Optimized Images**: Use ImageWithFallback component for all images
* **Minimal Bundle**: Avoid large external dependencies
* **Smooth Interactions**: 60fps animations with hardware acceleration

## Code Quality
* **TypeScript**: Full type safety throughout
* **Clean Code**: Descriptive variable names and clear component structure
* **Consistent Patterns**: Follow established patterns in existing codebase
* **Documentation**: Clear prop interfaces and component documentation