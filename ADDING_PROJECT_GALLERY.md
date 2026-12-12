# Adding a Project Gallery from Stitch Export

This guide explains how to add a new project gallery to the portfolio using screen exports from Stitch.

## Prerequisites

- Stitch export folder named `stitch_splash_screen/` in the project root
- Each screen should be in its own subfolder with a `screen.png` file

## Expected Folder Structure

```
stitch_splash_screen/
├── screen_name_1/
│   ├── screen.png
│   └── code.html (optional, not used)
├── screen_name_2/
│   └── screen.png
└── ...
```

## Step-by-Step Process

### 1. Create the Project Folder in Public

```bash
mkdir -p public/projects/your-project-name
```

### 2. Copy and Rename Images

Copy each `screen.png` to the public folder with a URL-friendly name based on the folder name:

```bash
# Example mappings:
cp "stitch_splash_screen/splash_screen/screen.png" "public/projects/your-project-name/splash-screen.png"
cp "stitch_splash_screen/home_feed/screen.png" "public/projects/your-project-name/home-feed.png"
cp "stitch_splash_screen/sign_in_/_create_account/screen.png" "public/projects/your-project-name/sign-in.png"
```

**Naming conventions:**
- Replace spaces and underscores with hyphens
- Remove special characters (`:`, `&`, `/`, parentheses)
- Use lowercase
- Keep names descriptive but concise

### 3. Add Project to ProjectsSection.tsx

Edit `src/components/common/ProjectsSection.tsx` and add a new entry to the `projects` array:

**Gallery only (no external link):**
```typescript
{
  title: "Your Project Name",
  description: "A brief description of the project and its key features.",
  type: "mobile", // or "web"
  image: "/projects/your-project-name/splash-screen.png", // Card preview image
  tags: ["React Native", "Mobile", "iOS", "Android"],
  featured: true,
  gallery: [
    { src: "/projects/your-project-name/splash-screen.png", title: "Splash Screen" },
    { src: "/projects/your-project-name/home-feed.png", title: "Home Feed" },
    { src: "/projects/your-project-name/sign-in.png", title: "Sign In" },
    // Add all screens in the order you want them displayed
  ],
}
```

**Gallery + External URL (both buttons):**
```typescript
{
  title: "Your Project Name",
  description: "A brief description of the project and its key features.",
  type: "web",
  url: "https://your-project-url.com/",  // External link
  image: "/projects/your-project-name/dashboard.png",
  tags: ["React", "TypeScript", "Web App"],
  featured: true,
  gallery: [
    { src: "/projects/your-project-name/login.png", title: "Login Page" },
    { src: "/projects/your-project-name/dashboard.png", title: "Dashboard" },
    // Add all screens
  ],
}
```

When both `url` and `gallery` are provided, the card will show two buttons: "View Gallery" and "View Project".

### 4. Verify

```bash
npm run build
npm run dev
```

Visit the Projects section and click on the new card to test the gallery.

## Gallery Features

- **Keyboard navigation:** Left/Right arrows, Escape to close
- **Click navigation:** Arrow buttons on sides, thumbnail strip at bottom
- **Responsive:** Works on mobile and desktop
- **Image counter:** Shows current position (e.g., "3 / 10")

## Common Screen Name Mappings

| Stitch Folder Name | Suggested File Name |
|-------------------|---------------------|
| `splash_screen` | `splash-screen.png` |
| `home_feed` | `home-feed.png` |
| `sign_in_/_create_account` | `sign-in.png` |
| `onboarding:_creator_content` | `onboarding-creator.png` |
| `onboarding:_exclusive_recipes` | `onboarding-recipes.png` |
| `onboarding:_offline_access` | `onboarding-offline.png` |
| `recipe_detail` | `recipe-detail.png` |
| `cooking_mode_(offline)` | `cooking-mode.png` |
| `search_&_filters` | `search-filters.png` |
| `downloads_/_offline_library` | `downloads-library.png` |

## Cleanup

After adding the project, you can remove the source folder:

```bash
rm -rf stitch_splash_screen/
```
