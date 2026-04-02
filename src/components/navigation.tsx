'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Search, Menu, ChefHat, Plus, User, LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Sheet, SheetContent, SheetTrigger, SheetClose } from '@/components/ui/sheet'
import { UserMenu } from '@/components/user-menu'
import { useAuth } from '@/lib/auth-context'

interface NavigationProps {
  showSearch?: boolean
}

export function Navigation({ showSearch = true }: NavigationProps) {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')
  const [isSearchFocused, setIsSearchFocused] = useState(false)
  const { user, signOut } = useAuth()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
    }
  }

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="sticky top-0 z-50 w-full border-b border-[#e8e4df] bg-[#faf9f7]/95 backdrop-blur-md"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <motion.div
              whileHover={{ scale: 1.05, rotate: -5 }}
              whileTap={{ scale: 0.95 }}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8b9a7d] text-white"
            >
              <ChefHat className="h-6 w-6" />
            </motion.div>
            <span className="hidden sm:block font-[family-name:var(--font-dm-serif)] text-xl font-semibold text-[#2d2a26]">
              CookBase
            </span>
          </Link>

          {/* Desktop Search */}
          {showSearch && (
            <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-4">
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8b8680]" />
                <Input
                  type="search"
                  placeholder="Search recipes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setIsSearchFocused(false)}
                  className={`w-full pl-10 pr-4 py-2 bg-white border-[#e8e4df] rounded-xl text-[#2d2a26] placeholder:text-[#8b8680] transition-all duration-300 ${
                    isSearchFocused ? 'ring-2 ring-[#8b9a7d]/20 border-[#8b9a7d]' : ''
                  }`}
                />
              </div>
            </form>
          )}

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-3">
            {user && (
              <Link href="/add">
                <Button
                  variant="default"
                  className="bg-[#8b9a7d] hover:bg-[#7a896c] text-white rounded-xl gap-2 font-medium"
                >
                  <Plus className="h-4 w-4" />
                  Add Recipe
                </Button>
              </Link>
            )}
            <UserMenu />
          </div>

          {/* Mobile Menu */}
          <Sheet>
            <SheetTrigger className="md:hidden flex h-10 w-10 items-center justify-center rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors">
              <Menu className="h-5 w-5" />
              <span className="sr-only">Open menu</span>
            </SheetTrigger>
            <SheetContent side="right" className="w-full sm:w-80 bg-[#faf9f7] border-[#e8e4df]">
              <div className="flex flex-col gap-6 pt-8">
                {/* Mobile Search */}
                {showSearch && (
                  <form onSubmit={handleSearch} className="flex gap-2">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8b8680]" />
                      <Input
                        type="search"
                        placeholder="Search recipes..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-white border-[#e8e4df] rounded-xl"
                      />
                    </div>
                    <SheetClose className="inline-flex items-center justify-center rounded-lg bg-[#8b9a7d] hover:bg-[#7a896c] text-white text-sm font-medium h-9 px-3 transition-colors">
                      Search
                    </SheetClose>
                  </form>
                )}

                {/* Mobile Nav Links */}
                <nav className="flex flex-col gap-2">
                  <SheetClose>
                    <Link
                      href="/"
                      className="flex items-center gap-3 px-4 py-3 rounded-xl text-[#2d2a26] hover:bg-[#f0ebe3] transition-colors"
                    >
                      <ChefHat className="h-5 w-5 text-[#8b9a7d]" />
                      <span className="font-medium">Home</span>
                    </Link>
                  </SheetClose>
                  {user ? (
                    <>
                      <SheetClose>
                        <Link
                          href="/add"
                          className="flex items-center gap-3 px-4 py-3 rounded-xl text-[#2d2a26] hover:bg-[#f0ebe3] transition-colors"
                        >
                          <Plus className="h-5 w-5 text-[#8b9a7d]" />
                          <span className="font-medium">Add Recipe</span>
                        </Link>
                      </SheetClose>
                      <SheetClose>
                        <Link
                          href="/my-recipes"
                          className="flex items-center gap-3 px-4 py-3 rounded-xl text-[#2d2a26] hover:bg-[#f0ebe3] transition-colors"
                        >
                          <User className="h-5 w-5 text-[#8b9a7d]" />
                          <span className="font-medium">My Recipes</span>
                        </Link>
                      </SheetClose>
                      <button
                        onClick={() => {
                          signOut()
                        }}
                        className="flex items-center gap-3 px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 transition-colors w-full text-left"
                      >
                        <LogOut className="h-5 w-5" />
                        <span className="font-medium">Sign Out</span>
                      </button>
                    </>
                  ) : (
                    <SheetClose>
                      <Link
                        href="/login"
                        className="flex items-center gap-3 px-4 py-3 rounded-xl text-[#2d2a26] hover:bg-[#f0ebe3] transition-colors"
                      >
                        <User className="h-5 w-5 text-[#8b9a7d]" />
                        <span className="font-medium">Sign In</span>
                      </Link>
                    </SheetClose>
                  )}
                </nav>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </motion.header>
  )
}
