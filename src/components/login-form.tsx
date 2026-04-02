'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/lib/auth-context'
import { Globe, UserPlus, LogIn, ChefHat, Sparkles } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { toast } from 'sonner'

export function LoginForm() {
  const { user, signUpWithEmail, signInWithEmail, signInWithGoogle, isLoading } = useAuth()
  const router = useRouter()
  const [isSignUp, setIsSignUp] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (user) {
      router.push('/')
    }
  }, [user, router])

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) {
      toast.error('Please enter both email and password')
      return
    }

    setSubmitting(true)
    try {
      if (isSignUp) {
        const { error } = await signUpWithEmail(email, password)
        if (error) {
          toast.error(error.message)
        } else {
          toast.success('Account created! Please check your email to confirm.')
        }
      } else {
        const { error } = await signInWithEmail(email, password)
        if (error) {
          toast.error('Invalid email or password')
        } else {
          toast.success('Signed in successfully!')
          router.push('/')
        }
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleModeSwitch = () => {
    setIsSignUp(!isSignUp)
    setEmail('')
    setPassword('')
  }

  return (
    <div className="w-full max-w-md mx-auto perspective-1000">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative"
      >
        <motion.div 
          animate={{ 
            scale: isSignUp ? [1, 1.02, 1] : 1,
          }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
          className={`relative overflow-hidden rounded-2xl border-2 backdrop-blur-sm transition-all duration-500 ${
            isSignUp 
              ? 'bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-300 shadow-[0_25px_70px_-15px_rgba(16,185,129,0.4)]' 
              : 'bg-gradient-to-br from-[#8b9a7d]/10 to-[#588157]/10 border-[#8b9a7d]/40 shadow-[0_25px_70px_-15px_rgba(139,154,125,0.5)]'
          }`}>
          {/* Animated Background Orbs */}
          <motion.div 
            animate={{ 
              y: [0, -30, 0],
              x: [0, 20, 0],
              scale: [1, 1.3, 1],
            }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className={`absolute -top-24 -right-24 w-48 h-48 rounded-full blur-3xl ${
              isSignUp ? 'bg-emerald-400/40' : 'bg-[#8b9a7d]/30'
            }`} 
          />
          <motion.div 
            animate={{ 
              y: [0, 30, 0],
              x: [0, -20, 0],
              scale: [1, 1.2, 1],
            }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
            className={`absolute -bottom-24 -left-24 w-48 h-48 rounded-full blur-3xl ${
              isSignUp ? 'bg-teal-400/30' : 'bg-[#588157]/25'
            }`} 
          />
          <motion.div 
            animate={{ 
              y: [0, -15, 0],
              scale: [1, 1.1, 1],
              rotate: [0, 90, 0],
            }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className={`absolute top-1/2 right-0 w-32 h-32 rounded-full blur-2xl ${
              isSignUp ? 'bg-cyan-300/20' : 'bg-[#a3b18a]/20'
            }`} 
          />

          {/* Content Container */}
          <div className="relative px-8 pt-10 pb-8">
            
            {/* Header with Icon */}
            <div className="text-center mb-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={isSignUp ? 'signup' : 'signin'}
                  initial={{ opacity: 0, scale: 0.5, rotateY: -90 }}
                  animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                  exit={{ opacity: 0, scale: 0.5, rotateY: 90 }}
                  transition={{ duration: 0.4, ease: "backOut" }}
                  className="space-y-3"
                >
                  <motion.div 
                    whileHover={{ scale: 1.1, rotateY: 180 }}
                    transition={{ duration: 0.4 }}
                    className={`mx-auto w-20 h-20 rounded-2xl flex items-center justify-center shadow-xl mb-4 ${
                      isSignUp 
                        ? 'bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-500 shadow-emerald-500/40' 
                        : 'bg-gradient-to-br from-[#8b9a7d] via-[#588157] to-[#344e41] shadow-[#8b9a7d]/40'
                    }`}
                  >
                    <motion.div
                      animate={{ rotate: isSignUp ? [0, 10, -10, 0] : 0 }}
                      transition={{ duration: 0.5, delay: 0.2 }}
                    >
                      {isSignUp ? <UserPlus className="h-10 w-10 text-white" /> : <LogIn className="h-10 w-10 text-white" />}
                    </motion.div>
                  </motion.div>
                  
                  <motion.h1 
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.1 }}
                    className={`text-4xl font-bold font-serif ${isSignUp ? 'text-emerald-900' : 'text-[#344e41]'}`}
                  >
                    {isSignUp ? 'Join MealLedger' : 'Welcome Back'}
                  </motion.h1>
                  
                  <motion.p 
                    initial={{ y: 10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className={`text-sm font-medium ${isSignUp ? 'text-emerald-700' : 'text-[#588157]'}`}
                  >
                    {isSignUp ? 'Create your account to start saving recipes' : 'Sign in to access your recipe collection'}
                  </motion.p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Form Fields with Staggered Animation */}
            <form onSubmit={handleEmailSubmit} className="space-y-5">
              <motion.div 
                className="space-y-2"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1, type: "spring", stiffness: 100 }}
              >
                <Label 
                  htmlFor="email" 
                  className={`text-sm font-medium ${isSignUp ? 'text-emerald-800' : 'text-[#344e41]'}`}
                >
                  Email Address
                </Label>
                <motion.div whileFocus={{ scale: 1.02 }} whileHover={{ scale: 1.01 }}>
                  <Input
                    id="email"
                    type="email"
                    placeholder="chef@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`h-12 border-2 bg-white/80 backdrop-blur-sm transition-all duration-300 ${
                      isSignUp 
                        ? 'border-emerald-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20' 
                        : 'border-[#8b9a7d]/30 focus:border-[#8b9a7d] focus:ring-2 focus:ring-[#8b9a7d]/20'
                    }`}
                    required
                  />
                </motion.div>
              </motion.div>

              <motion.div 
                className="space-y-2"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 100 }}
              >
                <Label 
                  htmlFor="password" 
                  className={`text-sm font-medium ${isSignUp ? 'text-emerald-800' : 'text-[#344e41]'}`}
                >
                  Password
                </Label>
                <motion.div whileFocus={{ scale: 1.02 }} whileHover={{ scale: 1.01 }}>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`h-12 border-2 bg-white/80 backdrop-blur-sm transition-all duration-300 ${
                      isSignUp 
                        ? 'border-emerald-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20' 
                        : 'border-[#8b9a7d]/30 focus:border-[#8b9a7d] focus:ring-2 focus:ring-[#8b9a7d]/20'
                    }`}
                    required
                  />
                </motion.div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, type: "spring", stiffness: 100 }}
              >
                <motion.div
                  whileHover={{ scale: 1.03, translateY: -2 }}
                  whileTap={{ scale: 0.97, translateY: 2 }}
                  transition={{ type: "spring", stiffness: 400, damping: 17 }}
                >
                  <Button
                    type="submit"
                    disabled={submitting || isLoading}
                    className={`w-full h-12 text-base font-semibold shadow-lg transition-all ${
                      isSignUp 
                        ? 'bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:from-emerald-700 hover:via-teal-700 hover:to-cyan-700 text-white shadow-emerald-500/30' 
                        : 'bg-gradient-to-r from-[#8b9a7d] via-[#588157] to-[#344e41] hover:from-[#7a896c] hover:via-[#4a7c4e] hover:to-[#2d3d33] text-white shadow-[#8b9a7d]/30'
                    }`}
                  >
                    {submitting ? (
                      <span className="flex items-center gap-2">
                        <motion.span
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                          className="inline-block w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                        />
                        {isSignUp ? 'Creating account...' : 'Signing in...'}
                      </span>
                    ) : (
                      <motion.span 
                        className="flex items-center gap-2"
                        whileHover={{ x: 3 }}
                        transition={{ type: "spring", stiffness: 400 }}
                      >
                        {isSignUp ? <UserPlus className="h-5 w-5" /> : <LogIn className="h-5 w-5" />}
                        {isSignUp ? 'Create Account' : 'Sign In'}
                      </motion.span>
                    )}
                  </Button>
                </motion.div>
              </motion.div>
            </form>

            {/* Mode Toggle */}
            <motion.div 
              className="mt-6 text-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              <motion.div 
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm ${
                  isSignUp ? 'bg-emerald-100/60 text-emerald-700' : 'bg-[#8b9a7d]/15 text-[#588157]'
                }`}
                whileHover={{ scale: 1.05 }}
                transition={{ type: "spring", stiffness: 400 }}
              >
                <span>{isSignUp ? 'Already have an account?' : "Don't have an account?"}</span>
                <motion.button
                  type="button"
                  onClick={handleModeSwitch}
                  className={`font-semibold underline-offset-4 hover:underline transition-colors ${
                    isSignUp ? 'text-emerald-800 hover:text-emerald-900' : 'text-[#8b9a7d] hover:text-[#344e41]'
                  }`}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {isSignUp ? 'Sign In' : 'Sign Up'}
                </motion.button>
              </motion.div>
            </motion.div>

            {/* Divider */}
            <motion.div 
              className="relative my-6"
              initial={{ opacity: 0, scaleX: 0 }}
              animate={{ opacity: 1, scaleX: 1 }}
              transition={{ delay: 0.5 }}
            >
              <div className="absolute inset-0 flex items-center">
                <motion.div 
                  className={`w-full h-px ${isSignUp ? 'bg-emerald-200' : 'bg-[#8b9a7d]/20'}`}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: 0.6, duration: 0.4 }}
                />
              </div>
              <div className="relative flex justify-center">
                <motion.span 
                  className={`px-4 text-xs uppercase tracking-wider font-medium ${
                    isSignUp 
                      ? 'bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-600' 
                      : 'bg-gradient-to-r from-[#8b9a7d]/10 to-[#588157]/10 text-[#588157]'
                  }`}
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.7 }}
                >
                  Or
                </motion.span>
              </div>
            </motion.div>

            {/* Google Button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, type: "spring", stiffness: 100 }}
            >
              <motion.div
                whileHover={{ scale: 1.03, translateY: -2 }}
                whileTap={{ scale: 0.97, translateY: 2 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
              >
                <Button
                  onClick={signInWithGoogle}
                  disabled={isLoading}
                  variant="outline"
                  className={`w-full h-12 border-2 bg-white/80 backdrop-blur-sm font-medium transition-all ${
                    isSignUp 
                      ? 'border-emerald-200 hover:border-emerald-400 hover:bg-emerald-50/50 text-emerald-800 shadow-emerald-500/10' 
                      : 'border-[#8b9a7d]/30 hover:border-[#8b9a7d]/60 hover:bg-[#8b9a7d]/5 text-[#344e41] shadow-[#8b9a7d]/10'
                  }`}
                >
                  <motion.span
                    className="flex items-center"
                    whileHover={{ x: 3 }}
                    transition={{ type: "spring", stiffness: 400 }}
                  >
                    <Globe className="h-5 w-5 mr-2 text-[#4285F4]" />
                    Continue with Google
                  </motion.span>
                </Button>
              </motion.div>
            </motion.div>
          </div>
        </motion.div>

        {/* Floating Decorative Elements */}
        <motion.div
          className="absolute -top-4 -left-4 w-20 h-20 opacity-60"
          animate={{ 
            y: [0, -15, 0], 
            rotate: [0, 10, 0],
            scale: [1, 1.1, 1],
          }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        >
          <ChefHat className={`w-full h-full ${isSignUp ? 'text-emerald-400' : 'text-[#8b9a7d]'}`} />
        </motion.div>

        <motion.div
          className="absolute -bottom-6 -right-6 w-16 h-16 opacity-40"
          animate={{ 
            y: [0, 15, 0], 
            rotate: [0, -15, 0],
            scale: [1, 1.15, 1],
          }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
        >
          <Sparkles className={`w-full h-full ${isSignUp ? 'text-teal-400' : 'text-[#a3b18a]'}`} />
        </motion.div>

        {/* Additional floating circle */}
        <motion.div
          className="absolute top-1/2 -right-8 w-12 h-12 rounded-full opacity-30"
          animate={{ 
            y: [0, -20, 0],
            x: [0, 10, 0],
            scale: [1, 1.2, 1],
          }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          style={{
            background: isSignUp 
              ? 'linear-gradient(135deg, rgba(16,185,129,0.4), rgba(20,184,166,0.2))' 
              : 'linear-gradient(135deg, rgba(139,154,125,0.4), rgba(88,129,87,0.2))'
          }}
        />
      </motion.div>
    </div>
  )
}
