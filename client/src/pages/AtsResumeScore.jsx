import { CheckCircle2, Sparkles, Target, XCircle } from 'lucide-react'
import React, { useState } from 'react'
import axios from 'axios'
import { useAuth } from '@clerk/react'
import toast from 'react-hot-toast'

const AtsResumeScore = () => {
  const [resume, setResume] = useState(null)
  const [jobDescription, setJobDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [analysis, setAnalysis] = useState(null)

  const { getToken } = useAuth()

  const onSubmitHandler = async (e) => {
    e.preventDefault()
    try {
      setLoading(true)
      const formData = new FormData()
      formData.append('resume', resume)
      formData.append('jobDescription', jobDescription)
      const token = await getToken()

      const { data } = await axios.post('/api/ai/ats-resume-score', formData, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (data.success) {
        setAnalysis(data.analysis)
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message)
    } finally {
      setLoading(false)
    }
  }

  const score = Math.max(0, Math.min(100, Number(analysis?.score || 0)))
  const radius = 44
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (score / 100) * circumference
  const scoreColor = score >= 75 ? '#059669' : score >= 50 ? '#d97706' : '#dc2626'

  return (
    <div className='h-full overflow-y-scroll p-6 flex items-start flex-wrap gap-4 text-slate-700'>
      {/* Left col */}
      <form
        onSubmit={onSubmitHandler}
        className='w-full max-w-lg p-4 bg-white rounded-lg border border-gray-200'
      >
        <div className='flex items-center gap-3'>
          <Sparkles className='w-6 text-[#00DA83]' />
          <h1 className='text-xl font-semibold'>ATS Resume Matcher</h1>
        </div>

        <p className='mt-6 text-sm font-medium'>Upload Resume (PDF)</p>
        <input
          onChange={(e) => setResume(e.target.files[0])}
          type='file'
          accept='application/pdf'
          className='w-full p-2 px-3 mt-2 outline-none text-sm rounded-md border border-gray-300 text-gray-600'
          required
        />
        <p className='text-xs text-gray-500 font-light mt-1'>Supports PDF resume only (max 5MB).</p>

        <p className='mt-5 text-sm font-medium'>Target Job Description</p>
        <textarea
          onChange={(e) => setJobDescription(e.target.value)}
          value={jobDescription}
          rows={6}
          className='w-full p-2 px-3 mt-2 outline-none text-sm rounded-md border border-gray-300'
          placeholder='Paste the job description here to compare keywords and get your match score...'
          required
        />

        <button
          disabled={loading}
          className='w-full flex justify-center items-center gap-2 bg-gradient-to-r from-[#00DA83] to-[#009BB3] text-white px-4 py-2 mt-6 text-sm rounded-lg cursor-pointer disabled:opacity-60'
        >
          {loading ? (
            <span className='w-4 h-4 my-1 rounded-full border-2 border-t-transparent animate-spin'></span>
          ) : (
            <Target className='w-5' />
          )}
          Analyze Match Score
        </button>
      </form>

      {/* Right col */}
      <div className='w-full max-w-lg p-4 bg-white rounded-lg flex flex-col border border-gray-200 min-h-96 max-h-[650px]'>
        <div className='flex items-center gap-3'>
          <Target className='w-5 h-5 text-[#00DA83]' />
          <h1 className='text-xl font-semibold'>Match Report</h1>
        </div>

        {!analysis ? (
          <div className='flex-1 flex justify-center items-center'>
            <div className='text-sm flex flex-col items-center gap-5 text-gray-400 text-center'>
              <Target className='w-9 h-9' />
              <p>Upload your resume and paste a job description to see your ATS score</p>
            </div>
          </div>
        ) : (
          <div className='mt-4 flex-1 overflow-y-scroll space-y-5 pr-1'>
            {/* Score ring + summary */}
            <div className='flex items-center gap-4 p-4 rounded-lg bg-gray-50 border border-gray-200'>
              <div className='relative w-24 h-24 shrink-0'>
                <svg className='w-24 h-24 -rotate-90' viewBox='0 0 100 100'>
                  <circle
                    cx='50'
                    cy='50'
                    r={radius}
                    fill='none'
                    stroke='#e5e7eb'
                    strokeWidth='9'
                  />
                  <circle
                    cx='50'
                    cy='50'
                    r={radius}
                    fill='none'
                    stroke={scoreColor}
                    strokeWidth='9'
                    strokeLinecap='round'
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                  />
                </svg>
                <div className='absolute inset-0 flex flex-col items-center justify-center'>
                  <span className='text-xl font-bold text-slate-800'>{score}%</span>
                  <span className='text-[10px] text-gray-500'>Match</span>
                </div>
              </div>
              <p className='text-sm text-slate-600 leading-relaxed'>{analysis.summary}</p>
            </div>

            {/* Matched keywords */}
            <div>
              <h3 className='text-sm font-semibold flex items-center gap-1.5 text-emerald-700 mb-2'>
                <CheckCircle2 className='w-4 h-4' /> Matched Keywords
              </h3>
              <div className='flex flex-wrap gap-2'>
                {(analysis.matchedKeywords || []).length === 0 ? (
                  <p className='text-xs text-gray-400'>No exact keyword matches found.</p>
                ) : (
                  analysis.matchedKeywords.map((kw) => (
                    <span
                      key={kw}
                      className='text-xs px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200'
                    >
                      {kw}
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* Missing keywords */}
            <div>
              <h3 className='text-sm font-semibold flex items-center gap-1.5 text-rose-700 mb-2'>
                <XCircle className='w-4 h-4' /> Missing Keywords
              </h3>
              <div className='flex flex-wrap gap-2'>
                {(analysis.missingKeywords || []).length === 0 ? (
                  <p className='text-xs text-gray-400'>Great — no major gaps detected!</p>
                ) : (
                  analysis.missingKeywords.map((kw) => (
                    <span
                      key={kw}
                      className='text-xs px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200'
                    >
                      {kw}
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* Improvements */}
            {(analysis.improvements || []).length > 0 && (
              <div>
                <h3 className='text-sm font-semibold text-slate-800 mb-2'>
                  Recommended Improvements
                </h3>
                <ul className='list-disc pl-5 space-y-1.5 text-sm text-slate-600'>
                  {analysis.improvements.map((tip, i) => (
                    <li key={i}>{tip}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default AtsResumeScore
