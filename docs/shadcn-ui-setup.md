# Shadcn/ui Configuration

## Overview

This project uses Shadcn/ui as the component library, built on top of Radix UI primitives and styled with Tailwind CSS. The configuration provides a modern, accessible, and customizable design system.

## Configuration Details

### Base Configuration (`components.json`)

- **Style**: `base-nova` - Modern, clean design system
- **Base Color**: `neutral` - Neutral gray color palette
- **CSS Variables**: Enabled for easy theme customization
- **Icon Library**: Lucide React
- **TypeScript**: Fully typed components
- **React Server Components**: Enabled (RSC)

### Theme Configuration

The theme is configured in `src/app/globals.css` with support for both light and dark modes.

#### Color Tokens

The design system uses CSS custom properties for theming:

**Light Mode Colors:**
- `--background`: oklch(1 0 0) - Pure white
- `--foreground`: oklch(0.145 0 0) - Near black
- `--primary`: oklch(0.205 0 0) - Dark gray
- `--secondary`: oklch(0.97 0 0) - Light gray
- `--muted`: oklch(0.97 0 0) - Muted background
- `--accent`: oklch(0.97 0 0) - Accent color
- `--destructive`: oklch(0.577 0.245 27.325) - Red for destructive actions
- `--border`: oklch(0.922 0 0) - Border color
- `--input`: oklch(0.922 0 0) - Input border color
- `--ring`: oklch(0.708 0 0) - Focus ring color

**Dark Mode Colors:**
- Automatically switches when `.dark` class is applied
- Inverted color scheme for optimal dark mode experience
- Maintains proper contrast ratios for accessibility

#### Border Radius

Configurable border radius system:
- `--radius`: 0.625rem (10px) - Base radius
- `--radius-sm`: 60% of base
- `--radius-md`: 80% of base
- `--radius-lg`: 100% of base (default)
- `--radius-xl`: 140% of base
- `--radius-2xl`: 180% of base
- `--radius-3xl`: 220% of base
- `--radius-4xl`: 260% of base

#### Chart Colors

Five-color palette for data visualizations:
- `--chart-1` through `--chart-5`
- Grayscale palette for consistent, professional charts

#### Sidebar Colors

Dedicated color tokens for sidebar components:
- `--sidebar`: Background color
- `--sidebar-foreground`: Text color
- `--sidebar-primary`: Primary action color
- `--sidebar-accent`: Accent color
- `--sidebar-border`: Border color
- `--sidebar-ring`: Focus ring color

## Installed Components

The following Shadcn/ui components are available:

### Layout & Structure
- **Card** - Container for content sections
- **Separator** - Visual divider between content
- **Tabs** - Tabbed interface for organizing content
- **Accordion** - Collapsible content sections

### Forms & Inputs
- **Input** - Text input field
- **Textarea** - Multi-line text input
- **Label** - Form field labels
- **Checkbox** - Checkbox input
- **Switch** - Toggle switch
- **Select** - Dropdown select menu

### Feedback & Notifications
- **Alert** - Alert messages and notifications
- **Badge** - Status indicators and labels
- **Progress** - Progress bars
- **Skeleton** - Loading placeholders
- **Tooltip** - Contextual help tooltips

### Interactive Elements
- **Button** - Action buttons with variants
- **Dialog** - Modal dialogs
- **Dropdown Menu** - Contextual menus
- **Popover** - Floating content containers
- **Table** - Data tables

### User Interface
- **Avatar** - User profile images

## Usage Examples

### Button Variants

```tsx
import { Button } from "@/components/ui/button"

// Primary button
<Button>Click me</Button>

// Secondary button
<Button variant="secondary">Secondary</Button>

// Destructive button
<Button variant="destructive">Delete</Button>

// Outline button
<Button variant="outline">Outline</Button>

// Ghost button
<Button variant="ghost">Ghost</Button>

// Link button
<Button variant="link">Link</Button>
```

### Card Component

```tsx
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"

<Card>
  <CardHeader>
    <CardTitle>Card Title</CardTitle>
    <CardDescription>Card description goes here</CardDescription>
  </CardHeader>
  <CardContent>
    <p>Card content</p>
  </CardContent>
  <CardFooter>
    <Button>Action</Button>
  </CardFooter>
</Card>
```

### Form with Validation

```tsx
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"

<form>
  <div className="space-y-2">
    <Label htmlFor="email">Email</Label>
    <Input id="email" type="email" placeholder="Enter your email" />
  </div>
  <Button type="submit">Submit</Button>
</form>
```

### Alert Messages

```tsx
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle } from "lucide-react"

<Alert>
  <AlertCircle className="h-4 w-4" />
  <AlertTitle>Heads up!</AlertTitle>
  <AlertDescription>
    You can add components to your app using the cli.
  </AlertDescription>
</Alert>

// Destructive variant
<Alert variant="destructive">
  <AlertCircle className="h-4 w-4" />
  <AlertTitle>Error</AlertTitle>
  <AlertDescription>
    Your session has expired. Please log in again.
  </AlertDescription>
</Alert>
```

### Tooltips

```tsx
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Button } from "@/components/ui/button"

<Tooltip>
  <TooltipTrigger asChild>
    <Button variant="outline">Hover me</Button>
  </TooltipTrigger>
  <TooltipContent>
    <p>Helpful tooltip text</p>
  </TooltipContent>
</Tooltip>
```

**Note:** The TooltipProvider is already configured in the app's Providers component, so tooltips work throughout the application.

### Select Dropdown

```tsx
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

<Select>
  <SelectTrigger className="w-[180px]">
    <SelectValue placeholder="Select an option" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="option1">Option 1</SelectItem>
    <SelectItem value="option2">Option 2</SelectItem>
    <SelectItem value="option3">Option 3</SelectItem>
  </SelectContent>
</Select>
```

### Progress Bar

```tsx
import { Progress } from "@/components/ui/progress"

<Progress value={33} className="w-full" />
```

### Badge

```tsx
import { Badge } from "@/components/ui/badge"

<Badge>Default</Badge>
<Badge variant="secondary">Secondary</Badge>
<Badge variant="destructive">Destructive</Badge>
<Badge variant="outline">Outline</Badge>
```

## Customization

### Adding New Components

To add more Shadcn/ui components:

```bash
npx shadcn add [component-name]
```

Example:
```bash
npx shadcn add calendar
npx shadcn add date-picker
npx shadcn add command
```

### Customizing Theme Colors

Edit `src/app/globals.css` to customize colors:

```css
:root {
  --primary: oklch(0.5 0.2 250); /* Custom blue */
  --secondary: oklch(0.7 0.15 150); /* Custom green */
  /* ... other colors */
}
```

### Customizing Border Radius

Change the base radius in `globals.css`:

```css
:root {
  --radius: 0.5rem; /* More rounded */
  /* or */
  --radius: 0.25rem; /* Less rounded */
}
```

### Dark Mode

Dark mode is automatically handled by the `.dark` class. To toggle dark mode:

```tsx
// Add this to your theme toggle component
document.documentElement.classList.toggle('dark')
```

## Accessibility

All Shadcn/ui components are built with accessibility in mind:

- **Keyboard Navigation**: Full keyboard support
- **Screen Readers**: Proper ARIA labels and roles
- **Focus Management**: Visible focus indicators
- **Color Contrast**: WCAG 2.1 AA compliant
- **Semantic HTML**: Proper HTML structure

## Best Practices

1. **Use Semantic Variants**: Choose button variants that match the action's intent
2. **Consistent Spacing**: Use Tailwind's spacing scale for consistency
3. **Accessible Labels**: Always provide labels for form inputs
4. **Loading States**: Use Skeleton components for loading states
5. **Error Handling**: Use Alert components for error messages
6. **Tooltips**: Add tooltips for icon-only buttons
7. **Responsive Design**: Test components on all screen sizes

## Resources

- [Shadcn/ui Documentation](https://ui.shadcn.com)
- [Radix UI Documentation](https://www.radix-ui.com)
- [Tailwind CSS Documentation](https://tailwindcss.com)
- [Lucide Icons](https://lucide.dev)

## Next Steps

For the Yowfencer Frontend project, consider adding these components as needed:

- **Calendar** - For date selection in reports and filters
- **Date Picker** - For date range selection
- **Command** - For command palette/search
- **Sheet** - For slide-out panels
- **Slider** - For threshold configuration
- **Radio Group** - For exclusive selections
- **Collapsible** - For expandable sections
- **Context Menu** - For right-click menus
- **Menubar** - For application menu
- **Navigation Menu** - For complex navigation
- **Scroll Area** - For custom scrollbars
- **Toggle** - For toggle buttons
- **Toggle Group** - For grouped toggles
