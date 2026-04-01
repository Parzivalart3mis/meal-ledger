'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { notFound } from 'next/navigation'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { RecipeForm } from '@/components/recipe-form'
import { getRecipeById, updateRecipe } from '@/lib/data-service'
import { Recipe } from '@/types/recipe'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'

interface EditRecipePageProps {
  params: Promise<{ id: string }>
}

export default function EditRecipePage({ params }: EditRecipePageProps) {
  const router = useRouter()
  const [recipe, setRecipe] = useState<Recipe | null>(null)
  const [loading, setLoading] = useState(true)
  const [id, setId] = useState<string>('')

  useEffect(() => {
    async function loadRecipe() {
      const { id } = await params
      setId(id)
      const data = await getRecipeById(id)
      if (!data) {
        notFound()
      }
      setRecipe(data)
      setLoading(false)
    }
    loadRecipe()
  }, [params])

  async function handleSubmit(data: Parameters<typeof updateRecipe>[1]) {
    try {
      const updated = await updateRecipe(id, data)
      if (updated) {
        toast.success('Recipe updated successfully!')
        router.push(`/recipe/${updated.slug}`)
        router.refresh()
      } else {
        toast.error('Failed to update recipe')
      }
    } catch (error) {
      toast.error('Something went wrong')
      console.error(error)
    }
  }

  if (loading) {
    return (
      <>
        <Navigation showSearch={false} />
        <main className="flex-1 flex items-center justify-center min-h-[60vh]">
          <Loader2 className="h-8 w-8 animate-spin text-[#8b9a7d]" />
        </main>
        <Footer />
      </>
    )
  }

  if (!recipe) {
    notFound()
  }

  return (
    <>
      <Navigation showSearch={false} />
      <main className="flex-1 py-8 md:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RecipeForm
            initialData={{
              id: recipe.id,
              name: recipe.name,
              description: recipe.description,
              category: recipe.category,
              prep_time: recipe.prep_time,
              cook_time: recipe.cook_time,
              servings: recipe.servings,
              ingredients: recipe.ingredients,
              instructions: recipe.instructions,
              image_url: recipe.image_url,
              video_url: recipe.video_url,
              nutrition: recipe.nutrition,
            }}
            onSubmit={handleSubmit}
          />
        </div>
      </main>
      <Footer />
    </>
  )
}
