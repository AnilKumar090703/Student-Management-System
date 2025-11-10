"use client"

import { useState } from "react"
import LoginPage from "@/components/auth/login-page"
import RegisterPage from "@/components/auth/register-page"

export default function Home() {
  const [currentPage, setCurrentPage] = useState<"login" | "register">("login")

  return (
    <div className="min-h-screen bg-background">
      {currentPage === "login" ? (
        <LoginPage onSwitchToRegister={() => setCurrentPage("register")} />
      ) : (
        <RegisterPage onSwitchToLogin={() => setCurrentPage("login")} />
      )}
    </div>
  )
}
