'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { 
  Plus, 
  Trash2, 
  ChefHat,
  ArrowLeft,
  Loader2,
  Calculator,
  AlertCircle,
  Upload,
  Link as LinkIcon,
  Sparkles
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Ingredient, Nutrition } from '@/types/recipe'
import { generateSlug } from '@/lib/data-service'
import { calculateRecipeNutritionAsync, hasNutritionData, getUnmatchedIngredients } from '@/lib/nutrition-calculator'
import { toast } from 'sonner'

const CATEGORIES = [
  'Breakfast',
  'Lunch',
  'Dinner',
  'Dessert',
  'Snack',
  'Beverage',
  'Appetizer',
  'Healthy',
  'Italian',
  'Indian',
  'Asian',
  'Mexican',
  'Mediterranean',
  'Vegetarian',
  'Vegan',
  'Gluten-Free',
  'Keto',
  'Paleo',
]

const UNITS = [
  'g', 'mg', 'kg', 'oz', 'lbs',
  'cups', 'tbsp', 'tsp',
  'ml', 'L',
  'pieces', 'whole', 'cloves', 'slices',
  'pinch', 'dash', 'drop'
]

interface RecipeFormProps {
  initialData?: {
    id: string
    name: string
    description: string
    category: string[]
    prep_time: number
    cook_time: number
    servings: number
    ingredients: Ingredient[]
    instructions: string[]
    image_url: string | null
    video_url: string | null
    nutrition: Nutrition
  }
  onSubmit: (data: {
    name: string
    slug: string
    description: string
    category: string[]
    prep_time: number
    cook_time: number
    servings: number
    ingredients: Ingredient[]
    instructions: string[]
    image_url: string | null
    video_url: string | null
    nutrition: Nutrition
  }) => void
  isSubmitting?: boolean
}

export function RecipeForm({ initialData, onSubmit, isSubmitting = false }: RecipeFormProps) {
  const router = useRouter()
  const isEditing = !!initialData

  const [name, setName] = useState(initialData?.name || '')
  const [description, setDescription] = useState(initialData?.description || '')
  const [selectedCategories, setSelectedCategories] = useState<string[]>(initialData?.category || [])
  const [prepTime, setPrepTime] = useState(initialData?.prep_time?.toString() || '')
  const [cookTime, setCookTime] = useState(initialData?.cook_time?.toString() || '')
  const [servings, setServings] = useState(initialData?.servings?.toString() || '')
  const [ingredients, setIngredients] = useState<Ingredient[]>(
    initialData?.ingredients?.length 
      ? initialData.ingredients 
      : [{ name: '', quantity: 0, unit: '' }]
  )
  const [instructions, setInstructions] = useState<string[]>(
    initialData?.instructions?.length 
      ? initialData.instructions 
      : ['']
  )
  const [bulkInstructions, setBulkInstructions] = useState('')
  const [showBulkInput, setShowBulkInput] = useState(false)
  const [bulkIngredientsText, setBulkIngredientsText] = useState('')
  const [showBulkIngredientsInput, setShowBulkIngredientsInput] = useState(false)
  const [bulkIngredientsLoading, setBulkIngredientsLoading] = useState(false)
  const [imageUrl, setImageUrl] = useState(initialData?.image_url || '')
  const [videoUrl, setVideoUrl] = useState(initialData?.video_url || '')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(initialData?.image_url || null)
  const [imageInputType, setImageInputType] = useState<'upload' | 'url'>('upload')

  // Nutrition state
  const [nutrition, setNutrition] = useState<Nutrition>(
    initialData?.nutrition || {
      calories: null,
      total_fat: null,
      saturated_fat: null,
      polyunsaturated_fat: null,
      monounsaturated_fat: null,
      trans_fat: null,
      cholesterol: null,
      sodium: null,
      potassium: null,
      total_carbohydrates: null,
      dietary_fiber: null,
      sugars: null,
      added_sugars: null,
      sugar_alcohols: null,
      protein: null,
      vitamin_a: null,
      vitamin_c: null,
      calcium: null,
      iron: null,
      vitamin_d: null,
      estimated_fields: [],
    }
  )
  const [nutritionLoading, setNutritionLoading] = useState(false)
  const [nutritionSource, setNutritionSource] = useState<'llm' | 'database' | 'none' | null>(null)
  const [nutritionDetails, setNutritionDetails] = useState<string[]>([])
  const [unmatchedIngredients, setUnmatchedIngredients] = useState<string[]>([])

  const toggleCategory = (category: string) => {
    setSelectedCategories(prev =>
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    )
  }

  const addIngredient = () => {
    setIngredients(prev => [...prev, { name: '', quantity: 0, unit: '' }])
  }

  const removeIngredient = (index: number) => {
    setIngredients(prev => prev.filter((_, i) => i !== index))
  }

  const updateIngredient = (index: number, field: keyof Ingredient, value: string | number) => {
    setIngredients(prev =>
      prev.map((ing, i) =>
        i === index ? { ...ing, [field]: value } : ing
      )
    )
  }

  const parseBulkIngredients = async () => {
    if (!bulkIngredientsText.trim()) return
    
    setBulkIngredientsLoading(true)
    
    try {
      // Try AI parsing via API
      const response = await fetch('/api/parse-ingredients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bulkText: bulkIngredientsText }),
      })
      
      if (response.ok) {
        const data = await response.json()
        if (data.ingredients && data.ingredients.length > 0) {
          setIngredients(data.ingredients)
          setBulkIngredientsText('')
          setShowBulkIngredientsInput(false)
          toast.success(`Added ${data.ingredients.length} ingredients`)
          setBulkIngredientsLoading(false)
          return
        }
      }
      
      // Fallback: simple line-by-line parsing
      const lines = bulkIngredientsText
        .split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 0)
      
      const fallbackIngredients: Ingredient[] = lines.map(line => {
        const match = line.match(/^(\d+(?:\.\d+)?)\s*(g|kg|ml|l|cup|cups|tbsp|tsp|oz|lb|piece|pieces|clove|cloves|pinch|dash|bunch|can|cans)?\s+(.+)$/i)
        if (match) {
          return {
            quantity: parseFloat(match[1]),
            unit: (match[2] || '').toLowerCase(),
            name: match[3].trim()
          }
        }
        return { name: line, quantity: 0, unit: '' }
      })
      
      if (fallbackIngredients.length > 0) {
        setIngredients(fallbackIngredients)
        setBulkIngredientsText('')
        setShowBulkIngredientsInput(false)
        toast.success(`Added ${fallbackIngredients.length} ingredients (AI unavailable, used basic parsing)`)
      } else {
        toast.error('Failed to parse ingredients. Please try again.')
      }
    } catch (error) {
      console.error('Error parsing bulk ingredients:', error)
      toast.error('Failed to parse ingredients. Please try again.')
    } finally {
      setBulkIngredientsLoading(false)
    }
  }

  const addInstruction = () => {
    setInstructions(prev => [...prev, ''])
  }

  const removeInstruction = (index: number) => {
    setInstructions(prev => prev.filter((_, i) => i !== index))
  }

  const updateInstruction = (index: number, value: string) => {
    setInstructions(prev =>
      prev.map((step, i) => (i === index ? value : step))
    )
  }

  const parseBulkInstructions = () => {
    if (!bulkInstructions.trim()) return
    
    // Split by newlines and filter out empty lines
    const steps = bulkInstructions
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
    
    if (steps.length > 0) {
      setInstructions(steps)
      setBulkInstructions('')
      setShowBulkInput(false)
      toast.success(`Added ${steps.length} instruction steps`)
    }
  }

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const clearImage = () => {
    setImageFile(null)
    setImagePreview(null)
    setImageUrl('')
  }

  // Nutrition calculation function - now called manually
  const recalculateNutrition = useCallback(async () => {
    const servingsNum = parseInt(servings) || 1
    const validIngredients = ingredients.filter(ing => ing.name.trim() && ing.quantity > 0)
    
    if (validIngredients.length === 0) {
      setUnmatchedIngredients([])
      return
    }
    
    setNutritionLoading(true)
    setUnmatchedIngredients(getUnmatchedIngredients(validIngredients))
    
    try {
      const result = await calculateRecipeNutritionAsync(validIngredients, servingsNum)
      
      if (result) {
        setNutrition(result.nutrition)
        setNutritionSource(result.source)
        setNutritionDetails(result.details || [])
      }
    } catch (error) {
      console.error('Error calculating nutrition:', error)
      toast.error('Failed to calculate nutrition')
    } finally {
      setNutritionLoading(false)
    }
  }, [ingredients, servings])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!name.trim()) {
      toast.error('Recipe name is required')
      return
    }
    if (selectedCategories.length === 0) {
      toast.error('Please select at least one category')
      return
    }
    if (ingredients.some(i => !i.name.trim())) {
      toast.error('Please fill in all ingredient names')
      return
    }
    if (instructions.some(s => !s.trim())) {
      toast.error('Please fill in all instruction steps')
      return
    }

    const slug = await generateSlug(name)
    
    onSubmit({
      name: name.trim(),
      slug,
      description: description.trim(),
      category: selectedCategories,
      prep_time: parseInt(prepTime) || 0,
      cook_time: parseInt(cookTime) || 0,
      servings: parseInt(servings) || 1,
      ingredients: ingredients.filter(i => i.name.trim()),
      instructions: instructions.filter(s => s.trim()),
      image_url: imageUrl.trim() || null,
      video_url: videoUrl.trim() || null,
      nutrition,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
          </Link>
          <h1 className="font-[family-name:var(--font-dm-serif)] text-2xl md:text-3xl font-bold text-[#2d2a26]">
            {isEditing ? 'Edit Recipe' : 'Add New Recipe'}
          </h1>
        </div>
        <Button 
          type="submit" 
          disabled={isSubmitting}
          className="bg-[#8b9a7d] hover:bg-[#7a896c] text-white"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <ChefHat className="h-4 w-4 mr-2" />
              {isEditing ? 'Update Recipe' : 'Create Recipe'}
            </>
          )}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Info */}
          <div className="bg-white rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="font-semibold text-lg text-[#2d2a26]">Basic Information</h2>
            
            <div className="space-y-2">
              <Label htmlFor="name">Recipe Name *</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Classic Spaghetti Carbonara"
                className="rounded-xl"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief description of the recipe..."
                rows={3}
                className="rounded-xl resize-none"
              />
            </div>

            <div className="space-y-2">
              <Label>Categories *</Label>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => toggleCategory(category)}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                      selectedCategories.includes(category)
                        ? 'bg-[#8b9a7d] text-white'
                        : 'bg-[#f0ebe3] text-[#8b8680] hover:bg-[#e0dbd3]'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Time & Servings */}
          <div className="bg-white rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="font-semibold text-lg text-[#2d2a26]">Time & Servings</h2>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="prepTime">Prep Time (min)</Label>
                <Input
                  id="prepTime"
                  type="number"
                  value={prepTime}
                  onChange={(e) => setPrepTime(e.target.value)}
                  placeholder="15"
                  className="rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cookTime">Cook Time (min)</Label>
                <Input
                  id="cookTime"
                  type="number"
                  value={cookTime}
                  onChange={(e) => setCookTime(e.target.value)}
                  placeholder="30"
                  className="rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="servings">Servings</Label>
                <Input
                  id="servings"
                  type="number"
                  value={servings}
                  onChange={(e) => setServings(e.target.value)}
                  placeholder="4"
                  className="rounded-xl"
                />
              </div>
            </div>
          </div>

          {/* Ingredients */}
          <div className="bg-white rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-lg text-[#2d2a26]">Ingredients</h2>
              <div className="flex items-center gap-2">
                <Button 
                  type="button" 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setShowBulkIngredientsInput(!showBulkIngredientsInput)}
                  className="text-[#8b8680] hover:text-[#2d2a26]"
                >
                  {showBulkIngredientsInput ? 'Hide Bulk Paste' : 'Bulk Paste'}
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={addIngredient}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add
                </Button>
              </div>
            </div>

            {/* Bulk Paste Textarea for Ingredients */}
            {showBulkIngredientsInput && (
              <div className="space-y-3 p-4 bg-[#f8f6f3] rounded-xl border border-[#d4cfc7]">
                <Label className="text-sm text-[#2d2a26]">
                  Paste all ingredients here (format: "quantity unit name")
                </Label>
                <Textarea
                  value={bulkIngredientsText}
                  onChange={(e) => setBulkIngredientsText(e.target.value)}
                  placeholder="2 L milk&#10;2 tbsp cream&#10;2 tbsp lemon juice&#10;1 pinch salt"
                  rows={6}
                  className="rounded-xl resize-none"
                />
                <p className="text-xs text-[#8b8680]">
                  Supports: g, kg, ml, l, cup, tbsp, tsp, oz, lb, piece, clove, pinch, etc.
                </p>
                <div className="flex items-center gap-2">
                  <Button 
                    type="button" 
                    variant="secondary" 
                    size="sm"
                    onClick={parseBulkIngredients}
                    disabled={!bulkIngredientsText.trim() || bulkIngredientsLoading}
                  >
                    {bulkIngredientsLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Parsing...
                      </>
                    ) : (
                      'Parse with AI'
                    )}
                  </Button>
                  <Button 
                    type="button" 
                    variant="ghost" 
                    size="sm"
                    onClick={() => {
                      setBulkIngredientsText('')
                      setShowBulkIngredientsInput(false)
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}
            
            <div className="space-y-3">
              {ingredients.map((ingredient, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex gap-2 items-center"
                >
                  <Input
                    value={ingredient.quantity && ingredient.unit && ingredient.unit !== 'g' 
                      ? `${ingredient.quantity} ${ingredient.unit} ${ingredient.name}`
                      : ingredient.quantity && ingredient.quantity > 0 && ingredient.unit === 'g' && ingredient.name
                        ? `${ingredient.quantity} ${ingredient.name}`
                        : ingredient.name}
                    onChange={(e) => {
                      const text = e.target.value
                      // Parse format: "quantity unit name"
                      const units = ['g', 'kg', 'mg', 'ml', 'l', 'cup', 'cups', 'tbsp', 'tsp', 'oz', 'lb', 'lbs', 'pint', 'quart', 'gal', 'piece', 'pieces', 'clove', 'cloves', 'slice', 'slices', 'pinch', 'dash', 'bunch', 'bunches', 'can', 'cans', 'packet', 'packets', 'bottle', 'bottles']
                      const regex = new RegExp(`^(\\d+(?:\\.\\d+)?)\\s*(${units.join('|')})\\s+(.+)$`, 'i')
                      const match = text.match(regex)
                      
                      if (match) {
                        updateIngredient(index, 'quantity', parseFloat(match[1]))
                        updateIngredient(index, 'unit', match[2].toLowerCase())
                        updateIngredient(index, 'name', match[3].trim())
                      } else {
                        // Check if it starts with a number but no unit
                        const numberMatch = text.match(/^(\d+(?:\.\d+)?)\s+(.+)$/)
                        if (numberMatch) {
                          updateIngredient(index, 'quantity', parseFloat(numberMatch[1]))
                          updateIngredient(index, 'unit', '')
                          updateIngredient(index, 'name', numberMatch[2].trim())
                        } else {
                          // Just name, no quantity
                          updateIngredient(index, 'quantity', 0)
                          updateIngredient(index, 'unit', '')
                          updateIngredient(index, 'name', text)
                        }
                      }
                    }}
                    placeholder="e.g., 2 L milk or 3 large onions, sliced"
                    className="flex-1 rounded-xl"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeIngredient(index)}
                    className="shrink-0 text-red-500 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </motion.div>
              ))}
            </div>

            {/* Calculate Nutrition Button */}
            <div className="pt-4 border-t border-[#f0ebe3]">
              <Button
                type="button"
                onClick={recalculateNutrition}
                disabled={nutritionLoading || ingredients.filter(ing => ing.name.trim() && ing.quantity > 0).length === 0}
                className="w-full bg-gradient-to-r from-[#8b9a7d] to-[#a3b18a] hover:from-[#7a896c] hover:to-[#92a079] text-white shadow-md hover:shadow-lg transition-all duration-200"
              >
                {nutritionLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Analyzing with AI...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Calculate Nutrition
                  </>
                )}
              </Button>
              <p className="text-xs text-[#8b8680] mt-2 text-center">
                Uses AI to analyze ingredients and calculate nutrition values
              </p>
            </div>
          </div>

          {/* Instructions */}
          <div className="bg-white rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-lg text-[#2d2a26]">Instructions</h2>
              <div className="flex items-center gap-2">
                <Button 
                  type="button" 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setShowBulkInput(!showBulkInput)}
                  className="text-[#8b8680] hover:text-[#2d2a26]"
                >
                  {showBulkInput ? 'Hide Bulk Paste' : 'Bulk Paste'}
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={addInstruction}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Step
                </Button>
              </div>
            </div>

            {/* Bulk Paste Textarea */}
            {showBulkInput && (
              <div className="space-y-3 p-4 bg-[#f8f6f3] rounded-xl border border-[#d4cfc7]">
                <Label className="text-sm text-[#2d2a26]">
                  Paste all instructions here (each step on a new line)
                </Label>
                <Textarea
                  value={bulkInstructions}
                  onChange={(e) => setBulkInstructions(e.target.value)}
                  placeholder="Step 1: Pour milk...&#10;Step 2: Heat until...&#10;Step 3: Add lemon juice..."
                  rows={6}
                  className="rounded-xl resize-none"
                />
                <div className="flex items-center gap-2">
                  <Button 
                    type="button" 
                    variant="secondary" 
                    size="sm"
                    onClick={parseBulkInstructions}
                    disabled={!bulkInstructions.trim()}
                  >
                    Split into Steps
                  </Button>
                  <Button 
                    type="button" 
                    variant="ghost" 
                    size="sm"
                    onClick={() => {
                      setBulkInstructions('')
                      setShowBulkInput(false)
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}
            
            <div className="space-y-3">
              {instructions.map((step, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-3"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#8b9a7d] text-white font-bold text-sm">
                    {index + 1}
                  </div>
                  <Textarea
                    value={step}
                    onChange={(e) => updateInstruction(index, e.target.value)}
                    placeholder={`Step ${index + 1}...`}
                    rows={2}
                    className="flex-1 rounded-xl resize-none"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeInstruction(index)}
                    className="shrink-0 text-red-500 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Recipe Image - Upload Primary */}
          <div className="bg-white rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-lg text-[#2d2a26]">Recipe Image (Optional)</h2>
              <div className="flex items-center gap-1 bg-[#f0ebe3] rounded-lg p-1">
                <button
                  type="button"
                  onClick={() => setImageInputType('upload')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    imageInputType === 'upload'
                      ? 'bg-white text-[#2d2a26] shadow-sm'
                      : 'text-[#8b8680] hover:text-[#2d2a26]'
                  }`}
                >
                  <Upload className="h-4 w-4" />
                  Upload
                </button>
                <button
                  type="button"
                  onClick={() => setImageInputType('url')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    imageInputType === 'url'
                      ? 'bg-white text-[#2d2a26] shadow-sm'
                      : 'text-[#8b8680] hover:text-[#2d2a26]'
                  }`}
                >
                  <LinkIcon className="h-4 w-4" />
                  Link
                </button>
              </div>
            </div>

            {imageInputType === 'upload' ? (
              <div className="space-y-3">
                {!imagePreview ? (
                  <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-[#d4cfc7] rounded-xl cursor-pointer hover:border-[#8b9a7d] hover:bg-[#f8f6f3] transition-colors">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <Upload className="h-8 w-8 text-[#8b8680] mb-2" />
                      <p className="text-sm text-[#2d2a26]">Click to upload image</p>
                      <p className="text-xs text-[#8b8680] mt-1">PNG, JPG, GIF up to 5MB</p>
                    </div>
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={handleImageFileChange}
                    />
                  </label>
                ) : (
                  <div className="relative aspect-video rounded-xl overflow-hidden">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={clearImage}
                      className="absolute top-2 right-2 p-1.5 bg-white/90 hover:bg-white rounded-full shadow-sm transition-colors"
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="imageUrl">Image URL</Label>
                  <Input
                    id="imageUrl"
                    value={imageUrl}
                    onChange={(e) => {
                      setImageUrl(e.target.value)
                      setImagePreview(e.target.value || null)
                    }}
                    placeholder="https://..."
                    className="rounded-xl"
                  />
                </div>
                {imageUrl && (
                  <div className="relative aspect-video rounded-xl overflow-hidden">
                    <img
                      src={imageUrl}
                      alt="Preview"
                      className="w-full h-full object-cover"
                      onError={() => setImagePreview(null)}
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Video URL */}
          <div className="bg-white rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="font-semibold text-lg text-[#2d2a26]">Video (Optional)</h2>
            <div className="space-y-2">
              <Label htmlFor="videoUrl">YouTube/Vimeo URL</Label>
              <Input
                id="videoUrl"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://youtube.com/watch?v=..."
                className="rounded-xl"
              />
            </div>
          </div>

          {/* Nutrition Facts - AI Powered */}
          <div className="bg-white rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-lg text-[#2d2a26]">Nutrition (per serving)</h2>
              <div className="flex items-center gap-2">
                {nutritionLoading ? (
                  <div className="flex items-center gap-2 text-[#8b8680]">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-xs">Analyzing...</span>
                  </div>
                ) : (
                  <>
                    {nutritionSource === 'llm' && (
                      <Badge variant="secondary" className="bg-purple-100 text-purple-700 text-xs">
                        AI Powered
                      </Badge>
                    )}
                    {nutritionSource === 'database' && (
                      <Badge variant="secondary" className="bg-blue-100 text-blue-700 text-xs">
                        Database
                      </Badge>
                    )}
                    <div className="flex items-center gap-1 text-[#8b8680]">
                      <Calculator className="h-4 w-4" />
                      <span className="text-xs">Auto</span>
                    </div>
                  </>
                )}
              </div>
            </div>
            
            {/* Unmatched ingredients warning */}
            {unmatchedIngredients.length > 0 && (
              <div className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm">
                <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
                <div className="text-amber-800">
                  <p className="font-medium">Some ingredients not recognized:</p>
                  <p className="text-xs mt-1">{unmatchedIngredients.join(', ')}</p>
                  <p className="text-xs mt-1 text-amber-600">Try using standard names like "rice" instead of regional terms</p>
                </div>
              </div>
            )}
            
            {/* LLM Notes */}
            {nutritionDetails.length > 0 && (
              <div className="flex items-start gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm">
                <div className="h-4 w-4 text-blue-600 mt-0.5 shrink-0">ℹ️</div>
                <div className="text-blue-800">
                  {nutritionDetails.map((note, i) => (
                    <p key={i} className="text-xs">{note}</p>
                  ))}
                </div>
              </div>
            )}
            
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs text-[#8b8680]">Calories</Label>
                <div className="h-9 px-3 py-2 bg-[#f0ebe3] rounded-lg text-sm font-medium text-[#2d2a26] flex items-center">
                  {nutritionLoading ? (
                    <span className="text-[#8b8680]">...</span>
                  ) : nutrition.calories !== null ? (
                    `${Math.round(nutrition.calories)} kcal`
                  ) : (
                    '-'
                  )}
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-[#8b8680]">Total Fat (g)</Label>
                <div className="h-9 px-3 py-2 bg-[#f0ebe3] rounded-lg text-sm font-medium text-[#2d2a26] flex items-center">
                  {nutritionLoading ? (
                    <span className="text-[#8b8680]">...</span>
                  ) : nutrition.total_fat !== null ? (
                    `${nutrition.total_fat}g`
                  ) : (
                    '-'
                  )}
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-[#8b8680]">Carbs (g)</Label>
                <div className="h-9 px-3 py-2 bg-[#f0ebe3] rounded-lg text-sm font-medium text-[#2d2a26] flex items-center">
                  {nutritionLoading ? (
                    <span className="text-[#8b8680]">...</span>
                  ) : nutrition.total_carbohydrates !== null ? (
                    `${nutrition.total_carbohydrates}g`
                  ) : (
                    '-'
                  )}
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-[#8b8680]">Protein (g)</Label>
                <div className="h-9 px-3 py-2 bg-[#f0ebe3] rounded-lg text-sm font-medium text-[#2d2a26] flex items-center">
                  {nutritionLoading ? (
                    <span className="text-[#8b8680]">...</span>
                  ) : nutrition.protein !== null ? (
                    `${nutrition.protein}g`
                  ) : (
                    '-'
                  )}
                </div>
              </div>
            </div>
            <Separator />
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="space-y-1">
                <Label className="text-xs text-[#8b8680]">Vit A (%)</Label>
                <div className="h-8 px-2 py-1.5 bg-[#f0ebe3] rounded-lg text-sm font-medium text-[#2d2a26] flex items-center">
                  {nutritionLoading ? (
                    <span className="text-[#8b8680]">...</span>
                  ) : nutrition.vitamin_a !== null ? (
                    `${Math.round(nutrition.vitamin_a)}%`
                  ) : (
                    '-'
                  )}
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-[#8b8680]">Vit C (%)</Label>
                <div className="h-8 px-2 py-1.5 bg-[#f0ebe3] rounded-lg text-sm font-medium text-[#2d2a26] flex items-center">
                  {nutritionLoading ? (
                    <span className="text-[#8b8680]">...</span>
                  ) : nutrition.vitamin_c !== null ? (
                    `${Math.round(nutrition.vitamin_c)}%`
                  ) : (
                    '-'
                  )}
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-[#8b8680]">Calcium (%)</Label>
                <div className="h-8 px-2 py-1.5 bg-[#f0ebe3] rounded-lg text-sm font-medium text-[#2d2a26] flex items-center">
                  {nutritionLoading ? (
                    <span className="text-[#8b8680]">...</span>
                  ) : nutrition.calcium !== null ? (
                    `${Math.round(nutrition.calcium)}%`
                  ) : (
                    '-'
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  )
}
