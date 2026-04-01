'use client'

import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { Clock, Users, ChevronRight } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Recipe } from '@/types/recipe'

interface RecipeCardProps {
  recipe: Recipe
  index?: number
}

export function RecipeCard({ recipe, index = 0 }: RecipeCardProps) {
  const totalTime = recipe.prep_time + recipe.cook_time

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.5,
        delay: index * 0.1,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <Link href={`/recipe/${recipe.slug}`}>
        <motion.article
          whileHover={{ scale: 1.02, y: -4 }}
          whileTap={{ scale: 0.98 }}
          transition={{ duration: 0.2 }}
          className="group relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-[0_4px_20px_rgba(45,42,38,0.08)] hover:shadow-[0_8px_30px_rgba(45,42,38,0.15)] transition-shadow duration-300"
        >
          {/* Image Container */}
          <div className="relative aspect-[4/3] overflow-hidden">
            <Image
              src={recipe.image_url || '/placeholder-recipe.jpg'}
              alt={recipe.name}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            
            {/* Category Badges */}
            <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
              {recipe.category.slice(0, 2).map((cat) => (
                <Badge
                  key={cat}
                  variant="secondary"
                  className="bg-white/90 backdrop-blur-sm text-[#2d2a26] text-xs font-medium px-2 py-1 rounded-lg"
                >
                  {cat}
                </Badge>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="flex flex-col gap-2 p-4">
            <h3 className="font-[family-name:var(--font-dm-serif)] text-lg font-semibold text-[#2d2a26] line-clamp-2 group-hover:text-[#8b9a7d] transition-colors">
              {recipe.name}
            </h3>
            
            <p className="text-sm text-[#8b8680] line-clamp-2">
              {recipe.description}
            </p>

            {/* Meta Info */}
            <div className="flex items-center gap-4 mt-2 pt-3 border-t border-[#f0ebe3]">
              <div className="flex items-center gap-1.5 text-sm text-[#8b8680]">
                <Clock className="h-4 w-4" />
                <span>{totalTime} min</span>
              </div>
              <div className="flex items-center gap-1.5 text-sm text-[#8b8680]">
                <Users className="h-4 w-4" />
                <span>{recipe.servings} servings</span>
              </div>
            </div>
          </div>
        </motion.article>
      </Link>
    </motion.div>
  )
}
