import React from 'react'
import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import Layout from './pages/Layout'
import Dashboard from './pages/Dashboard'
import WriteArticle from './pages/WriteArticle'
import BlogTitles from './pages/BlogTitles'
import Community from './pages/Community'
import ReviewResume from './pages/ReviewResume'
import AtsResumeScore from './pages/AtsResumeScore'
import RemoveObject from './pages/RemoveObject'
import RemoveBackground from './pages/RemoveBackground'
import GenerateImages from './pages/GenerateImage'
import PremiumRoute from './components/PremiumRoute'
import { Toaster } from 'react-hot-toast'

const App = () => {
  return (
    <div>
      <Toaster />
      <Routes>
        <Route path='/' element={<Home />} />
        <Route path='/ai' element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path='write-article' element={<WriteArticle />} />
          <Route path='blog-titles' element={<BlogTitles />} />
          <Route path='generate-images' element={<PremiumRoute><GenerateImages /></PremiumRoute>} />
          <Route path='remove-background' element={<PremiumRoute><RemoveBackground /></PremiumRoute>} />
          <Route path='remove-object' element={<PremiumRoute><RemoveObject /></PremiumRoute>} />
          <Route path='review-resume' element={<PremiumRoute><ReviewResume /></PremiumRoute>} />
          <Route path='ats-score' element={<PremiumRoute><AtsResumeScore /></PremiumRoute>} />
          <Route path='community' element={<Community />} />
        </Route>
      </Routes>
    </div>
  )
}

export default App
