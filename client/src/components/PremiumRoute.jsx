import React from 'react'
import { useAuth } from '@clerk/react'
import { Crown } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const PremiumRoute = ({ children }) => {
  const { has, isLoaded } = useAuth()
  const navigate = useNavigate()

  if (!isLoaded) {
    return (
      <div className='flex justify-center items-center h-full'>
        <span className='w-10 h-10 rounded-full border-3 border-primary border-t-transparent animate-spin'></span>
      </div>
    )
  }

  const isPremium = Boolean(has && has({ plan: 'premium' }))

  if (isPremium) {
    return children
  }

  return (
    <div className='h-full flex items-center justify-center p-6'>
      <div className='max-w-md w-full bg-white border border-gray-200 rounded-xl p-8 text-center shadow-sm'>
        <div className='w-12 h-12 mx-auto rounded-full bg-gradient-to-br from-[#FF61C5] to-[#9E53EE] text-white flex items-center justify-center'>
          <Crown className='w-6 h-6' />
        </div>
        <h2 className='mt-4 text-xl font-semibold text-slate-800'>Premium Feature</h2>
        <p className='mt-2 text-sm text-gray-500'>
          This tool is available on the <span className='font-medium text-slate-700'>Premium Plan</span>.
          Your current <span className='font-medium text-slate-700'>Free Tier</span> includes
          Write Article, Blog Titles, Dashboard, and Community.
        </p>
        <div className='mt-6 flex flex-col sm:flex-row gap-3 justify-center'>
          <button
            onClick={() => navigate('/#plan')}
            className='px-5 py-2.5 text-sm font-medium text-white rounded-lg bg-gradient-to-r from-[#3C81F6] to-[#9234EA] cursor-pointer'
          >
            Upgrade to Premium
          </button>
          <button
            onClick={() => navigate('/ai')}
            className='px-5 py-2.5 text-sm font-medium text-slate-600 rounded-lg border border-gray-300 hover:bg-gray-50 cursor-pointer'
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  )
}

export default PremiumRoute
