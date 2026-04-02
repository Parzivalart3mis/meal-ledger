import { RecipeGrid } from '@/components/recipe-grid'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { getUserRecipes } from '@/lib/data-service'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export const metadata = {
  title: 'My Recipes - MealLedger',
  description: 'View and manage your saved recipes',
}

export default async function MyRecipesPage() {
  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
      },
    }
  )
  const { data: { session } } = await supabase.auth.getSession()

  if (!session) {
    redirect('/login')
  }

  const recipes = await getUserRecipes(session.user.id)

  return (
    <>
      <Navigation />
      <main className="flex-1 bg-[#faf9f7]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="text-3xl font-bold text-[#344e41] mb-8 font-serif">
            My Recipes
          </h1>
          {recipes.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-[#588157] text-lg">
                You haven&apos;t added any recipes yet.
              </p>
              <a
                href="/add"
                className="inline-block mt-4 text-[#8b9a7d] hover:text-[#344e41] font-medium"
              >
                Add your first recipe →
              </a>
            </div>
          ) : (
            <RecipeGrid recipes={recipes} />
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}
