'use client'

import { Nutrition } from '@/types/recipe'

interface NutritionFactsProps {
  nutrition: Nutrition
  servings: number
  adjustedServings?: number
}

// FDA Daily Values based on 2000 calorie diet
const DAILY_VALUES = {
  totalFat: 78, // g
  saturatedFat: 20, // g
  cholesterol: 300, // mg
  sodium: 2300, // mg
  potassium: 4700, // mg
  totalCarbohydrates: 275, // g
  dietaryFiber: 28, // g
  protein: 50, // g
}

export function NutritionFacts({ nutrition, servings, adjustedServings = servings }: NutritionFactsProps) {
  const ratio = adjustedServings / servings

  const scaleValue = (value: number | null): number | null => {
    if (value === null) return null
    return Math.round(value * ratio * 10) / 10
  }

  const calculatePercentDV = (value: number | null, dailyValue: number): string => {
    if (value === null) return 'N/A'
    const adjustedValue = value * ratio
    const percent = Math.round((adjustedValue / dailyValue) * 100)
    return `${percent}%`
  }

  const scaledNutrition = {
    calories: scaleValue(nutrition.calories),
    totalFat: scaleValue(nutrition.total_fat),
    saturatedFat: scaleValue(nutrition.saturated_fat),
    polyunsaturatedFat: scaleValue(nutrition.polyunsaturated_fat),
    monounsaturatedFat: scaleValue(nutrition.monounsaturated_fat),
    transFat: scaleValue(nutrition.trans_fat),
    cholesterol: scaleValue(nutrition.cholesterol),
    sodium: scaleValue(nutrition.sodium),
    potassium: scaleValue(nutrition.potassium),
    totalCarbohydrates: scaleValue(nutrition.total_carbohydrates),
    dietaryFiber: scaleValue(nutrition.dietary_fiber),
    sugars: scaleValue(nutrition.sugars),
    addedSugars: scaleValue(nutrition.added_sugars),
    sugarAlcohols: scaleValue(nutrition.sugar_alcohols),
    protein: scaleValue(nutrition.protein),
  }

  const formatValue = (value: number | null, unit: string): string => {
    if (value === null) return 'N/A'
    const isEstimated = nutrition.estimated_fields?.some(field => {
      const fieldMap: Record<string, string> = {
        calories: 'calories',
        total_fat: 'totalFat',
        saturated_fat: 'saturatedFat',
        polyunsaturated_fat: 'polyunsaturatedFat',
        monounsaturated_fat: 'monounsaturatedFat',
        trans_fat: 'transFat',
        cholesterol: 'cholesterol',
        sodium: 'sodium',
        potassium: 'potassium',
        total_carbohydrates: 'totalCarbohydrates',
        dietary_fiber: 'dietaryFiber',
        sugars: 'sugars',
        added_sugars: 'addedSugars',
        sugar_alcohols: 'sugarAlcohols',
        protein: 'protein',
      }
      return fieldMap[field] === unit
    })
    return `${value}${unit}${isEstimated ? '*' : ''}`
  }

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="bg-white border-2 border-[#2d2a26] rounded-lg p-4 md:p-6 shadow-lg">
        {/* Header */}
        <div className="border-b-4 border-[#2d2a26] pb-2 mb-3">
          <h2 className="font-bold text-3xl md:text-4xl text-[#2d2a26]">Nutrition Facts</h2>
          <p className="text-sm text-[#8b8680] mt-1">
            Serving size: 1 serving ({adjustedServings} {adjustedServings === 1 ? 'serving' : 'servings'} adjusted)
          </p>
        </div>

        {/* Calories */}
        <div className="flex items-baseline justify-between border-b border-[#2d2a26] pb-2 mb-2">
          <div>
            <span className="font-bold text-lg">Amount per serving</span>
          </div>
        </div>
        <div className="flex items-baseline justify-between border-b-8 border-[#2d2a26] pb-2 mb-2">
          <div className="flex items-baseline gap-2">
            <span className="font-bold text-2xl md:text-3xl">Calories</span>
          </div>
          <span className="font-bold text-3xl md:text-4xl">
            {scaledNutrition.calories !== null ? Math.round(scaledNutrition.calories) : 'N/A'}
          </span>
        </div>

        {/* % Daily Value Header */}
        <div className="text-right text-sm font-bold mb-1">
          % Daily Value*
        </div>

        {/* Nutrients */}
        <div className="space-y-1 text-sm border-b-4 border-[#2d2a26] pb-3">
          {/* Total Fat */}
          <div className="flex justify-between border-b border-[#e8e4df] py-1">
            <div className="flex gap-2">
              <span className="font-bold">Total Fat</span>
              <span>{formatValue(scaledNutrition.totalFat, 'g')}</span>
            </div>
            <span className="font-bold">
              {calculatePercentDV(nutrition.total_fat, DAILY_VALUES.totalFat)}
            </span>
          </div>

          {/* Saturated Fat */}
          <div className="flex justify-between pl-4 border-b border-[#e8e4df] py-1">
            <div className="flex gap-2">
              <span>Saturated Fat</span>
              <span>{formatValue(scaledNutrition.saturatedFat, 'g')}</span>
            </div>
            <span className="font-bold">
              {calculatePercentDV(nutrition.saturated_fat, DAILY_VALUES.saturatedFat)}
            </span>
          </div>

          {/* Trans Fat */}
          <div className="flex justify-between pl-4 border-b border-[#e8e4df] py-1">
            <div className="flex gap-2">
              <span>Trans Fat</span>
              <span>{formatValue(scaledNutrition.transFat, 'g')}</span>
            </div>
            <span></span>
          </div>

          {/* Polyunsaturated Fat */}
          <div className="flex justify-between pl-4 border-b border-[#e8e4df] py-1">
            <div className="flex gap-2">
              <span>Polyunsaturated Fat</span>
              <span>{formatValue(scaledNutrition.polyunsaturatedFat, 'g')}</span>
            </div>
            <span></span>
          </div>

          {/* Monounsaturated Fat */}
          <div className="flex justify-between pl-4 border-b border-[#e8e4df] py-1">
            <div className="flex gap-2">
              <span>Monounsaturated Fat</span>
              <span>{formatValue(scaledNutrition.monounsaturatedFat, 'g')}</span>
            </div>
            <span></span>
          </div>

          {/* Cholesterol */}
          <div className="flex justify-between border-b border-[#e8e4df] py-1">
            <div className="flex gap-2">
              <span className="font-bold">Cholesterol</span>
              <span>{formatValue(scaledNutrition.cholesterol, 'mg')}</span>
            </div>
            <span className="font-bold">
              {calculatePercentDV(nutrition.cholesterol, DAILY_VALUES.cholesterol)}
            </span>
          </div>

          {/* Sodium */}
          <div className="flex justify-between border-b border-[#e8e4df] py-1">
            <div className="flex gap-2">
              <span className="font-bold">Sodium</span>
              <span>{formatValue(scaledNutrition.sodium, 'mg')}</span>
            </div>
            <span className="font-bold">
              {calculatePercentDV(nutrition.sodium, DAILY_VALUES.sodium)}
            </span>
          </div>

          {/* Potassium */}
          <div className="flex justify-between border-b border-[#e8e4df] py-1">
            <div className="flex gap-2">
              <span>Potassium</span>
              <span>{formatValue(scaledNutrition.potassium, 'mg')}</span>
            </div>
            <span></span>
          </div>

          {/* Total Carbohydrates */}
          <div className="flex justify-between border-b border-[#e8e4df] py-1">
            <div className="flex gap-2">
              <span className="font-bold">Total Carbohydrates</span>
              <span>{formatValue(scaledNutrition.totalCarbohydrates, 'g')}</span>
            </div>
            <span className="font-bold">
              {calculatePercentDV(nutrition.total_carbohydrates, DAILY_VALUES.totalCarbohydrates)}
            </span>
          </div>

          {/* Dietary Fiber */}
          <div className="flex justify-between pl-4 border-b border-[#e8e4df] py-1">
            <div className="flex gap-2">
              <span>Dietary Fiber</span>
              <span>{formatValue(scaledNutrition.dietaryFiber, 'g')}</span>
            </div>
            <span className="font-bold">
              {calculatePercentDV(nutrition.dietary_fiber, DAILY_VALUES.dietaryFiber)}
            </span>
          </div>

          {/* Sugars */}
          <div className="flex justify-between pl-4 border-b border-[#e8e4df] py-1">
            <div className="flex gap-2">
              <span>Sugars</span>
              <span>{formatValue(scaledNutrition.sugars, 'g')}</span>
            </div>
            <span></span>
          </div>

          {/* Added Sugars */}
          <div className="flex justify-between pl-4 border-b border-[#e8e4df] py-1">
            <div className="flex gap-2">
              <span className="italic">Includes Added Sugars</span>
              <span>{formatValue(scaledNutrition.addedSugars, 'g')}</span>
            </div>
            <span></span>
          </div>

          {/* Sugar Alcohols */}
          <div className="flex justify-between pl-4 border-b border-[#e8e4df] py-1">
            <div className="flex gap-2">
              <span>Sugar Alcohols</span>
              <span>{formatValue(scaledNutrition.sugarAlcohols, 'g')}</span>
            </div>
            <span></span>
          </div>

          {/* Protein */}
          <div className="flex justify-between py-1">
            <div className="flex gap-2">
              <span className="font-bold">Protein</span>
              <span>{formatValue(scaledNutrition.protein, 'g')}</span>
            </div>
            <span className="font-bold">
              {calculatePercentDV(nutrition.protein, DAILY_VALUES.protein)}
            </span>
          </div>
        </div>

        {/* Vitamins */}
        <div className="grid grid-cols-4 gap-2 text-xs md:text-sm pt-3 border-b border-[#2d2a26] pb-3">
          <div className="text-center">
            <div className="font-bold">Vitamin A</div>
            <div>{nutrition.vitamin_a !== null ? `${Math.round(nutrition.vitamin_a * ratio)}%` : 'N/A'}</div>
          </div>
          <div className="text-center">
            <div className="font-bold">Vitamin C</div>
            <div>{nutrition.vitamin_c !== null ? `${Math.round(nutrition.vitamin_c * ratio)}%` : 'N/A'}</div>
          </div>
          <div className="text-center">
            <div className="font-bold">Calcium</div>
            <div>{nutrition.calcium !== null ? `${Math.round(nutrition.calcium * ratio)}%` : 'N/A'}</div>
          </div>
          <div className="text-center">
            <div className="font-bold">Iron</div>
            <div>{nutrition.iron !== null ? `${Math.round(nutrition.iron * ratio)}%` : 'N/A'}</div>
          </div>
        </div>

        {/* Vitamin D */}
        <div className="flex justify-between py-1 text-sm border-b-4 border-[#2d2a26]">
          <div className="flex gap-2">
            <span className="font-bold">Vitamin D</span>
          </div>
          <span>{nutrition.vitamin_d !== null ? `${Math.round(nutrition.vitamin_d * ratio)}%` : 'N/A'}</span>
        </div>

        {/* Footnote */}
        <div className="text-xs text-[#8b8680] mt-3 space-y-1">
          <p>* The % Daily Value (DV) tells you how much a nutrient in a serving of food contributes to a daily diet. 2,000 calories a day is used for general nutrition advice.</p>
          {nutrition.estimated_fields && nutrition.estimated_fields.length > 0 && (
            <p>* Estimated values based on ingredient analysis.</p>
          )}
        </div>
      </div>
    </div>
  )
}
