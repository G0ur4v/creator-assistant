export type Currency = 'INR' | 'USD' | 'EUR' | 'GBP'
export type Profile = {
  name: string; email: string; address: string; logo: string; pan: string
  upi: string; bank: string; ifsc: string; paymentLink: string
}
export type Line = { id: string; label: string; quantity: number; rate: number }
export type Invoice = {
  brand: string; contact: string; email: string; address: string; taxId: string
  issue: string; due: string; currency: Currency; lines: Line[]
  tax: number; discount: number; deduct: boolean; tds: number
}
export type Rates = {
  platform: 'Instagram' | 'YouTube'; followers: number; views: number; engagement: number
  niche: string; currency: Currency; paid: boolean; exclusive: boolean; raw: boolean
  paidPercent: number; exclusivePercent: number; rawPercent: number
}
export type MediaKit = {
  photo: string; name: string; handle: string; bio: string; niches: string
  followers: number; reach: number; views: number; engagement: number
  ages: string; locations: string; gender: string; brands: string
  theme: 'light' | 'dark'
}
export type Contract = {
  creator: string; brand: string; campaign: string; deliverables: string
  deadline: string; revisions: number; usage: number; payment: string; kill: boolean
}
