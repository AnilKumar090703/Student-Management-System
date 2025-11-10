"use client"

import type React from "react"
import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Eye, EyeOff, User, Lock } from "lucide-react"
import { Button } from "@/components/ui/button"

interface LoginPageProps {
  onSwitchToRegister: () => void
}

export default function LoginPage({ onSwitchToRegister }: LoginPageProps) {
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    role: "STUDENT", // default role
    rememberMe: false,
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.username) {
      newErrors.username = "Username is required"
    }
    if (!formData.password) {
      newErrors.password = "Password is required"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return

    try {
      setLoading(true)
      console.log('[LOGIN] Attempting login with:', { username: formData.username, role: formData.role });
      
      const response = await fetch('http://localhost:8080/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username: formData.username, password: formData.password, role: formData.role }),
      });

      console.log('[LOGIN] Response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('[LOGIN] Error response:', errorText);
        throw new Error('Invalid credentials');
      }

      const data = await response.json();
      console.log('[LOGIN] Success! Response data:', data);
      
      localStorage.setItem('token', data.token);
      if (data.role) {
        localStorage.setItem('role', data.role);
        localStorage.setItem('userRole', data.role.toLowerCase()); // Dashboard expects 'userRole' in lowercase
      }
      if (data.student) localStorage.setItem('student', JSON.stringify(data.student));
      // Always store a username so dashboards can show it when a Student profile
      // isn't available. Prefer student email/rollNumber if backend returned a student.
      const storedUsername = (data.student && (data.student.email || data.student.rollNumber)) || formData.username;
      localStorage.setItem('username', storedUsername);
      localStorage.setItem('userName', storedUsername); // Dashboard expects 'userName'
      if (formData.rememberMe) {
        localStorage.setItem('remembered_username', formData.username);
      }

      console.log('[LOGIN] LocalStorage updated, redirecting to dashboard...');

      // If a `next` query param is present, return there first (preserve deep-links)
      const next = searchParams?.get("next")
      if (next) {
        // basic safety: ensure next is a relative path
        try {
          const url = new URL(next, window.location.origin)
          if (url.origin === window.location.origin) {
            console.log('[LOGIN] Redirecting to next:', url.pathname);
            router.push(url.pathname + url.search + url.hash)
            return
          }
        } catch (e) {
          // invalid URL - ignore and fallback to role redirect
          console.log('[LOGIN] Invalid next URL, using role redirect');
        }
      }

      // Redirect by role (fallback)
      const role = data.role || 'STUDENT'
      console.log('[LOGIN] Redirecting to role dashboard:', role);
      if (role === 'STUDENT') router.push('/student')
      else if (role === 'FACULTY') router.push('/faculty')
      else router.push('/admin')
    } catch (error) {
      console.error('[LOGIN] Login failed:', error);
      setErrors({ username: "Invalid credentials. Please try again." });
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
  const { name, type } = e.target
    const value = type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }))
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{
        backgroundImage:
          "url(https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-IlUBHF0BwOIAMiYsK3VJPocyhC8bQq.png)",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed",
      }}
    >
      <div className="absolute inset-0 bg-black/30 -z-20" />

      <div className="absolute inset-0 -z-20">
        {/* Generate random stars */}
        {[...Array(50)].map((_, i) => (
          <div
            key={`star-${i}`}
            className={`star star-${["small", "medium", "large"][Math.floor(Math.random() * 3)]}`}
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 70}%`,
              animationDelay: `${Math.random() * 3}s`,
            }}
          />
        ))}

        {/* Plus stars */}
        {[...Array(15)].map((_, i) => (
          <div
            key={`plus-star-${i}`}
            className="star plus-star"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 60}%`,
              animationDelay: `${Math.random() * 3}s`,
              opacity: 0.6,
            }}
          />
        ))}
      </div>

      {/* Login Card Container */}
      <div className="w-full max-w-md relative z-10">
        <div className="glass p-8 md:p-10 space-y-6 rounded-3xl border-2 border-white/30">
          {/* Header */}
          <div className="space-y-3 text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-white text-balance">Login</h1>
            <p className="text-sm text-white/80">Student Management System</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Role Selector */}
            <div className="space-y-2">
              <div className="relative">
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-full border-2 bg-white/20 backdrop-blur-md transition-all text-white border-white/30 focus:border-white/60 focus:bg-white/30 focus:outline-none appearance-none"
                >
                  <option value="STUDENT" className="bg-purple-700">Student</option>
                  <option value="FACULTY" className="bg-purple-700">Faculty</option>
                  <option value="ADMIN" className="bg-purple-700">Admin</option>
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                  <svg className="w-5 h-5 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Username Field */}
            <div className="space-y-2">
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/60" />
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="Email or Roll number"
                  className={`w-full pl-12 pr-4 py-3 rounded-full border-2 bg-white/20 backdrop-blur-md transition-all placeholder-white/50 text-white ${
                    errors.username ? "border-red-400" : "border-white/30 focus:border-white/60"
                  } focus:bg-white/30 focus:outline-none`}
                />
              </div>
              {errors.username && <p className="text-xs text-red-300 text-center">{errors.username}</p>}
              {/* Password field */}
              <div className="space-y-2">
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/60" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    className={`w-full pl-12 pr-12 py-3 rounded-full border-2 bg-white/20 backdrop-blur-md transition-all placeholder-white/50 text-white ${
                      errors.password ? "border-red-400" : "border-white/30 focus:border-white/60"
                    } focus:bg-white/30 focus:outline-none`}
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2">
                    {showPassword ? <EyeOff className="w-5 h-5 text-white/60" /> : <Eye className="w-5 h-5 text-white/60" />}
                  </button>
                </div>
                {errors.password && <p className="text-xs text-red-300 text-center">{errors.password}</p>}
              </div>
            </div>

            {/* Remember & Forgot */}
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer text-white/80 hover:text-white transition-colors">
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={formData.rememberMe}
                  onChange={handleChange}
                  className="w-4 h-4 rounded border-white/30 accent-white"
                />
                <span>Remember me</span>
              </label>
              <a href="#" className="text-white hover:text-white/80 font-medium transition-colors">
                Forgot password?
              </a>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-white hover:bg-white/90 text-purple-700 h-12 rounded-full font-bold text-lg transition-all disabled:opacity-50 shadow-lg hover:shadow-xl"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-purple-700 border-t-transparent rounded-full animate-spin" />
                  Signing in...
                </div>
              ) : (
                "Login"
              )}
            </Button>
          </form>

          {/* Register Link */}
          <div className="text-center pt-2">
            <p className="text-sm text-white/80">
              Don't have an account?{" "}
              <button
                onClick={onSwitchToRegister}
                className="text-white font-bold hover:text-white/80 transition-colors"
              >
                Register
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
