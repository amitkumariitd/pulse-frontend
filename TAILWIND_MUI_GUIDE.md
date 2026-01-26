# Tailwind CSS v4 + Material-UI Integration Guide

## ✅ Setup Complete!

Your project now has **Tailwind CSS v4** integrated with **Material-UI** using CSS Layers.

---

## 🎨 How to Use

### **1. Basic Tailwind Classes**
Use standard Tailwind utility classes on any element:

```tsx
<Box className="flex gap-4 p-6 bg-gray-50 rounded-lg">
  <Typography className="text-lg font-bold">Hello World</Typography>
</Box>
```

### **2. MUI Theme Colors in Tailwind**
Use MUI theme colors with Tailwind classes:

```tsx
// MUI primary color
<Typography className="text-primary">Primary Text</Typography>

// MUI error color
<Alert className="bg-error text-white">Error Alert</Alert>

// MUI background colors
<Paper className="bg-background-paper p-4">Content</Paper>
```

### **3. MUI Typography Utilities**
Use MUI typography styles:

```tsx
<h1 className="typography-h1">Heading 1</h1>
<h2 className="typography-h2">Heading 2</h2>
<p className="typography-body1">Body text</p>
```

### **4. MUI Shadows (Elevation)**
Use MUI elevation shadows:

```tsx
<Card className="elevation-4">Card with elevation 4</Card>
<Paper className="shadow-8">Paper with shadow 8</Paper>
```

### **5. Mixing MUI sx prop with Tailwind**
You can use both together:

```tsx
<Button 
  variant="contained" 
  className="mt-4 shadow-2"
  sx={{ borderRadius: 2 }}
>
  Submit
</Button>
```

### **6. Styling MUI Component Slots**
Use `slotProps` to apply Tailwind to interior elements:

```tsx
<TextField
  label="Name"
  className="mb-4"
  slotProps={{
    input: {
      className: "bg-gray-50 rounded-md"
    },
    inputLabel: {
      className: "text-primary"
    }
  }}
/>
```

---

## 🎨 Available MUI Theme Tokens

### **Colors**
- `text-primary` - MUI primary color
- `text-secondary` - MUI secondary color
- `text-error` - MUI error color
- `text-success` - MUI success color
- `text-warning` - MUI warning color
- `text-info` - MUI info color
- `text-text-primary` - Primary text color
- `text-text-secondary` - Secondary text color
- `bg-background-default` - Default background
- `bg-background-paper` - Paper background
- `text-gray-{50-900}` - MUI gray scale

### **Typography**
- `typography-h1` through `typography-h6`
- `typography-subtitle1`, `typography-subtitle2`
- `typography-body1`, `typography-body2`
- `typography-button`
- `typography-caption`
- `typography-overline`

### **Shadows**
- `shadow-1` through `shadow-24` - MUI elevation shadows
- `elevation-1` through `elevation-24` - MUI elevation (shadow + overlay)

### **Opacity**
- `opacity-hover` - MUI hover opacity
- `opacity-selected` - MUI selected opacity
- `opacity-disabled` - MUI disabled opacity
- `opacity-focus` - MUI focus opacity

---

## 📝 Examples

### **Example 1: Card with Tailwind + MUI**
```tsx
<Card className="p-6 shadow-4 hover:shadow-8 transition-shadow">
  <Typography variant="h5" className="text-primary mb-4">
    Card Title
  </Typography>
  <Typography className="text-text-secondary mb-4">
    Card description goes here
  </Typography>
  <Button variant="contained" className="mt-2">
    Action
  </Button>
</Card>
```

### **Example 2: Form with Tailwind Layout**
```tsx
<Box className="flex flex-col gap-4 p-6 bg-background-paper rounded-lg shadow-2">
  <TextField label="Name" className="w-full" />
  <TextField label="Email" className="w-full" />
  <Button variant="contained" className="self-end">
    Submit
  </Button>
</Box>
```

### **Example 3: Responsive Grid**
```tsx
<Box className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  <Card className="p-4 shadow-2">Card 1</Card>
  <Card className="p-4 shadow-2">Card 2</Card>
  <Card className="p-4 shadow-2">Card 3</Card>
</Box>
```

---

## 🔧 VS Code IntelliSense

IntelliSense is configured to work with:
- ✅ Standard `className` prop
- ✅ MUI `slotProps.{slot}.className`

Just start typing and you'll see autocomplete suggestions!

---

## 📚 Resources

- [Tailwind CSS v4 Docs](https://tailwindcss.com/docs)
- [Material-UI Docs](https://mui.com/material-ui/)
- [MUI + Tailwind Integration](https://mui.com/material-ui/integrations/tailwindcss/tailwindcss-v4/)

---

## 🎯 Best Practices

1. **Use Tailwind for layout** (flex, grid, spacing, sizing)
2. **Use MUI for components** (Button, TextField, Card, etc.)
3. **Use MUI theme colors** via Tailwind classes for consistency
4. **Prefer Tailwind classes** over `sx` prop for simple styling
5. **Use `sx` prop** for complex/dynamic styles or MUI-specific tokens

---

Happy coding! 🚀

