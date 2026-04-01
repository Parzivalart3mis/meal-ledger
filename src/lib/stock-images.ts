'use server'

interface UnsplashImage {
  id: string
  urls: {
    regular: string
    small: string
  }
  alt_description: string | null
  user: {
    name: string
    links: {
      html: string
    }
  }
}

export async function searchStockImages(query: string): Promise<{ images: { url: string; attribution: string }[]; error: string | null }> {
  const accessKey = process.env.UNSPLASH_ACCESS_KEY
  
  if (!accessKey) {
    return { images: [], error: 'Unsplash API key not configured' }
  }

  try {
    const response = await fetch(
      `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=4&orientation=landscape`,
      {
        headers: {
          Authorization: `Client-ID ${accessKey}`,
        },
        next: { revalidate: 3600 }, // Cache for 1 hour
      }
    )

    if (!response.ok) {
      throw new Error(`Unsplash API error: ${response.status}`)
    }

    const data = await response.json()
    
    const images = data.results.map((img: UnsplashImage) => ({
      url: img.urls.regular,
      attribution: `Photo by ${img.user.name} on Unsplash`,
    }))

    return { images, error: null }
  } catch (error) {
    console.error('Stock image search error:', error)
    return { images: [], error: 'Failed to fetch stock images' }
  }
}
