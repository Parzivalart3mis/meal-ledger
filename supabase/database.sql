-- Database Setup SQL for MealLedger with Authentication
-- Run this in your Supabase SQL Editor

-- 1. Enable UUID extension (if not already enabled)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Create recipes table with user_id for ownership
CREATE TABLE IF NOT EXISTS recipes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT NOT NULL,
  category TEXT[] DEFAULT '{}',
  prep_time INTEGER DEFAULT 0,
  cook_time INTEGER DEFAULT 0,
  servings INTEGER DEFAULT 1,
  image_url TEXT,
  image_source TEXT CHECK (image_source IN ('upload', 'unsplash', 'pexels')),
  image_attribution TEXT,
  video_url TEXT,
  ingredients JSONB DEFAULT '[]',
  instructions TEXT[] DEFAULT '{}',
  nutrition JSONB DEFAULT '{}',
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Enable Row Level Security (RLS)
ALTER TABLE recipes ENABLE ROW LEVEL SECURITY;

-- 4. Drop existing policies (if any)
DROP POLICY IF EXISTS "Allow anonymous read access" ON recipes;
DROP POLICY IF EXISTS "Allow authenticated insert" ON recipes;
DROP POLICY IF EXISTS "Allow owner update" ON recipes;
DROP POLICY IF EXISTS "Allow owner delete" ON recipes;

-- 5. Create RLS Policies

-- Allow anyone to read recipes (public access)
CREATE POLICY "Allow anonymous read access" ON recipes
  FOR SELECT USING (true);

-- Allow authenticated users to insert their own recipes
CREATE POLICY "Allow authenticated insert" ON recipes
  FOR INSERT TO authenticated WITH CHECK (
    user_id = auth.uid()
  );

-- Allow owners to update their own recipes
CREATE POLICY "Allow owner update" ON recipes
  FOR UPDATE TO authenticated USING (
    user_id = auth.uid()
  ) WITH CHECK (
    user_id = auth.uid()
  );

-- Allow owners to delete their own recipes
CREATE POLICY "Allow owner delete" ON recipes
  FOR DELETE TO authenticated USING (
    user_id = auth.uid()
  );

-- 6. Create updated_at trigger function (if not exists)
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- 7. Create trigger for updated_at (if not exists)
DROP TRIGGER IF EXISTS update_recipes_updated_at ON recipes;
CREATE TRIGGER update_recipes_updated_at
  BEFORE UPDATE ON recipes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 8. Enable Google OAuth in Supabase
-- Go to Authentication → Providers → Google and enable it
-- You'll need to set up OAuth credentials in Google Cloud Console
-- Callback URL: https://<your-project>.supabase.co/auth/v1/callback

-- 9. Site URL configuration
-- Go to Authentication → URL Configuration
-- Set Site URL to: http://localhost:3000 (for development)
-- Or your production domain for deployment

-- 10. Redirect URLs
-- Add these redirect URLs:
-- - http://localhost:3000/auth/callback (for local)
-- - https://yourdomain.com/auth/callback (for production)
