import Link from 'next/link'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { Button } from '@/components/ui/button'
import { ChefHat, ArrowLeft } from 'lucide-react'

export default function NotFound() {
  return (
    <>
      <Navigation showSearch={false} />
      <main className="flex-1 flex items-center justify-center min-h-[60vh]">
        <div className="text-center px-4">
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[#f0ebe3] mx-auto mb-6">
            <ChefHat className="h-12 w-12 text-[#8b9a7d]" />
          </div>
          <h1 className="font-[family-name:var(--font-dm-serif)] text-4xl md:text-5xl font-bold text-[#2d2a26] mb-4">
            Recipe Not Found
          </h1>
          <p className="text-[#8b8680] max-w-md mx-auto mb-8">
            Oops! The recipe you are looking for seems to have been moved or does not exist.
          </p>
          <Link href="/">
            <Button className="bg-[#8b9a7d] hover:bg-[#7a896c] text-white gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Button>
          </Link>
        </div>
      </main>
      <Footer />
    </>
  )
}
