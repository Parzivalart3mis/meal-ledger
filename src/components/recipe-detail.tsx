'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { 
  Clock, 
  Users, 
  ChefHat, 
  ArrowLeft, 
  Pencil, 
  Trash2, 
  ExternalLink,
  Plus,
  Minus,
  AlertCircle
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Recipe, Ingredient } from '@/types/recipe'
import { NutritionFacts } from '@/components/nutrition-facts'

interface RecipeDetailProps {
  recipe: Recipe
  onDelete?: () => void
}

export function RecipeDetail({ recipe, onDelete }: RecipeDetailProps) {
  const [servings, setServings] = useState(recipe.servings)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)

  const totalTime = recipe.prep_time + recipe.cook_time
  const ratio = servings / recipe.servings

  const scaleIngredient = (ingredient: Ingredient): string => {
    const scaledQty = Math.round(ingredient.quantity * ratio * 100) / 100
    return `${scaledQty} ${ingredient.unit} ${ingredient.name}`
  }

  return (
    <div className="min-h-screen bg-[#faf9f7]">
      {/* Hero Section */}
      <div className="relative h-[50vh] md:h-[60vh] w-full overflow-hidden">
        <Image
          src={recipe.image_url || '/placeholder-recipe.jpg'}
          alt={recipe.name}
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#2d2a26]/80 via-[#2d2a26]/20 to-transparent" />
        
        {/* Back Button */}
        <Link 
          href="/"
          className="absolute top-4 left-4 z-10 flex items-center gap-2 px-4 py-2 bg-white/90 backdrop-blur-sm rounded-xl text-[#2d2a26] font-medium hover:bg-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>

        {/* Edit/Delete Buttons */}
        <div className="absolute top-4 right-4 z-10 flex gap-2">
          <Link href={`/edit/${recipe.id}`}>
            <Button
              variant="secondary"
              size="sm"
              className="bg-white/90 backdrop-blur-sm hover:bg-white rounded-xl"
            >
              <Pencil className="h-4 w-4 mr-2" />
              Edit
            </Button>
          </Link>
          <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <DialogTrigger className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-medium transition-colors">
              <Trash2 className="h-4 w-4" />
              Delete
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Delete Recipe</DialogTitle>
                <DialogDescription>
                  Are you sure you want to delete &quot;{recipe.name}&quot;? This action cannot be undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
                  Cancel
                </Button>
                <Button variant="destructive" onClick={onDelete}>
                  Delete
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Title Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex flex-wrap gap-2 mb-3">
              {recipe.category.map((cat) => (
                <Badge
                  key={cat}
                  variant="secondary"
                  className="bg-white/20 backdrop-blur-sm text-white border-0"
                >
                  {cat}
                </Badge>
              ))}
            </div>
            <h1 className="font-[family-name:var(--font-dm-serif)] text-3xl md:text-5xl lg:text-6xl font-bold text-white mb-4">
              {recipe.name}
            </h1>
            <p className="text-white/90 text-lg md:text-xl max-w-2xl">
              {recipe.description}
            </p>
          </motion.div>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {/* Meta Info Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="flex flex-wrap items-center gap-6 md:gap-10 mb-8 p-4 md:p-6 bg-white rounded-2xl shadow-sm"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f0ebe3]">
              <Clock className="h-5 w-5 text-[#8b9a7d]" />
            </div>
            <div>
              <p className="text-sm text-[#8b8680]">Prep Time</p>
              <p className="font-semibold text-[#2d2a26]">{recipe.prep_time} min</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f0ebe3]">
              <ChefHat className="h-5 w-5 text-[#8b9a7d]" />
            </div>
            <div>
              <p className="text-sm text-[#8b8680]">Cook Time</p>
              <p className="font-semibold text-[#2d2a26]">{recipe.cook_time} min</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f0ebe3]">
              <Clock className="h-5 w-5 text-[#8b9a7d]" />
            </div>
            <div>
              <p className="text-sm text-[#8b8680]">Total Time</p>
              <p className="font-semibold text-[#2d2a26]">{totalTime} min</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f0ebe3]">
              <Users className="h-5 w-5 text-[#8b9a7d]" />
            </div>
            <div>
              <p className="text-sm text-[#8b8680]">Servings</p>
              <p className="font-semibold text-[#2d2a26]">{recipe.servings}</p>
            </div>
          </div>
        </motion.div>

        {/* Video Section */}
        {recipe.video_url && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mb-8"
          >
            <div className="aspect-video w-full max-w-4xl mx-auto rounded-2xl overflow-hidden bg-[#2d2a26]">
              <iframe
                src={recipe.video_url.replace('watch?v=', 'embed/')}
                title="Recipe Video"
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </motion.div>
        )}

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <Tabs defaultValue="recipe" className="w-full">
            <TabsList className="w-full max-w-md mx-auto mb-8 bg-white p-1 rounded-xl h-auto">
              <TabsTrigger 
                value="recipe" 
                className="flex-1 rounded-lg py-3 text-base font-medium data-[state=active]:bg-[#8b9a7d] data-[state=active]:text-white"
              >
                Recipe
              </TabsTrigger>
              <TabsTrigger 
                value="nutrition"
                className="flex-1 rounded-lg py-3 text-base font-medium data-[state=active]:bg-[#8b9a7d] data-[state=active]:text-white"
              >
                Nutrition Facts
              </TabsTrigger>
            </TabsList>

            {/* Recipe Tab */}
            <TabsContent value="recipe" className="mt-0">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Ingredients */}
                <div className="lg:col-span-1">
                  <div className="bg-white rounded-2xl p-6 shadow-sm sticky top-24">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="font-[family-name:var(--font-dm-serif)] text-2xl font-bold text-[#2d2a26]">
                        Ingredients
                      </h2>
                      
                      {/* Serving Adjuster */}
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8 rounded-lg"
                          onClick={() => setServings(Math.max(1, servings - 1))}
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <div className="flex items-center gap-1 px-3 py-1 bg-[#f0ebe3] rounded-lg">
                          <Users className="h-4 w-4 text-[#8b8680]" />
                          <span className="font-semibold text-[#2d2a26] min-w-[1.5ch] text-center">
                            {servings}
                          </span>
                        </div>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8 rounded-lg"
                          onClick={() => setServings(servings + 1)}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    <p className="text-sm text-[#8b8680] mb-4">
                      Adjust servings to scale ingredients
                    </p>

                    <ul className="space-y-3">
                      {recipe.ingredients.map((ingredient, index) => (
                        <motion.li
                          key={index}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="flex items-start gap-3 py-2 border-b border-[#f0ebe3] last:border-0"
                        >
                          <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#8b9a7d]/10 mt-0.5">
                            <div className="h-2 w-2 rounded-full bg-[#8b9a7d]" />
                          </div>
                          <span className="text-[#2d2a26]">
                            {scaleIngredient(ingredient)}
                          </span>
                        </motion.li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Instructions */}
                <div className="lg:col-span-2">
                  <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm">
                    <h2 className="font-[family-name:var(--font-dm-serif)] text-2xl font-bold text-[#2d2a26] mb-6">
                      Instructions
                    </h2>
                    <ol className="space-y-6">
                      {recipe.instructions.map((step, index) => (
                        <motion.li
                          key={index}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="flex gap-4"
                        >
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#8b9a7d] text-white font-bold text-sm">
                            {index + 1}
                          </div>
                          <p className="text-[#2d2a26] leading-relaxed pt-1">{step}</p>
                        </motion.li>
                      ))}
                    </ol>
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* Nutrition Tab */}
            <TabsContent value="nutrition" className="mt-0">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="order-2 lg:order-1">
                  <NutritionFacts
                    nutrition={recipe.nutrition}
                    servings={recipe.servings}
                    adjustedServings={servings}
                  />
                </div>
                <div className="order-1 lg:order-2">
                  <div className="bg-white rounded-2xl p-6 shadow-sm">
                    <h2 className="font-[family-name:var(--font-dm-serif)] text-2xl font-bold text-[#2d2a26] mb-4">
                      Serving Size
                    </h2>
                    <p className="text-[#8b8680] mb-6">
                      Adjust the number of servings to see how the nutrition values scale proportionally.
                    </p>
                    
                    <div className="flex items-center gap-4 mb-6">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-12 w-12 rounded-xl"
                        onClick={() => setServings(Math.max(1, servings - 1))}
                      >
                        <Minus className="h-5 w-5" />
                      </Button>
                      <div className="flex items-center gap-2 px-6 py-3 bg-[#f0ebe3] rounded-xl">
                        <Users className="h-5 w-5 text-[#8b8680]" />
                        <span className="text-2xl font-bold text-[#2d2a26]">
                          {servings}
                        </span>
                        <span className="text-[#8b8680]">
                          {servings === 1 ? 'serving' : 'servings'}
                        </span>
                      </div>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-12 w-12 rounded-xl"
                        onClick={() => setServings(servings + 1)}
                      >
                        <Plus className="h-5 w-5" />
                      </Button>
                    </div>

                    <div className="flex items-start gap-3 p-4 bg-[#f0ebe3] rounded-xl">
                      <AlertCircle className="h-5 w-5 text-[#8b9a7d] shrink-0 mt-0.5" />
                      <p className="text-sm text-[#8b8680]">
                        Nutritional values are calculated per serving based on FDA daily reference values (DRV) 
                        for a 2,000-calorie diet. Values marked with * are estimated.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </div>
  )
}
