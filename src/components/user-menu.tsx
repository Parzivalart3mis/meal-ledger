'use client'

import { useAuth } from '@/lib/auth-context'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { LogOut, User, ChefHat } from 'lucide-react'
import Link from 'next/link'

export function UserMenu() {
  const { user, signOut } = useAuth()

  if (!user) {
    return (
      <Link href="/login">
        <Button variant="outline" className="border-[#8b9a7d] text-[#344e41] hover:bg-[#8b9a7d]/10">
          Sign In
        </Button>
      </Link>
    )
  }

  const userEmail = user.email
  const userName = user.user_metadata?.full_name || userEmail?.split('@')[0] || 'User'
  const userImage = user.user_metadata?.avatar_url

  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <div className="relative h-10 w-10 rounded-full inline-flex items-center justify-center cursor-pointer hover:bg-accent transition-colors">
          <Avatar className="h-10 w-10 border-2 border-[#8b9a7d]">
            <AvatarImage src={userImage} alt={userName} />
            <AvatarFallback className="bg-[#8b9a7d] text-white">
              {userName.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end">
        <div className="flex items-center gap-2 p-2">
          <Avatar className="h-8 w-8">
            <AvatarImage src={userImage} alt={userName} />
            <AvatarFallback className="bg-[#8b9a7d] text-white text-xs">
              {userName.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col space-y-0.5">
            <p className="text-sm font-medium text-[#344e41]">{userName}</p>
            <p className="text-xs text-[#588157] truncate max-w-[180px]">{userEmail}</p>
          </div>
        </div>
        <DropdownMenuSeparator />
        <Link href="/my-recipes">
          <DropdownMenuItem className="cursor-pointer">
            <ChefHat className="mr-2 h-4 w-4" />
            My Recipes
          </DropdownMenuItem>
        </Link>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={signOut} className="cursor-pointer text-red-600">
          <LogOut className="mr-2 h-4 w-4" />
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
