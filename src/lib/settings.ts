import { siteConfig } from '@/config/site'
import { supabaseAdmin, isRealSupabaseConfigured } from './supabase-client'
import { loadJsonFile, saveJsonFile } from './persistent-store'

export interface SystemSettings {
  app_url: string
  support_email: string
  sender_email: string
  company_name: string
  company_phone: string
  company_address?: string
  handling_fee_percentage?: number
  express_speed_fee_percentage?: number
  next_day_air_fee_percentage?: number
  fragile_fee_percentage?: number
  valuable_fee_percentage?: number
  perishable_fee_percentage?: number
  hazardous_fee_percentage?: number
  minimum_route_fare?: number
  // Manual Bank Payment & Fallback Transfer Settings
  manual_payment_enabled?: boolean
  bank_name?: string
  account_number?: string
  account_name?: string
  payment_instructions?: string
  sort_code?: string
  swift_code?: string
  updated_at?: string
}

const DEFAULT_SETTINGS: SystemSettings = {
  app_url: process.env.NEXT_PUBLIC_APP_URL || siteConfig.url || 'https://finishlogistics.com',
  support_email: process.env.SUPPORT_EMAIL || siteConfig.supportEmail || 'support@finishlogistics.com',
  sender_email: process.env.SENDER_EMAIL || siteConfig.senderEmail || 'Finish Logistics Updates <updates@finishlogistics.com>',
  company_name: process.env.COMPANY_NAME || siteConfig.companyName || 'Finish Logistics Inc.',
  company_phone: process.env.COMPANY_PHONE || siteConfig.companyPhone || '+1 (800) 555-0199',
  company_address: process.env.COMPANY_ADDRESS || siteConfig.companyAddress || 'Headquarters & Global Cargo Operations Hub, 100 Logistics Way, Airport Cargo City',
  handling_fee_percentage: 5,
  express_speed_fee_percentage: 20,
  next_day_air_fee_percentage: 50,
  fragile_fee_percentage: 5,
  valuable_fee_percentage: 0,
  perishable_fee_percentage: 5,
  hazardous_fee_percentage: 5,
  minimum_route_fare: 5000,
  manual_payment_enabled: true,
  bank_name: process.env.COMPANY_BANK_NAME || 'Zenith Bank Plc',
  account_number: process.env.COMPANY_ACCOUNT_NUMBER || '1018492019',
  account_name: process.env.COMPANY_ACCOUNT_NAME || 'Finish Logistics Services Ltd',
  payment_instructions: process.env.COMPANY_PAYMENT_INSTRUCTIONS || 'Please include your Tracking Number (AWB) in the transfer description or narration. Once transferred, submit your transaction reference or receipt below for immediate clearance.',
  sort_code: '057150013',
  swift_code: 'ZEIBNGLA',
  updated_at: new Date().toISOString(),
}

// In-Memory & File-Backed Storage for Persistent Runtime Environments
let inMemorySettings: SystemSettings = loadJsonFile<SystemSettings>('system_settings.json', DEFAULT_SETTINGS)

/**
 * Retrieves the current active system settings.
 * Prioritizes database records (if configured), falling back to in-memory state and env variables.
 */
export async function getSystemSettings(): Promise<SystemSettings> {
  if (isRealSupabaseConfigured) {
    try {
      const { data, error } = await supabaseAdmin
        .from('system_settings')
        .select('*')
        .eq('id', 'default')
        .single()

      if (!error && data) {
        return {
          app_url: data.app_url || inMemorySettings.app_url,
          support_email: data.support_email || inMemorySettings.support_email,
          sender_email: data.sender_email || inMemorySettings.sender_email,
          company_name: data.company_name || inMemorySettings.company_name,
          company_phone: data.company_phone || inMemorySettings.company_phone,
          company_address: data.company_address || inMemorySettings.company_address,
          handling_fee_percentage: data.handling_fee_percentage !== undefined ? data.handling_fee_percentage : inMemorySettings.handling_fee_percentage,
          express_speed_fee_percentage: data.express_speed_fee_percentage !== undefined ? data.express_speed_fee_percentage : inMemorySettings.express_speed_fee_percentage,
          next_day_air_fee_percentage: data.next_day_air_fee_percentage !== undefined ? data.next_day_air_fee_percentage : inMemorySettings.next_day_air_fee_percentage,
          fragile_fee_percentage: data.fragile_fee_percentage !== undefined ? data.fragile_fee_percentage : inMemorySettings.fragile_fee_percentage,
          valuable_fee_percentage: data.valuable_fee_percentage !== undefined ? data.valuable_fee_percentage : inMemorySettings.valuable_fee_percentage,
          minimum_route_fare: data.minimum_route_fare !== undefined ? data.minimum_route_fare : inMemorySettings.minimum_route_fare,
          manual_payment_enabled: data.manual_payment_enabled !== undefined ? Boolean(data.manual_payment_enabled) : inMemorySettings.manual_payment_enabled,
          bank_name: data.bank_name || inMemorySettings.bank_name,
          account_number: data.account_number || inMemorySettings.account_number,
          account_name: data.account_name || inMemorySettings.account_name,
          payment_instructions: data.payment_instructions || inMemorySettings.payment_instructions,
          sort_code: data.sort_code || inMemorySettings.sort_code,
          swift_code: data.swift_code || inMemorySettings.swift_code,
          updated_at: data.updated_at || inMemorySettings.updated_at,
        }
      }
    } catch (err) {
      console.warn('Could not read system_settings from database, using cached runtime settings:', err)
    }
  }

  return { ...inMemorySettings }
}

/**
 * Updates system settings in the database (or in-memory cache).
 */
export async function updateSystemSettings(
  updates: Partial<SystemSettings>
): Promise<SystemSettings> {
  const updatedRecord: SystemSettings = {
    app_url: updates.app_url?.trim() || inMemorySettings.app_url,
    support_email: updates.support_email?.trim() || inMemorySettings.support_email,
    sender_email: updates.sender_email?.trim() || inMemorySettings.sender_email,
    company_name: updates.company_name?.trim() || inMemorySettings.company_name,
    company_phone: updates.company_phone?.trim() || inMemorySettings.company_phone,
    company_address: updates.company_address?.trim() || inMemorySettings.company_address,
    handling_fee_percentage: updates.handling_fee_percentage !== undefined ? Number(updates.handling_fee_percentage) : inMemorySettings.handling_fee_percentage,
    express_speed_fee_percentage: updates.express_speed_fee_percentage !== undefined ? Number(updates.express_speed_fee_percentage) : inMemorySettings.express_speed_fee_percentage,
    next_day_air_fee_percentage: updates.next_day_air_fee_percentage !== undefined ? Number(updates.next_day_air_fee_percentage) : inMemorySettings.next_day_air_fee_percentage,
    fragile_fee_percentage: updates.fragile_fee_percentage !== undefined ? Number(updates.fragile_fee_percentage) : inMemorySettings.fragile_fee_percentage,
    valuable_fee_percentage: updates.valuable_fee_percentage !== undefined ? Number(updates.valuable_fee_percentage) : inMemorySettings.valuable_fee_percentage,
    minimum_route_fare: updates.minimum_route_fare !== undefined ? Number(updates.minimum_route_fare) : inMemorySettings.minimum_route_fare,
    manual_payment_enabled: updates.manual_payment_enabled !== undefined ? Boolean(updates.manual_payment_enabled) : inMemorySettings.manual_payment_enabled,
    bank_name: updates.bank_name?.trim() ?? inMemorySettings.bank_name,
    account_number: updates.account_number?.trim() ?? inMemorySettings.account_number,
    account_name: updates.account_name?.trim() ?? inMemorySettings.account_name,
    payment_instructions: updates.payment_instructions?.trim() ?? inMemorySettings.payment_instructions,
    sort_code: updates.sort_code?.trim() ?? inMemorySettings.sort_code,
    swift_code: updates.swift_code?.trim() ?? inMemorySettings.swift_code,
    updated_at: new Date().toISOString(),
  }

  // Update in-memory state & persist to local storage
  inMemorySettings = { ...updatedRecord }
  saveJsonFile('system_settings.json', inMemorySettings)

  if (isRealSupabaseConfigured) {
    try {
      const { error } = await supabaseAdmin
        .from('system_settings')
        .upsert({
          id: 'default',
          app_url: updatedRecord.app_url,
          support_email: updatedRecord.support_email,
          sender_email: updatedRecord.sender_email,
          company_name: updatedRecord.company_name,
          company_phone: updatedRecord.company_phone,
          company_address: updatedRecord.company_address,
          handling_fee_percentage: updatedRecord.handling_fee_percentage,
          express_speed_fee_percentage: updatedRecord.express_speed_fee_percentage,
          manual_payment_enabled: updatedRecord.manual_payment_enabled,
          bank_name: updatedRecord.bank_name,
          account_number: updatedRecord.account_number,
          account_name: updatedRecord.account_name,
          payment_instructions: updatedRecord.payment_instructions,
          sort_code: updatedRecord.sort_code,
          swift_code: updatedRecord.swift_code,
          updated_at: updatedRecord.updated_at,
        })

      if (error) {
        console.warn('Error saving system_settings to database:', error.message)
      }
    } catch (err) {
      console.warn('Could not persist system_settings to database:', err)
    }
  }

  return { ...inMemorySettings }
}
