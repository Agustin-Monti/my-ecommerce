'use client'

import { useState } from 'react'
import StoreInfoSettings from './StoreInfoSettings'
import ShippingSettings from './ShippingSettings'
import NewsletterSettings from './NewsletterSettings'
import GeneralSettings from './GeneralSettings'

interface SettingsFormProps {
  settings: any
  onUpdate: (settings: any) => void
}

export default function SettingsForm({ settings, onUpdate }: SettingsFormProps) {
  return (
    <div className="space-y-6">
      <StoreInfoSettings settings={settings} onUpdate={onUpdate} />
      <ShippingSettings settings={settings} onUpdate={onUpdate} />
      <NewsletterSettings settings={settings} onUpdate={onUpdate} />
      <GeneralSettings settings={settings} onUpdate={onUpdate} />
    </div>
  )
}