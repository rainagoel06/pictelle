export type Length = 'short' | 'medium' | 'detailed'
export type Style = 'natural' | 'creative' | 'professional'

export type CaptionType = 'altText' | 'socialCaption' | 'shortDescription' | 'detailedDescription'
export type CaptionTone = 'natural' | 'creative' | 'professional' | 'friendly' | 'storytelling'

export type StoryLength = 'short' | 'medium' | 'long'
export type StoryTone = 'warm' | 'creative' | 'adventurous' | 'emotional' | 'whimsical'

export type CaptionStudioResult = {
  type: CaptionType
  tone: CaptionTone
  content: string
}

export type StoryFrameResult = {
  length: StoryLength
  tone: StoryTone
  story: string
}

export type Insights = {
  caption: string
  alt_text: string
  social_caption: string
  tags: string[]
  objects: string[]
  scene: string
  colors: string[]
  has_people: boolean
  story?: string
}

export type Analysis = Insights & {
  id: string
  thumbnail: string
  length: string
  style: string
  favorite: boolean
  generations: number
  created_at: string
}

export const LANGUAGES = ['Spanish', 'French', 'German', 'Italian', 'Portuguese', 'Hindi', 'Japanese', 'Korean', 'Chinese', 'Arabic']

