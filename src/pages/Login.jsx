import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Phone, Lock, ChevronRight, Loader2, ShieldCheck } from 'lucide-react';

export default function Login() {
    const { login } = useAuth();
    const [step, setStep] = useState(1); // 1: Phone, 2: OTP
    const [phone, setPhone] = useState('');
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);

    const handleRequestOTP = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch('/auth/request-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phone_number: phone })
            });
            if (res.ok) setStep(2);
            else alert("Failed to send OTP");
        } catch (err) {
            console.error(err);
            alert("Error sending OTP");
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOTP = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch('/auth/verify-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phone_number: phone, otp: otp })
            });
            if (res.ok) {
                const data = await res.json();
                login({ id: data.user_id, phone }, data.access_token);
            } else {
                alert("Invalid OTP");
            }
        } catch (err) {
            console.error(err);
            alert("Login Failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-emerald-600 to-green-700 flex flex-col items-center justify-center p-4">
            <div className="bg-white/10 backdrop-blur-md p-4 rounded-full mb-6">
                <ShieldCheck className="w-12 h-12 text-white" />
            </div>

            <div className="bg-white rounded-3xl p-8 w-full max-w-sm shadow-2xl">
                <h2 className="text-2xl font-bold text-gray-900 mb-2 text-center">
                    {step === 1 ? "Welcome Farmer" : "Verify Phone"}
                </h2>
                <p className="text-gray-500 text-sm mb-6 text-center">
                    {step === 1 ? "Enter your mobile number to access your account." : `Enter the OTP sent to ${phone}`}
                </p>

                {step === 1 ? (
                    <form onSubmit={handleRequestOTP} className="space-y-4">
                        <div className="relative">
                            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="tel"
                                required
                                pattern="[6-9][0-9]{9}"
                                maxLength="10"
                                placeholder="Mobile Number"
                                className="w-full pl-12 pr-4 py-4 bg-gray-50 rounded-xl border border-gray-200 focus:border-emerald-500 outline-none text-lg font-medium"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                            />
                        </div>
                        <button type="submit" disabled={loading} className="w-full bg-emerald-600 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 tap-active">
                            {loading ? <Loader2 className="animate-spin" /> : <>Get OTP <ChevronRight /></>}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleVerifyOTP} className="space-y-4">
                        <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                required
                                maxLength="4"
                                placeholder="Enter 4-digit OTP"
                                className="w-full pl-12 pr-4 py-4 bg-gray-50 rounded-xl border border-gray-200 focus:border-emerald-500 outline-none text-lg font-medium tracking-widest"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                            />
                        </div>
                        <button type="submit" disabled={loading} className="w-full bg-emerald-600 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 tap-active">
                            {loading ? <Loader2 className="animate-spin" /> : "Verify & Login"}
                        </button>
                        <button type="button" onClick={() => setStep(1)} className="w-full text-sm text-gray-500 py-2">Change Number</button>
                    </form>
                )}
            </div>

            <div className="mt-8 text-white/60 text-xs text-center">
                <p>Secure Government-Grade Encryption</p>
                <p>Data stored safely linked to your ID</p>
            </div>
        </div>
    );
}
