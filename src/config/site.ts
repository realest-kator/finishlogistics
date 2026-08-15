export interface SiteConfig {
  name: string
  description: string
  url: string
  supportEmail: string
  senderEmail: string
  companyName: string
  companyPhone: string
  companyAddress: string
}

export const siteConfig: SiteConfig = {
  name: process.env.NEXT_PUBLIC_APP_NAME || 'Finish Logistics',
  description: 'Global Goods Shipping and Logistics Tracking - Fast, reliable worldwide freight and express delivery tracking.',
  url: process.env.NEXT_PUBLIC_APP_URL || 'https://finishlogistics.com',
  supportEmail: process.env.SUPPORT_EMAIL || 'support@finishlogistics.com',
  senderEmail: process.env.SENDER_EMAIL || 'Finish Logistics Updates <updates@finishlogistics.com>',
  companyName: process.env.COMPANY_NAME || 'Finish Logistics Inc.',
  companyPhone: process.env.COMPANY_PHONE || '+1 (800) 555-0199',
  companyAddress: process.env.COMPANY_ADDRESS || 'Headquarters & Global Cargo Operations Hub, 100 Logistics Way, Airport Cargo City',
}
