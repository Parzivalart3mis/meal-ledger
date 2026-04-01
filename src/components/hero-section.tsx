'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { Search, ChefHat, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'

const categories = [
  'Breakfast',
  'Lunch',
  'Dinner',
  'Dessert',
  'Healthy',
  'Italian',
  'Indian',
]

export function HeroSection() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')
  const [isSearchFocused, setIsSearchFocused] = useState(false)

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
    }
  }

  return (
    <section className="relative w-full overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <Image
          src="https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=1920&q=80"
          alt="Delicious food"
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#2d2a26]/90 via-[#2d2a26]/70 to-[#2d2a26]/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#faf9f7] via-transparent to-transparent" />
      </div>

      {/* Content */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 md:py-32 lg:py-40">
        <div className="max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="flex items-center gap-2 mb-6"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#8b9a7d]">
              <ChefHat className="h-5 w-5 text-white" />
            </div>
            <span className="text-white/90 font-medium text-sm uppercase tracking-wider">
              Your Recipe Collection
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="font-[family-name:var(--font-dm-serif)] text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6"
          >
            Discover Delicious
            <span className="block text-[#d4cbb8]">Recipes & Nutrition</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="text-lg md:text-xl text-white/80 mb-8 max-w-lg"
          >
            Browse our curated collection of recipes with detailed nutrition facts. 
            Cook with confidence knowing exactly what is in every bite.
          </motion.p>

          {/* Search Bar */}
          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            onSubmit={handleSearch}
            className="relative max-w-lg"
          >
            <div
              className={`relative flex items-center bg-white rounded-2xl shadow-xl transition-all duration-300 ${
                isSearchFocused ? 'ring-4 ring-[#8b9a7d]/20' : ''
              }`}
            >
              <Search className="absolute left-4 h-5 w-5 text-[#8b8680]" />
              <Input
                type="search"
                placeholder="Search recipes, ingredients..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
                className="w-full pl-12 pr-32 py-4 h-14 bg-transparent border-0 text-[#2d2a26] placeholder:text-[#8b8680] focus-visible:ring-0 focus-visible:ring-offset-0 rounded-2xl text-base"
              />
              <Button
                type="submit"
                className="absolute right-2 bg-[#8b9a7d] hover:bg-[#7a896c] text-white rounded-xl px-5 h-10 font-medium"
              >
                Search
              </Button>
            </div>
          </motion.form>

          {/* Category Pills */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="flex flex-wrap gap-2 mt-6"
          >
            {categories.map((category, index) => (
              <motion.button
                key={category}
                onClick={() => router.push(`/search?q=${encodeURIComponent(category)}`)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: 0.5 + index * 0.05 }}
                className="px-4 py-1.5 bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white rounded-full text-sm font-medium transition-colors"
              >
                {category}
              </motion.button>
            ))}
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 hidden md:flex flex-col items-center gap-2"
        >
          <span className="text-white/60 text-sm">Scroll to explore</span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          >
            <ArrowRight className="h-5 w-5 text-white/60 rotate-90" />
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
