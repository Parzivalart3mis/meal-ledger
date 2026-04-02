'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuth } from '@/lib/auth-context'
import { Globe } from 'lucide-react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export function LoginForm() {
  const { user, signInWithGoogle, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (user) {
      router.push('/')
    }
  }, [user, router])

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-md mx-auto"
    >
      <Card className="border-[#8b9a7d]/20">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold text-[#344e41] font-serif">
            Welcome to MealLedger
          </CardTitle>
          <CardDescription className="text-[#588157] mt-2">
            Sign in to save and manage your recipes
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button
            onClick={signInWithGoogle}
            disabled={isLoading}
            className="w-full bg-white hover:bg-gray-50 text-gray-900 border border-gray-300 shadow-sm"
          >
            <Globe className="h-5 w-5 mr-2 text-[#4285F4]" />
            {isLoading ? 'Signing in...' : 'Continue with Google'}
          </Button>
          
          <p className="text-sm text-[#588157] text-center">
            By signing in, you agree to save your recipes to your personal account.
          </p>
        </CardContent>
      </Card>
    </motion.div>
  )
}
