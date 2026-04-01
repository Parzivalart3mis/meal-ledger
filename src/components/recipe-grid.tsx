'use client'

import { motion } from 'framer-motion'
import { RecipeCard } from '@/components/recipe-card'
import { Recipe } from '@/types/recipe'

interface RecipeGridProps {
  recipes: Recipe[]
  title?: string
  subtitle?: string
  columns?: 2 | 3 | 4
}

export function RecipeGrid({ 
  recipes, 
  title, 
  subtitle,
  columns = 3 
}: RecipeGridProps) {
  const gridCols = {
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
  }

  return (
    <section className="py-12 md:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        {(title || subtitle) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mb-8 md:mb-12"
          >
            {title && (
              <h2 className="font-[family-name:var(--font-dm-serif)] text-2xl md:text-3xl lg:text-4xl font-bold text-[#2d2a26]">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="mt-2 text-[#8b8680] text-base md:text-lg max-w-2xl">
                {subtitle}
              </p>
            )}
          </motion.div>
        )}

        {/* Grid */}
        <div className={`grid ${gridCols[columns]} gap-6 md:gap-8`}>
          {recipes.map((recipe, index) => (
            <RecipeCard key={recipe.id} recipe={recipe} index={index} />
          ))}
        </div>

        {/* Empty State */}
        {recipes.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <p className="text-[#8b8680] text-lg">No recipes found</p>
          </motion.div>
        )}
      </div>
    </section>
  )
}
