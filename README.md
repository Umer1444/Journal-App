# Journal Mind

A gamified journaling application to track your thoughts and growth.

## Getting Started

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd journal-app
```

### 2. Install dependencies
**Important:** Use `--legacy-peer-deps` to avoid peer dependency conflicts.
```bash
npm install --legacy-peer-deps
```

### 3. Set up Supabase
1. Create a new project at [Supabase](https://supabase.com)
2. Go to your project dashboard and navigate to Settings > API
3. Copy your project URL and anon key

### 4. Set up environment variables
Create a `.env.local` file in the root directory with the following variables:
```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

**Important:** Replace `your_supabase_project_url_here` and `your_supabase_anon_key_here` with your actual Supabase credentials.

### 5. Run the development server
```bash
npm run dev
```

The app will be available at [http://localhost:3000](http://localhost:3000).

## Features
- Modern, responsive dashboard
- Gamified XP and badge system
- Mood and activity analytics (coming soon)
- Mobile and desktop navigation
- Theme switching (Dark, Cyberpunk, Forest)
- Framer Motion animations for premium UI
- Full-width, luxury dashboard layout

## Major UI Components
- **StatsCards**: Displays user stats (journals, streak, level, etc.)
- **RecentJournals**: Shows the latest journal entries
- **WritingPrompts**: Inspires users with writing prompts
- **AchievementsList**: Lists user achievements and badges
- **StreakCalendar**: Visualizes journaling streaks
- **theme-toggle**: Dropdown for switching between Dark, Cyberpunk, and Forest themes
- **Tabs/TabsList/TabsTrigger**: Premium tab navigation for dashboard sections
- **Framer Motion**: Smooth animations for all major sections

## Troubleshooting

### Authentication Issues
If you encounter authentication errors like "Auth session missing" or 422 errors:

1. **Check Environment Variables**: Ensure your `.env.local` file has the correct Supabase URL and anon key
2. **Verify Supabase Setup**: Make sure your Supabase project is properly configured
3. **Clear Browser Cache**: Clear your browser's local storage and cookies
4. **Check Network Tab**: Look for failed requests to Supabase in your browser's developer tools

### Dependency Issues
If you encounter dependency issues, always use:
```bash
npm install --legacy-peer-deps
```

### Common Errors
- **422 Errors**: Usually indicate missing or incorrect environment variables
- **AuthSessionMissingError**: Session management issue, try refreshing the page
- **CORS Errors**: Ensure your Supabase project's URL settings are correct

## License
MIT 