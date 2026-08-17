# Plan: AI Agent BY SGR Updates

Implement user access countdown, stylish navigation, and a new Keyword Research feature.

## User Interface & Experience
- **Access Countdown**: Add a real-time countdown timer in the `SidebarLayout` header showing remaining access time (Days, Hours, Minutes, Seconds) based on the `expires_at` field in the user's profile.
- **Stylish Sidebar**: Update `SidebarLayout.tsx` with a more modern, high-contrast look:
    - Glassmorphism effects or deeper shadows.
    - Improved active state animations and gradients.
    - Grouped navigation items.
- **Keyword Research UI**: Create `src/routes/keyword-research/index.tsx` with a clean input area and a results card that displays 20+ research-based suggestions.

## Features & Logic
- **Keyword Research API**: Add a new case to the AI generation logic in `src/lib/ai.functions.ts` to handle keyword research prompts.
- **Time Tracking**: Implement a client-side hook or component in `SidebarLayout` that fetches the `expires_at` value and updates a countdown every second.

## Database & Backend
- **History Support**: Ensure `keyword-research` generations are saved to the `generations` table with the correct type.
- **Permissions**: Verify that the new route is protected and accessible to approved users.

## Technical Details
- **AI Prompt**: `You are an SEO and Keyword Research expert. Based on the keyword "${input}", generate 20+ deeply researched, high-potential related keywords, long-tail variations, and search intent insights. Output them as a numbered list with brief explanations.`
- **Countdown Logic**: Use `date-fns` for duration calculations and `setInterval` for the tick.
- **Styling**: Enhance Tailwind classes in `SidebarLayout` for a "premium" feel (e.g., `bg-gradient-to-b`, `backdrop-blur`, `shadow-2xl`).
