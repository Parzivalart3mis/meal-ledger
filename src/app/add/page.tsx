'use client'

import { useRouter } from 'next/navigation'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { RecipeForm } from '@/components/recipe-form'
import { createRecipe } from '@/lib/data-service'
import { toast } from 'sonner'
import { useAuth } from '@/lib/auth-context'
import { useEffect } from 'react'

export default function AddRecipePage() {
  const router = useRouter()
  const { user, isLoading } = useAuth()

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login')
    }
  }, [user, isLoading, router])

  async function handleSubmit(data: Parameters<typeof createRecipe>[0]) {
    if (!user) {
      toast.error('Please sign in to add recipes')
      return
    }

    try {
      const recipe = await createRecipe(data, user.id)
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

  if (isLoading) {
    return (
      <>
        <Navigation showSearch={false} />
        <main className="flex-1 py-8 md:py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#8b9a7d]"></div>
            </div>
          </div>
        </main>
        <Footer />
      </>
    )
  }

  if (!user) {
    return null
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
