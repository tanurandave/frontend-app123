import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Mail, ArrowLeft } from 'lucide-react'
import { showToast } from '../utils/toast'
import api from '../api'

const ForgotPassword = () => {
    const navigate = useNavigate()
    const [email, setEmail] = useState('')
    const [loading, setLoading] = useState(false)

    const handleSendOtp = async (e) => {
        e.preventDefault()
        if (!email.trim()) return showToast.error('Please enter your email address')
        
        setLoading(true)
        try {
            await api.post('/auth/forgot-password', { email })
            showToast.success('OTP sent! Check your inbox.')
            localStorage.setItem('resetEmail', email)
            navigate('/verify-otp')
        } catch (err) {
            showToast.error(err.response?.data?.message || 'Failed to send OTP. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-50 to-indigo-100 flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                <button
                    onClick={() => navigate('/login')}
                    className="flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-6 transition-colors duration-200 font-medium"
                >
                    <ArrowLeft size={18} />
                    Back to Login
                </button>

                <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
                    <div className="p-8">
                        <div className="text-center mb-7">
                            <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                <Mail className="text-blue-600" size={30} />
                            </div>
                            <h1 className="text-2xl font-bold text-gray-900 mb-1">Forgot Password?</h1>
                            <p className="text-gray-500 text-sm">
                                Enter your registered email. We'll send you a one-time password.
                            </p>
                        </div>

                        <form onSubmit={handleSendOtp} className="space-y-5">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                                    Email Address
                                </label>
                                <div className="relative">
                                    <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="you@example.com"
                                        className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition text-sm bg-gray-50 focus:bg-white"
                                        required
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 disabled:opacity-60 shadow-md shadow-blue-200 text-sm"
                            >
                                {loading ? 'Sending OTP…' : 'Send OTP'}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ForgotPassword
