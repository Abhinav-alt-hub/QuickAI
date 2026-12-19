import React, { useEffect } from 'react'
import { PricingTable } from '@clerk/react'
import { useLocation } from 'react-router-dom'

const Plan = () => {
  const { hash } = useLocation()

  useEffect(() => {
    if (hash === '#plan') {
      document.getElementById('plan')?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [hash])

  return (
    <div id='plan' className='max-w-2xl mx-auto z-20 my-30'>
      <div className='text-center'>
        <h2 className='text-slate-700 text-[42px] font-semibold'>Choose Your Plan</h2>
        <p className='text-gray-500 max-w-lg mx-auto'>
          Start for free and scale up as you grow. Find the perfect plan for your content creation needs.
        </p>
      </div>

      <div className='mt-14 max-sm:mx-8'>
        <PricingTable />
      </div>
    </div>
  )
}

export default Plan
