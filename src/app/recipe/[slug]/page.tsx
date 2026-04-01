import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { RecipeDetail } from '@/components/recipe-detail'
import { getRecipeBySlug, deleteRecipe } from '@/lib/data-service'
import { toast } from 'sonner'

interface RecipePageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: RecipePageProps): Promise<Metadata> {
  const { slug } = await params
  const recipe = await getRecipeBySlug(slug)
  
  if (!recipe) {
    return {
      title: 'Recipe Not Found',
    }
  }

  return {
    title: `${recipe.name} | CookBase`,
    description: recipe.description,
    openGraph: {
      title: recipe.name,
      description: recipe.description,
      images: recipe.image_url ? [recipe.image_url] : [],
    },
  }
}

export default async function RecipePage({ params }: RecipePageProps) {
  const { slug } = await params
  const recipe = await getRecipeBySlug(slug)

  if (!recipe) {
    notFound()
  }

  async function handleDelete() {
    'use server'
    await deleteRecipe(recipe!.id as string)
  }

  return (
    <>
      <Navigation showSearch={false} />
      <main className="flex-1">
        <RecipeDetail recipe={recipe} onDelete={handleDelete} />
      </main>
      <Footer />
    </>
  )
}
