'use client'

import { useState, useEffect, useRef } from 'react'
import { Globe, X, Search, ChevronDown, Check } from 'lucide-react'

const ALL_COUNTRIES = [
  'Afghanistan', 'Albania', 'Algeria', 'American Samoa', 'Andorra', 'Angola', 'Anguilla',
  'Antigua and Barbuda', 'Argentina', 'Armenia', 'Aruba', 'Australia', 'Austria', 'Azerbaijan',
  'Bahamas', 'Bahrain', 'Bangladesh', 'Barbados', 'Belgium', 'Belize', 'Benin', 'Bermuda',
  'Bhutan', 'Bolivia', 'Bonaire', 'Bosnia and Herzegovina', 'Botswana', 'Brazil', 'Brunei',
  'Bulgaria', 'Burkina Faso', 'Burundi',
  'Cambodia', 'Cameroon', 'Canada', 'Canary Islands', 'Cape Verde', 'Cayman Islands',
  'Central African Republic', 'Chad', 'Channel Islands', 'Chile', "China, People's Republic",
  'Colombia', 'Comoros', 'Congo', 'Congo, The Democratic Republic of', 'Cook Islands',
  'Costa Rica', 'Croatia', 'Cuba', 'Curacao', 'Cyprus', 'Czech Republic',
  'Denmark', 'Djibouti', 'Dominica', 'Dominican Republic',
  'East Timor', 'Ecuador', 'Egypt', 'El Salvador', 'Eritrea', 'Estonia', 'Ethiopia',
  'Falkland Islands', 'Faroe Islands', 'Fiji', 'Finland', 'France', 'French Polynesia',
  'Gabon', 'Gambia', 'Georgia', 'Germany', 'Ghana', 'Gibraltar', 'Global', 'Greece',
  'Greenland', 'Grenada', 'Guadeloupe', 'Guam', 'Guatemala', 'Guernsey', 'Guiana (French)',
  'Guinea-Bissau', 'Guinea-Equatorial', 'Guinea Republic', 'Guyana',
  'Haiti', 'Honduras', 'Hong Kong, SAR China', 'Hungary',
  'Iceland', 'India', 'Indonesia', 'Iran', 'Iraq', 'Ireland, Republic of', 'Israel', 'Italy', 'Ivory Coast',
  'Jamaica', 'Japan', 'Jersey', 'Jordan',
  'Kazakhstan', 'Kenya', 'Kiribati', 'Korea, Republic of', 'Korea, The D.P.R of', 'Kosovo', 'Kuwait', 'Kyrgyzstan',
  'Laos', 'Latvia', 'Lebanon', 'Lesotho', 'Liberia', 'Libya', 'Liechtenstein', 'Lithuania', 'Luxembourg',
  'Macau, SAR China', 'Madagascar', 'Malawi', 'Malaysia', 'Maldives', 'Mali', 'Malta',
  'Marshall Islands', 'Martinique', 'Mauritania', 'Mauritius', 'Mayotte', 'Mexico', 'Micronesia',
  'Moldova, Republic of', 'Monaco', 'Mongolia', 'Montenegro', 'Montserrat', 'Morocco', 'Mozambique', 'Myanmar',
  'Namibia', 'Nauru', 'Nepal', 'Netherlands', 'Netherlands Antilles', 'Nevis', 'New Caledonia',
  'New Zealand', 'Nicaragua', 'Niger', 'Nigeria', 'Niue', 'Northern Mariana Islands',
  'North Macedonia, Republic of', 'Norway',
  'Oman',
  'Pakistan', 'Palau', 'Panama', 'Papua New Guinea', 'Paraguay', 'Peru', 'Philippines', 'Poland', 'Portugal', 'Puerto Rico',
  'Qatar',
  'Reunion', 'Romania', 'Russian Federation', 'Rwanda',
  'Saipan', 'Samoa', 'San Marino', 'Sao Tome and Principe', 'Saudi Arabia', 'Senegal',
  'Serbia', 'Seychelles', 'Sierra Leone', 'Singapore', 'Slovakia', 'Slovenia', 'Solomon Islands',
  'Somalia', 'Somaliland', 'South Africa', 'South Sudan', 'Spain', 'Sri Lanka',
  'St. Barthelemy', 'St. Croix', 'St. Eustatius', 'St. Helena', 'St. John', 'St. Kitts',
  'St. Lucia', 'St. Maarten', 'St. Thomas', 'St. Vincent', 'Sudan', 'Suriname', 'Swaziland',
  'Sweden', 'Switzerland', 'Syria',
  'Tahiti', 'Taiwan, China', 'Tajikistan', 'Tanzania', 'Thailand', 'Togo', 'Tonga', 'Tortola',
  'Trinidad and Tobago', 'Tunisia', 'Turkey', 'Turkmenistan', 'Turks and Caicos Islands', 'Tuvalu',
  'Uganda', 'Ukraine', 'United Arab Emirates', 'United Kingdom', 'United States of America', 'Uruguay', 'Uzbekistan',
  'Vanuatu', 'Venezuela', 'Vietnam', 'Virgin Islands (British)', 'Virgin Islands (US)',
  'Yemen',
  'Zambia', 'Zimbabwe',
]

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWYZ'.split('')

interface Props {
  defaultCountry: { code: string; name: string }
  /** compact = shown inside header; standalone = larger standalone button */
  variant?: 'header' | 'standalone'
}

export default function LocationSelector({ defaultCountry, variant = 'header' }: Props) {
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState(defaultCountry.name)
  const [search, setSearch] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  // Load persisted selection on mount
  useEffect(() => {
    const saved = localStorage.getItem('finish-selected-country') || localStorage.getItem('finish-selected-country')
    if (saved) setSelected(saved)
  }, [])

  // Focus search when modal opens
  useEffect(() => {
    if (open) {
      setTimeout(() => searchRef.current?.focus(), 50)
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
      setSearch('')
    }
    return () => { document.body.style.overflow = '' }
  }, [open])

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [])

  const handleSelect = (country: string) => {
    setSelected(country)
    localStorage.setItem('finish-selected-country', country)
    setOpen(false)
  }

  const filtered = search.trim()
    ? ALL_COUNTRIES.filter(c => c.toLowerCase().includes(search.toLowerCase()))
    : ALL_COUNTRIES

  const grouped = LETTERS.reduce<Record<string, string[]>>((acc, letter) => {
    const matches = filtered.filter(c => c.toUpperCase().startsWith(letter))
    if (matches.length) acc[letter] = matches
    return acc
  }, {})

  const activeLetters = Object.keys(grouped)

  const scrollToLetter = (letter: string) => {
    const el = document.getElementById(`loc-section-${letter}`)
    if (el && listRef.current) {
      listRef.current.scrollTo({ top: el.offsetTop - 4, behavior: 'smooth' })
    }
  }

  return (
    <>
      {/* Trigger Button */}
      <button
        onClick={() => setOpen(true)}
        aria-label="Change country or territory"
        className={
          variant === 'header'
            ? 'flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-white text-xs font-bold transition-colors cursor-pointer'
            : 'flex items-center gap-2 px-4 py-2 border border-gray-300 rounded text-sm font-semibold text-gray-700 hover:border-finish-red hover:text-finish-red transition-colors bg-white'
        }
      >
        <Globe className="w-3.5 h-3.5 flex-shrink-0 text-finish-red" />
        <span className="max-w-[120px] truncate">{selected}</span>
        <ChevronDown className="w-3 h-3 flex-shrink-0 opacity-60" />
      </button>

      {/* Modal Overlay */}
      {open && (
        <div
          className="fixed inset-0 z-[9999] bg-black/60 flex items-center justify-center p-4"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Choose your location"
        >
          <div
            className="bg-white w-full max-w-2xl rounded-lg shadow-2xl overflow-hidden flex flex-col"
            style={{ maxHeight: '85vh' }}
            onClick={e => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-finish-charcoal text-white px-6 py-4 flex items-center justify-between flex-shrink-0">
              <div>
                <h2 className="font-black text-lg">Choose your location</h2>
                <p className="text-gray-400 text-xs mt-0.5">Select your market from the list below</p>
              </div>
              <button
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="w-8 h-8 flex items-center justify-center rounded hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Auto-detected notice */}
            <div className="px-6 py-3 bg-finish-yellow/20 border-b border-finish-yellow/40 flex items-center gap-2 flex-shrink-0">
              <Globe className="w-4 h-4 text-finish-charcoal flex-shrink-0" />
              <p className="text-xs text-finish-charcoal">
                <span className="font-bold">Auto-detected location:</span> {defaultCountry.name}
                {selected !== defaultCountry.name && (
                  <button onClick={() => handleSelect(defaultCountry.name)} className="ml-2 underline text-finish-red font-bold">
                    Reset to detected
                  </button>
                )}
              </p>
            </div>

            {/* Search */}
            <div className="px-6 py-4 border-b border-gray-100 flex-shrink-0">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  ref={searchRef}
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search country or territory..."
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-finish-red focus:border-finish-red"
                />
              </div>
            </div>

            {/* Letter jump bar */}
            {!search && (
              <div className="px-6 py-2.5 border-b border-gray-100 flex flex-wrap gap-x-3 gap-y-1 flex-shrink-0">
                <span className="text-xs text-gray-400 font-semibold mr-1">Jump to:</span>
                {activeLetters.map(letter => (
                  <button
                    key={letter}
                    onClick={() => scrollToLetter(letter)}
                    className="text-xs font-bold text-finish-red hover:underline"
                  >
                    {letter}
                  </button>
                ))}
              </div>
            )}

            {/* Country List */}
            <div ref={listRef} className="overflow-y-auto flex-1 px-2">
              {activeLetters.length === 0 && (
                <p className="text-center text-gray-400 text-sm py-10">No countries found for &ldquo;{search}&rdquo;</p>
              )}
              {activeLetters.map(letter => (
                <div key={letter} id={`loc-section-${letter}`}>
                  <div className="sticky top-0 bg-gray-50 border-y border-gray-100 px-4 py-1.5 z-10">
                    <span className="text-xs font-black text-finish-charcoal uppercase tracking-wider">{letter}</span>
                  </div>
                  <ul>
                    {grouped[letter].map(country => {
                      const isSelected = country === selected
                      return (
                        <li key={country}>
                          <button
                            onClick={() => handleSelect(country)}
                            className={`w-full text-left px-5 py-2.5 text-sm flex items-center justify-between rounded transition-colors ${
                              isSelected
                                ? 'bg-finish-yellow/30 text-finish-charcoal font-bold'
                                : 'text-gray-700 hover:bg-gray-50 hover:text-finish-red'
                            }`}
                          >
                            <span>{country}</span>
                            {isSelected && <Check className="w-4 h-4 text-finish-red flex-shrink-0" />}
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
