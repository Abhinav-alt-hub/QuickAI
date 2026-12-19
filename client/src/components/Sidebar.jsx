import { useAuth, useClerk, useUser } from '@clerk/react'
import { Crown, Eraser, FileText, Hash, House, Image, Lock, LogOut, Scissors, SquarePen, Target, Users } from 'lucide-react'
import React from 'react'
import { NavLink } from 'react-router-dom'
import toast from 'react-hot-toast'

const navItems = [
  { to: '/ai', label: 'Dashboard', Icon: House, premium: false },
  { to: '/ai/write-article', label: 'Write Article', Icon: SquarePen, premium: false },
  { to: '/ai/blog-titles', label: 'Blog Titles', Icon: Hash, premium: false },
  { to: '/ai/generate-images', label: 'Generate Images', Icon: Image, premium: true },
  { to: '/ai/remove-background', label: 'Remove Background', Icon: Eraser, premium: true },
  { to: '/ai/remove-object', label: 'Remove Object', Icon: Scissors, premium: true },
  { to: '/ai/review-resume', label: 'Review Resume', Icon: FileText, premium: true },
  { to: '/ai/ats-score', label: 'ATS Matcher', Icon: Target, premium: true },
  { to: '/ai/community', label: 'Community', Icon: Users, premium: false },
]

const Sidebar = ({ sidebar, setSidebar }) => {
  const { user } = useUser()
  const { has, isLoaded } = useAuth()
  const { signOut, openUserProfile } = useClerk()

  const isPremium = Boolean(isLoaded && has && has({ plan: 'premium' }))

  const handleNavClick = (e, item) => {
    if (item.premium && !isPremium) {
      e.preventDefault()
      setSidebar(false)
      toast.error('Upgrade to Premium to use this feature')
      return
    }
    setSidebar(false)
  }

  return (
    <div
      className={`w-60 h-full bg-white border-r border-gray-200 flex flex-col justify-between items-center max-sm:absolute top-14 bottom-0 z-10 ${
        sidebar ? 'translate-x-0' : 'max-sm:-translate-x-full'
      } transition-all duration-300 ease-in-out`}
    >
      <div className='my-7 w-full'>
        <img src={user.imageUrl} alt='User avatar' className='w-13 rounded-full mx-auto' />
        <h1 className='mt-1 text-center'>{user.fullName}</h1>
        <div className='px-6 mt-5 text-sm text-gray-600 font-medium'>
          {navItems.map((item) => {
            const { to, label, Icon, premium } = item
            const isLocked = premium && !isPremium

            return (
              <NavLink
                key={to}
                to={to}
                end={to === '/ai'}
                onClick={(e) => handleNavClick(e, item)}
                className={({ isActive }) =>
                  `px-3.5 py-2.5 flex items-center justify-between gap-2 rounded ${
                    isActive && !isLocked
                      ? 'bg-gradient-to-r from-[#3C81F6] to-[#9234EA] text-white'
                      : isLocked
                      ? 'text-gray-400 hover:bg-gray-50'
                      : 'hover:bg-gray-50'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className='flex items-center gap-3'>
                      <Icon className={`w-4 h-4 ${isActive && !isLocked ? 'text-white' : ''}`} />
                      {label}
                    </span>
                    {isLocked && <Lock className='w-3.5 h-3.5 text-gray-400 shrink-0' />}
                  </>
                )}
              </NavLink>
            )
          })}
        </div>
      </div>

      <div className='w-full mt-auto border-t border-gray-200 p-4 px-7 flex items-center justify-between'>
        <div onClick={openUserProfile} className='flex gap-2 items-center cursor-pointer'>
          <img src={user.imageUrl} className='w-8 rounded-full' alt='' />
          <div>
            <h1 className='text-sm font-medium'>{user.fullName}</h1>
            <p className='text-xs text-gray-500 flex items-center gap-1'>
              {isPremium ? (
                <>
                  <Crown className='w-3 h-3 text-amber-500' />
                  <span className='font-medium text-purple-600'>Premium</span>
                  <span>Plan</span>
                </>
              ) : (
                <span>Free Tier</span>
              )}
            </p>
          </div>
        </div>
        <LogOut
          onClick={signOut}
          className='w-4.5 text-gray-400 hover:text-gray-700 transition cursor-pointer'
        />
      </div>
    </div>
  )
}

export default Sidebar
