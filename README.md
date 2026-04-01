# MealLedger

A modern recipe collection and nutrition tracking application built with Next.js, TypeScript, and Supabase.

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=flat-square&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4.0-38B2AC?style=flat-square&logo=tailwind-css)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?style=flat-square&logo=supabase)

## Features

- **Recipe Management**: Create, edit, and delete recipes with detailed information
- **FDA-Style Nutrition Facts**: Comprehensive nutrition panel with 20+ nutrients
- **Dynamic Serving Adjuster**: Automatically scales ingredients and nutrition values
- **Category Filtering**: Organize recipes by multiple categories
- **Real-time Search**: Search recipes by name, ingredient, or category
- **Responsive Design**: Fully responsive from mobile to ultra-wide screens
- **Smooth Animations**: Framer Motion animations throughout
- **Video Support**: Embed YouTube/Vimeo videos for cooking tutorials
- **Supabase Integration**: PostgreSQL backend with automatic fallback to mock data

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4 + shadcn/ui components
- **Animations**: Framer Motion
- **Backend**: Supabase (PostgreSQL + Auth)
- **Icons**: Lucide React
- **Fonts**: DM Sans (body) + DM Serif (headings)

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account (for database)

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd MealLedger
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp env.example .env.local
```

Edit `.env.local` with your Supabase credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY=your_supabase_key
```

4. Set up the database:
Run this SQL in your Supabase SQL editor:

```sql
create table recipes (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  slug text unique not null,
  description text not null,
  category text[] default '{}',
  prep_time integer default 0,
  cook_time integer default 0,
  servings integer default 1,
  image_url text,
  video_url text,
  ingredients jsonb default '[]',
  instructions text[] default '{}',
  nutrition jsonb default '{}',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table recipes enable row level security;

create policy "Allow anonymous access" on recipes
  for all using (true) with check (true);
```

5. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

## Project Structure

```
MealLedger/
├── src/
│   ├── app/                 # Next.js App Router pages
│   │   ├── page.tsx         # Homepage
│   │   ├── layout.tsx       # Root layout with fonts
│   │   ├── add/             # Add recipe page
│   │   ├── edit/[id]/       # Edit recipe page
│   │   ├── recipe/[slug]/   # Recipe detail page
│   │   └── search/          # Search results page
│   │
│   ├── components/          # React components
│   │   ├── navigation.tsx   # Top navigation bar
│   │   ├── recipe-card.tsx  # Recipe grid card
│   │   ├── recipe-detail.tsx # Recipe detail view
│   │   ├── recipe-form.tsx  # Add/edit recipe form
│   │   ├── nutrition-facts.tsx # FDA nutrition panel
│   │   ├── hero-section.tsx # Homepage hero
│   │   ├── recipe-grid.tsx  # Recipe grid layout
│   │   └── footer.tsx       # Site footer
│   │
│   ├── lib/                 # Utilities & data
│   │   ├── data-service.ts  # CRUD operations (Supabase)
│   │   ├── supabase.ts      # Supabase client
│   │   ├── seed-data.ts     # Sample recipes
│   │   └── image-service.ts # Image upload handling
│   │
│   ├── types/               # TypeScript types
│   │   └── recipe.ts        # Recipe type definitions
│   │
│   └── components/ui/       # shadcn/ui components
│
├── public/                  # Static assets
├── .env.local              # Environment variables (gitignored)
├── env.example             # Environment template
├── next.config.ts          # Next.js config
├── tailwind.config.ts      # Tailwind config
└── tsconfig.json           # TypeScript config
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL | Yes |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY` | Supabase anon/public key | Yes |

## Key Features Explained

### Nutrition Facts Panel
The app displays FDA-style nutrition facts with:
- 20+ tracked nutrients (calories, fats, carbs, protein, vitamins, minerals)
- Automatic scaling based on serving size adjustments
- Percent daily values based on 2000 calorie diet

### Mock Data Fallback
If Supabase is not configured, the app automatically falls back to in-memory mock data with 6 sample recipes. This allows development without a database connection.

### Image Handling
- Supports external image URLs (Unsplash, etc.)
- Configured for Supabase Storage (future enhancement)
- Stock image API fallback (placeholder for Unsplash/Pexels integration)

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Connect to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Other Platforms

Build the app:
```bash
npm run build
```

The `dist` folder will contain the static export (if configured) or server build.

## Database Schema

### recipes table

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| name | text | Recipe name |
| slug | text | URL-friendly unique identifier |
| description | text | Recipe description |
| category | text[] | Array of categories |
| prep_time | integer | Preparation time in minutes |
| cook_time | integer | Cooking time in minutes |
| servings | integer | Number of servings |
| image_url | text | Recipe image URL |
| video_url | text | Embedded video URL |
| ingredients | jsonb | Array of ingredient objects |
| instructions | text[] | Array of instruction steps |
| nutrition | jsonb | Nutrition facts object |
| created_at | timestamptz | Creation timestamp |
| updated_at | timestamptz | Last update timestamp |

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Support

For issues or questions, please open an issue on GitHub.
