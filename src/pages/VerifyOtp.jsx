import React, { useState, useEffect, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { ShieldCheck, ArrowLeft, RefreshCw } from 'lucide-react'
import { showToast } from '../utils/toast'
import api from '../api'

const OtpInput = ({ value, onChange }) => {
    const inputsRef = useRef([])
    const digits = value.split('')

    const handleKeyDown = (e, idx) => {
        if (e.key === 'Backspace') {
            if (digits[idx]) {
                const next = [...digits]
                next[idx] = ''
                onChange(next.join(''))
            } else if (idx > 0) {
                inputsRef.current[idx - 1]?.focus()
            }
        }
    }

    const handleChange = (e, idx) => {
        const val = e.target.value.replace(/\D/g, '').slice(-1)
        const next = [...digits]
        next[idx] = val
        onChange(next.join(''))
        if (val && idx < 5) {
            inputsRef.current[idx + 1]?.focus()
        }
    }

    const handlePaste = (e) => {
        e.preventDefault()
        const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
        onChange(pasted.padEnd(6, '').slice(0, 6))
    }

    return (
        <div className="flex gap-3 justify-center" onPaste={handlePaste}>
            {[0, 1, 2, 3, 4, 5].map((idx) => (
                <input
                    key={idx}
                    ref={(el) => (inputsRef.current[idx] = el)}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digits[idx] || ''}
                    onChange={(e) => handleChange(e, idx)}
                    onKeyDown={(e) => handleKeyDown(e, idx)}
                    className={`w-12 h-14 text-center text-xl font-bold border-2 rounded-xl outline-none transition-all duration-200
            ${digits[idx]
                            ? 'border-blue-500 bg-blue-50 text-blue-700 shadow-sm shadow-blue-100'
                            : 'border-gray-200 bg-gray-50 text-gray-800 focus:border-blue-400 focus:bg-white'
                        }`}
                />
            ))}
        </div>
    )
}

const VerifyOtp = () => {
    const navigate = useNavigate()
    const [otp, setOtp] = useState('')
    const [verifying, setVerifying] = useState(false)
    const [countdown, setCountdown] = useState(60)
    const email = localStorage.getItem('resetEmail')

    useEffect(() => {
        if (!email) {
            showToast.error('Please enter your email first')
            navigate('/forgot-password')
        }
    }, [email, navigate])

    useEffect(() => {
        if (countdown <= 0) return
        const timer = setTimeout(() => setCountdown((c) => c - 1), 1000)
        return () => clearTimeout(timer)
    }, [countdown])

    const handleVerifyOtp = async (e) => {
        e.preventDefault()
        if (otp.length !== 6) return showToast.error('Please enter the 6-digit OTP')

        setVerifying(true)
        try {
            await api.post('/auth/verify-otp', { email, otp })
            showToast.success('OTP verified!')
            navigate('/reset-password')
        } catch (err) {
            showToast.error(err.response?.data?.message || 'Invalid OTP. Please try again.')
        } finally {
            setVerifying(false)
        }
    }

    const handleResendOtp = async () => {
        try {
            await api.post('/auth/forgot-password', { email })
            showToast.success('New OTP sent!')
            setCountdown(60)
            setOtp('')
        } catch (err) {
            showToast.error('Failed to resend OTP')
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-50 to-indigo-100 flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                <button
                    onClick={() => navigate('/forgot-password')}
                    className="flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-6 transition-colors duration-200 font-medium"
                >
                    <ArrowLeft size={18} />
                    Back
                </button>

                <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
                    <div className="p-8">
                        <div className="text-center mb-7">
                            <div className="w-16 h-16 bg-gradient-to-br from-violet-100 to-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                <ShieldCheck className="text-indigo-600" size={30} />
                            </div>
                            <h1 className="text-2xl font-bold text-gray-900 mb-1">Enter OTP</h1>
                            <p className="text-gray-500 text-sm">
                                We sent a 6-digit code to <strong className="text-indigo-600 font-semibold">{email}</strong>
                            </p>
                        </div>

                        <form onSubmit={handleVerifyOtp} className="space-y-6">
                            <OtpInput value={otp} onChange={setOtp} />

                            <button
                                type="submit"
                                disabled={verifying || otp.length !== 6}
                                className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold rounded-xl hover:from-indigo-700 hover:to-violet-700 transition-all duration-200 disabled:opacity-60 shadow-md shadow-indigo-200 text-sm"
                            >
                                {verifying ? 'Verifying…' : 'Verify OTP'}
                            </button>
                        </form>

                        <div className="mt-5 text-center">
                            {countdown > 0 ? (
                                <p className="text-sm text-gray-500">
                                    Resend OTP in <span className="font-semibold text-indigo-600">{countdown}s</span>
                                </p>
                            ) : (
                                <button
                                    onClick={handleResendOtp}
                                    className="flex items-center gap-1.5 mx-auto text-sm text-indigo-600 hover:text-indigo-800 font-medium transition-colors"
                                >
                                    <RefreshCw size={14} />
                                    Resend OTP
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default VerifyOtp
