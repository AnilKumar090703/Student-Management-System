"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "@/hooks/use-toast"
import { Eye, EyeOff, BookOpen, Mail, Lock, User, Phone, Code } from "lucide-react"
import { Button } from "@/components/ui/button"

interface RegisterPageProps {
  onSwitchToLogin: () => void
}

export default function RegisterPage({ onSwitchToLogin }: RegisterPageProps) {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const [role, setRole] = useState("student")
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    rollNumber: "",
    department: "",
    year: "",
    subject: "",
    accessKey: "",
    dateOfBirth: "",
    gender: "",
    address: "",
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [passwordStrength, setPasswordStrength] = useState<"weak" | "medium" | "strong" | "">("")
  // toast helper (uses the project's toast helper)

  const validatePhoneNumber = (phone: string) => {
    const phoneDigitsOnly = phone.replace(/\D/g, "")
    if (!phoneDigitsOnly) return { isValid: false, message: "Phone number is required" }
    if (phoneDigitsOnly.length < 10) {
      return {
        isValid: false,
        message: `Phone number must be at least 10 digits (currently ${phoneDigitsOnly.length})`,
      }
    }
    if (phoneDigitsOnly.length > 10) {
      return { isValid: false, message: `Phone number must be exactly 10 digits (currently ${phoneDigitsOnly.length})` }
    }
    return { isValid: true, message: "" }
  }

  const validatePassword = (password: string) => {
    if (!password) return ""
    if (password.length < 6) return "weak"
    if (/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) return "strong"
    if (/^(?=.*[a-z])(?=.*[A-Z])/.test(password) || /^(?=.*\d)/.test(password)) return "medium"
    return "weak"
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

  if (!formData.firstName) newErrors.firstName = "First name is required"
  if (!formData.lastName) newErrors.lastName = "Last name is required"
    if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Valid email is required"
    }
    const phoneValidation = validatePhoneNumber(formData.phone)
    if (!phoneValidation.isValid) {
      newErrors.phone = phoneValidation.message
    }
    if (!formData.password || formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters"
    }
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match"
    }

    if (role === "student") {
      if (!formData.rollNumber) newErrors.rollNumber = "Roll number is required"
      if (!formData.department) newErrors.department = "Department is required"
      if (!formData.year) newErrors.year = "Year is required"
    } else if (role === "faculty") {
      if (!formData.department) newErrors.department = "Department is required"
      if (!formData.subject) newErrors.subject = "Subject is required"
    } else if (role === "admin") {
      if (!formData.accessKey) newErrors.accessKey = "Access key is required"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return

    setLoading(true)
    try {
      console.debug("[register] submitting payload", formData)
      const payload: any = {
        role,
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phoneNumber: formData.phone,
        password: formData.password,
        dateOfBirth: formData.dateOfBirth,
        gender: formData.gender,
        address: formData.address,
      }

      // role specific
      if (role === "student") {
        payload.rollNumber = formData.rollNumber
        payload.department = formData.department
        payload.year = formData.year
      }
      if (role === "faculty") {
        payload.department = formData.department
        payload.course = formData.subject
      }
      if (role === "admin") {
        payload.accessKey = formData.accessKey
      }

      console.debug("[register] POST -> http://localhost:8080/api/auth/register", payload)
      const res = await fetch("http://localhost:8080/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      // Try to parse JSON body; if it's plain text, fall back to text
      let data: any = null
      try {
        data = await res.json()
      } catch (e) {
        try {
          data = await res.text()
        } catch (e2) {
          data = null
        }
      }

      console.debug("[register] response", res.status, data)

      if (!res.ok) {
        // Try to map server error to UI: support JSON {message|error}, or plain text
        let message = "Registration failed"
        if (data) {
          if (typeof data === "string") message = data
          else message = data?.message || data?.error || JSON.stringify(data)
        }
        setErrors({ general: String(message) })
        try {
          toast({ title: "Registration error", description: String(message) })
        } catch {}
        return
      }

      // success: store some lightweight info
      localStorage.setItem("userRole", role)
      localStorage.setItem("userName", `${formData.firstName} ${formData.lastName}`)

      // show quick success toast and redirect to login (use onSwitchToLogin when available)
      try {
        toast({ title: "Account created", description: "Your account was created successfully. Redirecting to login..." })
      } catch (e) {
        // fallback: no toast provider available
      }

      // short delay so user sees the toast/popup, then go to login
      setTimeout(() => {
        if (onSwitchToLogin) onSwitchToLogin()
        else router.push("/")
      }, 1400)
    } catch (err: any) {
      console.error("[register] network/error", err)
      setErrors({ general: err?.message || "Network error" })
      try {
        toast({ title: "Network error", description: err?.message || "Failed to reach server" })
      } catch {}
    } finally {
      // always clear loading so the UI doesn't get stuck
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target

    if (name === "password") {
      setPasswordStrength(validatePassword(value))
    }

    if (name === "phone") {
      const phoneValidation = validatePhoneNumber(value)
      if (value && !phoneValidation.isValid) {
        setErrors((prev) => ({
          ...prev,
          phone: phoneValidation.message,
        }))
      } else {
        setErrors((prev) => ({
          ...prev,
          phone: "",
        }))
      }
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))

    if (errors[name] && name !== "phone") {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }))
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-gradient-to-br from-blue-50 via-background to-blue-100 py-12">
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 right-0 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute top-1/2 left-1/3 w-60 h-60 bg-blue-300/10 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      <div className="w-full max-w-2xl">
        <div className="glass rounded-3xl p-8 space-y-6 shadow-xl">
          {/* Header */}
          <div className="space-y-2 text-center">
            <div className="flex items-center justify-center gap-2 mb-4">
              <div className="p-3 bg-accent/20 rounded-xl">
                <BookOpen className="w-8 h-8 text-accent" />
              </div>
              <h1 className="text-3xl font-bold text-foreground">Student Management System</h1>
            </div>
            <h2 className="text-2xl font-bold text-foreground">Create Your Account</h2>
            <p className="text-muted-foreground">Join our Smart Campus Network</p>
          </div>

          {/* Role Selection */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { value: "student", label: "Student", icon: "👨‍🎓" },
              { value: "faculty", label: "Faculty", icon: "👩‍🏫" },
              { value: "admin", label: "Admin", icon: "🧑‍💼" },
            ].map((opt) => (
              <button
                key={opt.value}
                onClick={() => setRole(opt.value)}
                className={`py-3 px-4 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                  role === opt.value
                    ? "border-accent bg-accent/10 text-foreground"
                    : "border-border bg-card/50 text-muted-foreground hover:border-accent/50"
                }`}
              >
                <span className="text-xl">{opt.icon}</span>
                <span className="text-sm font-medium">{opt.label}</span>
              </button>
            ))}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {errors.general && (
              <div className="p-3 rounded-md bg-destructive/10 border border-destructive text-destructive text-sm">
                {errors.general}
              </div>
            )}
            {/* Common Fields */}
            <div className="grid md:grid-cols-2 gap-4">
              {/* First & Last Name */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-foreground">Name</label>
                <div className="grid grid-cols-2 gap-3">
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <input
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      placeholder="First name"
                      className={`w-full pl-10 pr-4 py-2.5 rounded-lg border bg-card/50 backdrop-blur-sm transition-all ${
                        errors.firstName ? "border-destructive" : "border-border"
                      } form-input-glow`}
                    />
                    {errors.firstName && <p className="text-xs text-destructive">{errors.firstName}</p>}
                  </div>
                  <div className="relative">
                    <input
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      placeholder="Last name"
                      className={`w-full pl-4 pr-4 py-2.5 rounded-lg border bg-card/50 backdrop-blur-sm transition-all ${
                        errors.lastName ? "border-destructive" : "border-border"
                      } form-input-glow`}
                    />
                    {errors.lastName && <p className="text-xs text-destructive">{errors.lastName}</p>}
                  </div>
                </div>
              </div>

              {/* Email */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-foreground">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="john@example.com"
                    className={`w-full pl-10 pr-4 py-2.5 rounded-lg border bg-card/50 backdrop-blur-sm transition-all ${
                      errors.email ? "border-destructive" : "border-border"
                    } form-input-glow`}
                  />
                </div>
                {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
              </div>
            </div>

            {/* Phone */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-foreground">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="9052403507"
                  className={`w-full pl-10 pr-4 py-2.5 rounded-lg border bg-card/50 backdrop-blur-sm transition-all ${
                    errors.phone
                      ? "border-destructive bg-red-500/5"
                      : formData.phone && !errors.phone
                        ? "border-success bg-green-500/5"
                        : "border-border"
                  } form-input-glow`}
                />
              </div>
              {errors.phone && <p className="text-xs text-destructive font-medium animate-pulse">{errors.phone}</p>}
              {formData.phone && !errors.phone && (
                <p className="text-xs text-success font-medium">Phone number is valid</p>
              )}
            </div>

            {/* Role-Specific Fields */}
            {role === "student" && (
              <div className="grid md:grid-cols-3 gap-4 p-4 bg-accent/5 rounded-lg border border-accent/10">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-foreground">Roll Number</label>
                  <input
                    type="text"
                    name="rollNumber"
                    value={formData.rollNumber}
                    onChange={handleChange}
                    placeholder="23915A6606"
                    className={`w-full px-3 py-2 rounded-lg border bg-card/50 backdrop-blur-sm transition-all ${
                      errors.rollNumber ? "border-destructive" : "border-border"
                    } form-input-glow text-sm`}
                  />
                  {errors.rollNumber && <p className="text-xs text-destructive">{errors.rollNumber}</p>}
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-foreground">Department</label>
                  <select
                      name="department"
                      value={formData.department}
                      onChange={handleChange}
                      className={`w-full px-3 py-2 rounded-lg border bg-card/50 backdrop-blur-sm transition-all ${
                        errors.department ? "border-destructive" : "border-border"
                      } form-input-glow text-sm`}
                    >
                      <option value="">Select Department</option>
                      <option value="AI">AI (Artificial Intelligence)</option>
                      <option value="AI&DS">AI&DS (Artificial Intelligence and Data Science)</option>
                      <option value="CSE">CSE (Computer Science and Engineering)</option>
                      <option value="CSE(AI&ML)">CSE (AI & ML)</option>
                    
                     
                      <option value="CSE(DS)">CSE (DS)</option>
                      <option value="ECE">ECE (Electronics and Communication Engineering)</option>
                      <option value="EEE">EEE (Electrical and Electronics Engineering)</option>
                      <option value="IT">IT (Information Technology)</option>
                      <option value="MECH">MECH (Mechanical Engineering)</option>
                    </select>
                  {errors.department && <p className="text-xs text-destructive">{errors.department}</p>}
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-foreground">Year</label>
                    <select
                      name="year"
                      value={formData.year}
                      onChange={handleChange}
                      className={`w-full px-3 py-2 rounded-lg border bg-card/50 backdrop-blur-sm transition-all ${
                        errors.year ? "border-destructive" : "border-border"
                      } form-input-glow text-sm`}
                    >
                      <option value="">Select Year</option>
                      <option value="1">I Year</option>
                      <option value="2">II Year</option>
                      <option value="3">III Year</option>
                      <option value="4">IV Year</option>
                    </select>
                  {errors.year && <p className="text-xs text-destructive">{errors.year}</p>}
                </div>
              </div>
            )}

            {/* DOB / Gender / Address - common to all roles */}
            <div className="grid md:grid-cols-3 gap-4 p-4 bg-accent/5 rounded-lg border border-accent/10">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-foreground">Date of Birth</label>
                <input
                  type="date"
                  name="dateOfBirth"
                  value={formData.dateOfBirth}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-lg border bg-card/50 backdrop-blur-sm transition-all form-input-glow text-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-foreground">Gender</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-lg border bg-card/50 backdrop-blur-sm transition-all form-input-glow text-sm"
                >
                  <option value="">Select</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-foreground">Address</label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Street, City, State, PIN"
                  className="w-full px-3 py-2 rounded-lg border bg-card/50 backdrop-blur-sm transition-all form-input-glow text-sm"
                />
              </div>
            </div>

            {role === "faculty" && (
              <div className="grid md:grid-cols-2 gap-4 p-4 bg-accent/5 rounded-lg border border-accent/10">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-foreground">Department</label>
                  <select
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    className={`w-full px-3 py-2 rounded-lg border bg-card/50 backdrop-blur-sm transition-all ${
                      errors.department ? "border-destructive" : "border-border"
                    } form-input-glow text-sm`}
                  >
                    <option value="">Select Department</option>
                    <option value="AI">AI (Artificial Intelligence)</option>
                    <option value="AI&DS">AI&DS (Artificial Intelligence and Data Science)</option>
                    <option value="CSE">CSE (Computer Science and Engineering)</option>
                    <option value="CSE(AI&ML)">CSE (AI & ML)</option>
                    <option value="CSE(AIML)">CSE (AIML)</option>
                    <option value="CSE(DATA SCIENCE)">CSE (Data Science)</option>
                    <option value="CSE(DS)">CSE (DS)</option>
                    <option value="ECE">ECE (Electronics and Communication Engineering)</option>
                    <option value="EEE">EEE (Electrical and Electronics Engineering)</option>
                    <option value="IT">IT (Information Technology)</option>
                    <option value="MECH">MECH (Mechanical Engineering)</option>
                  </select>
                  {errors.department && <p className="text-xs text-destructive">{errors.department}</p>}
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-foreground">Subject Handled</label>
                  <input
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder="Machine Learning"
                    className={`w-full px-3 py-2 rounded-lg border bg-card/50 backdrop-blur-sm transition-all ${
                      errors.subject ? "border-destructive" : "border-border"
                    } form-input-glow text-sm`}
                  />
                  {errors.subject && <p className="text-xs text-destructive">{errors.subject}</p>}
                </div>
              </div>
            )}

            {role === "admin" && (
              <div className="space-y-2 p-4 bg-accent/5 rounded-lg border border-accent/10">
                <label className="block text-sm font-medium text-foreground">Admin Access Key</label>
                <div className="relative">
                  <Code className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type="password"
                    name="accessKey"
                    value={formData.accessKey}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className={`w-full pl-10 pr-4 py-2 rounded-lg border bg-card/50 backdrop-blur-sm transition-all ${
                      errors.accessKey ? "border-destructive" : "border-border"
                    } form-input-glow text-sm`}
                  />
                </div>
                {errors.accessKey && <p className="text-xs text-destructive">{errors.accessKey}</p>}
              </div>
            )}

            {/* Password Fields */}
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-foreground">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className={`w-full pl-10 pr-10 py-2.5 rounded-lg border bg-card/50 backdrop-blur-sm transition-all ${
                      errors.password ? "border-destructive" : "border-border"
                    } form-input-glow`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {passwordStrength && (
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1 bg-border rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          passwordStrength === "weak"
                            ? "w-1/3 bg-destructive"
                            : passwordStrength === "medium"
                              ? "w-2/3 bg-yellow-500"
                              : "w-full bg-success"
                        }`}
                      />
                    </div>
                    <span className="text-xs font-medium capitalize text-muted-foreground">{passwordStrength}</span>
                  </div>
                )}
                {errors.password && <p className="text-xs text-destructive">{errors.password}</p>}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-foreground">Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className={`w-full pl-10 pr-10 py-2.5 rounded-lg border bg-card/50 backdrop-blur-sm transition-all ${
                      errors.confirmPassword ? "border-destructive" : "border-border"
                    } form-input-glow`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {errors.confirmPassword && <p className="text-xs text-destructive">{errors.confirmPassword}</p>}
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-11 rounded-lg font-semibold transition-all disabled:opacity-50"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                  Creating Account...
                </div>
              ) : (
                "Create Account"
              )}
            </Button>
          </form>

          {/* Login Link */}
          <div className="text-center text-sm">
            <p className="text-muted-foreground">
              Already have an account?{" "}
              <button
                onClick={onSwitchToLogin}
                className="text-accent hover:text-accent/80 font-semibold transition-colors"
              >
                Sign In
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
