'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { ChefHat, Heart, ExternalLink, Globe, Mail } from 'lucide-react'

export function Footer() {
  return (
    <footer className="w-full border-t border-[#e8e4df] bg-white mt-auto">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8b9a7d] text-white">
                <ChefHat className="h-6 w-6" />
              </div>
              <span className="font-[family-name:var(--font-dm-serif)] text-xl font-semibold text-[#2d2a26]">
                CookBase
              </span>
            </Link>
            <p className="text-[#8b8680] max-w-sm mb-6">
              Your modern recipe collection with detailed nutrition facts. 
              Cook with confidence and discover delicious meals.
            </p>
            <div className="flex items-center gap-4">
              <motion.a
                href="#"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f0ebe3] text-[#8b8680] hover:bg-[#8b9a7d] hover:text-white transition-colors"
              >
                <Globe className="h-5 w-5" />
              </motion.a>
              <motion.a
                href="#"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f0ebe3] text-[#8b8680] hover:bg-[#8b9a7d] hover:text-white transition-colors"
              >
                <ExternalLink className="h-5 w-5" />
              </motion.a>
              <motion.a
                href="#"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f0ebe3] text-[#8b8680] hover:bg-[#8b9a7d] hover:text-white transition-colors"
              >
                <Mail className="h-5 w-5" />
              </motion.a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-[#2d2a26] mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/" className="text-[#8b8680] hover:text-[#8b9a7d] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/add" className="text-[#8b8680] hover:text-[#8b9a7d] transition-colors">
                  Add Recipe
                </Link>
              </li>
              <li>
                <Link href="/search" className="text-[#8b8680] hover:text-[#8b9a7d] transition-colors">
                  Search
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="font-semibold text-[#2d2a26] mb-4">Categories</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/search?q=Breakfast" className="text-[#8b8680] hover:text-[#8b9a7d] transition-colors">
                  Breakfast
                </Link>
              </li>
              <li>
                <Link href="/search?q=Lunch" className="text-[#8b8680] hover:text-[#8b9a7d] transition-colors">
                  Lunch
                </Link>
              </li>
              <li>
                <Link href="/search?q=Dinner" className="text-[#8b8680] hover:text-[#8b9a7d] transition-colors">
                  Dinner
                </Link>
              </li>
              <li>
                <Link href="/search?q=Dessert" className="text-[#8b8680] hover:text-[#8b9a7d] transition-colors">
                  Dessert
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-12 pt-8 border-t border-[#e8e4df] flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-[#8b8680]">
            © {new Date().getFullYear()} CookBase. All rights reserved.
          </p>
          <p className="text-sm text-[#8b8680] flex items-center gap-1">
            Made with <Heart className="h-4 w-4 text-red-400 fill-red-400" /> for food lovers
          </p>
        </div>
      </div>
    </footer>
  )
}
