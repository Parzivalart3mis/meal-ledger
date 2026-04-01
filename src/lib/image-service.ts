'use server'

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB

// Mock image storage for development
const mockImageStore: Map<string, string> = new Map()

export async function uploadImage(file: File): Promise<{ url: string; error: string | null }> {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return { url: '', error: 'Invalid file type. Please upload JPEG, PNG, or WebP images.' }
  }

  if (file.size > MAX_FILE_SIZE) {
    return { url: '', error: 'File size too large. Maximum size is 5MB.' }
  }

  try {
    // For mock mode, create a data URL from the file
    const bytes = await file.arrayBuffer()
    const base64 = Buffer.from(bytes).toString('base64')
    const dataUrl = `data:${file.type};base64,${base64}`
    
    const id = `${Date.now()}-${Math.random().toString(36).substring(2, 15)}`
    mockImageStore.set(id, dataUrl)
    
    // Return a fake URL that we can use to retrieve the image
    return { url: `/mock-image/${id}`, error: null }
  } catch (error) {
    console.error('Upload error:', error)
    return { url: '', error: 'Failed to upload image. Please try again.' }
  }
}

export async function deleteImage(url: string): Promise<boolean> {
  const id = url.replace('/mock-image/', '')
  mockImageStore.delete(id)
  return true
}

// Helper to get mock image by ID
export async function getMockImage(id: string): Promise<string | null> {
  return mockImageStore.get(id) || null
}
