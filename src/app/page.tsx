import { Navigation } from '@/components/navigation'
import { HeroSection } from '@/components/hero-section'
import { RecipeGrid } from '@/components/recipe-grid'
import { Footer } from '@/components/footer'
import { getAllRecipes, getFeaturedRecipes } from '@/lib/data-service'

export default async function HomePage() {
  const [allRecipes, featuredRecipes] = await Promise.all([
    getAllRecipes(),
    getFeaturedRecipes(3),
  ])

  return (
    <>
      <Navigation />
      <main className="flex-1">
        <HeroSection />
        
        {/* Featured Recipes */}
        <RecipeGrid
          recipes={featuredRecipes}
          title="Featured Recipes"
          subtitle="Hand-picked favorites from our collection"
          columns={3}
        />

        {/* Recently Added */}
        <div className="bg-white">
          <RecipeGrid
            recipes={allRecipes.slice(0, 6)}
            title="Recently Added"
            subtitle="Fresh from the kitchen - explore our newest recipes"
            columns={3}
          />
        </div>
      </main>
      <Footer />
    </>
  )
}
