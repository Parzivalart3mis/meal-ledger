import { LoginForm } from '@/components/login-form'

export const metadata = {
  title: 'Sign In - MealLedger',
  description: 'Sign in to MealLedger to save and manage your recipes',
}

export default function LoginPage() {
  return (
    <main className="container mx-auto px-4 py-16">
      <LoginForm />
    </main>
  )
}
