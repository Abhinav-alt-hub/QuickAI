import { useAuth, useUser } from '@clerk/react'
import React from 'react'
import { AiToolsData } from '../assets/assets'
import { useNavigate } from 'react-router-dom'
import { Crown } from 'lucide-react'

const PREMIUM_PATHS = new Set([
  '/ai/generate-images',
  '/ai/remove-background',
  '/ai/remove-object',
  '/ai/review-resume',
  '/ai/ats-score',
])

const AiTools = () => {
  const navigate = useNavigate()
  const { user } = useUser()
  const { has, isLoaded } = useAuth()
  const isPremium = Boolean(isLoaded && has && has({ plan: 'premium' }))

  return (
    <div className='px-4 sm:px-20 xl:px-32 my-24'>
      <div className='text-center'>
        <h2 className='text-slate-700 text-[42px] font-semibold'>Powerful AI Tools</h2>
        <p className='text-gray-500 max-w-lg mx-auto'>
          Everything you need to create, enhance, and optimize your content with cutting-edge AI technology.
        </p>
      </div>

      <div className='flex flex-wrap mt-10 justify-center'>
        {AiToolsData.map((tool, index) => {
          const isLocked = PREMIUM_PATHS.has(tool.path) && !isPremium

          return (
            <div
              key={index}
              className='relative p-8 m-4 max-w-xs rounded-lg bg-[#FDFDFE] shadow-lg border border-gray-100 hover:-translate-y-1 transition-all duration-300 cursor-pointer'
              onClick={() => user && navigate(tool.path)}
            >
              {PREMIUM_PATHS.has(tool.path) && (
                <span
                  className={`absolute top-4 right-4 text-[11px] font-medium px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                    isLocked
                      ? 'bg-amber-50 text-amber-700 border border-amber-200'
                      : 'bg-purple-50 text-purple-700 border border-purple-200'
                  }`}
                >
                  <Crown className='w-3 h-3' />
                  Premium
                </span>
              )}
              <tool.Icon
                className='w-12 h-12 p-3 text-white rounded-xl'
                style={{ background: `linear-gradient(to bottom, ${tool.bg.from}, ${tool.bg.to})` }}
              />
              <h3 className='mt-6 mb-3 text-lg font-semibold'>{tool.title}</h3>
              <p className='text-gray-400 text-sm max-w-[95%]'>{tool.description}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default AiTools
