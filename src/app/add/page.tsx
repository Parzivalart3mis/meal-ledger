'use client'

import { useRouter } from 'next/navigation'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { RecipeForm } from '@/components/recipe-form'
import { createRecipe } from '@/lib/data-service'
import { toast } from 'sonner'

export default function AddRecipePage() {
  const router = useRouter()

  async function handleSubmit(data: Parameters<typeof createRecipe>[0]) {
    try {
      const recipe = await createRecipe(data)
      if (recipe) {
        toast.success('Recipe created successfully!')
        router.push(`/recipe/${recipe.slug}`)
        router.refresh()
      } else {
        toast.error('Failed to create recipe')
      }
    } catch (error) {
      toast.error('Something went wrong')
      console.error(error)
    }
  }

  return (
    <>
      <Navigation showSearch={false} />
      <main className="flex-1 py-8 md:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RecipeForm onSubmit={handleSubmit} />
        </div>
      </main>
      <Footer />
    </>
  )
}
