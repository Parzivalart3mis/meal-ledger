import { Metadata } from 'next'
import Link from 'next/link'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { RecipeGrid } from '@/components/recipe-grid'
import { searchRecipes } from '@/lib/data-service'
import { Button } from '@/components/ui/button'
import { SearchX, ArrowLeft } from 'lucide-react'

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>
}

export async function generateMetadata({ searchParams }: SearchPageProps): Promise<Metadata> {
  const { q } = await searchParams
  return {
    title: q ? `Search: ${q} | CookBase` : 'Search Recipes | CookBase',
    description: 'Search our collection of delicious recipes with full nutrition facts.',
  }
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q } = await searchParams
  const query = q || ''
  
  const recipes = query ? await searchRecipes(query) : []

  return (
    <>
      <Navigation showSearch={true} />
      <main className="flex-1">
        {/* Header */}
        <div className="bg-white border-b border-[#e8e4df]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
            <Link href="/">
              <Button variant="ghost" size="sm" className="gap-2 mb-4">
                <ArrowLeft className="h-4 w-4" />
                Back to Home
              </Button>
            </Link>
            <h1 className="font-[family-name:var(--font-dm-serif)] text-3xl md:text-4xl font-bold text-[#2d2a26]">
              {query ? `Search Results for "${query}"` : 'Search Recipes'}
            </h1>
            {query && (
              <p className="text-[#8b8680] mt-2">
                Found {recipes.length} {recipes.length === 1 ? 'recipe' : 'recipes'}
              </p>
            )}
          </div>
        </div>

        {/* Results */}
        <div className="py-8">
          {query ? (
            recipes.length > 0 ? (
              <RecipeGrid 
                recipes={recipes} 
                columns={3}
              />
            ) : (
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#f0ebe3] mb-6">
                    <SearchX className="h-10 w-10 text-[#8b8680]" />
                  </div>
                  <h2 className="font-[family-name:var(--font-dm-serif)] text-2xl font-bold text-[#2d2a26] mb-2">
                    No recipes found
                  </h2>
                  <p className="text-[#8b8680] max-w-md mb-6">
                    We could not find any recipes matching &quot;{query}&quot;. Try a different search term or browse all recipes.
                  </p>
                  <Link href="/">
                    <Button className="bg-[#8b9a7d] hover:bg-[#7a896c] text-white">
                      Browse All Recipes
                    </Button>
                  </Link>
                </div>
              </div>
            )
          ) : (
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#f0ebe3] mb-6">
                  <SearchX className="h-10 w-10 text-[#8b8680]" />
                </div>
                <h2 className="font-[family-name:var(--font-dm-serif)] text-2xl font-bold text-[#2d2a26] mb-2">
                  Start your search
                </h2>
                <p className="text-[#8b8680] max-w-md">
                  Enter a recipe name, ingredient, or category in the search bar above to find delicious recipes.
                </p>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}
