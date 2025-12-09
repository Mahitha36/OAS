// frontend/src/HomePage.tsx

import React, { useState } from 'react';
import { GraduationCap, Users, UserCheck, BookOpen, LogIn } from 'lucide-react';
import LoginModal from './auth/LoginModal';
import SignupModal from './auth/SignupModal';

type Role = 'admin' | 'faculty' | 'student';

const HomePage: React.FC = () => {
  const [showLogin, setShowLogin] = useState(false);
  const [showSignup, setShowSignup] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);

  const handleRoleSelect = (role: Role, action: 'login' | 'signup') => {
    setSelectedRole(role);
    if (action === 'login') {
      setShowLogin(true);
    } else {
      setShowSignup(true);
    }
  };

  const closeModals = () => {
    setShowLogin(false);
    setShowSignup(false);
    setSelectedRole(null);
  };

  const roleCards = [
    {
      role: 'admin' as const,
      title: 'Administrator',
      description: 'Manage the entire attendance system, faculty, and students.',
      icon: UserCheck,
      gradient: 'from-purple-500 to-pink-500',
      features: ['Manage Faculty & Students', 'View All Departments', 'System Analytics', 'Export Reports'],
    },
    {
      role: 'faculty' as const,
      title: 'Faculty',
      description: 'Create sessions, manage attendance, and track student progress.',
      icon: Users,
      gradient: 'from-blue-500 to-teal-500',
      features: ['Create Sessions', 'Mark Attendance', 'Face Recognition', 'Student Analytics'],
    },
    {
      role: 'student' as const,
      title: 'Student',
      description: 'View your attendance, track progress, and download reports.',
      icon: BookOpen,
      gradient: 'from-green-500 to-blue-500',
      features: ['View Attendance', 'Subject-wise Reports', 'Attendance History', 'Progress Tracking'],
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Top Nav */}
      <header className="w-full border-b border-white/10 bg-gradient-to-r from-indigo-950 via-purple-950 to-slate-950 text-white">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-white/10 flex items-center justify-center">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <div className="text-lg font-semibold tracking-tight">Smart Attendance System</div>
              <p className="text-xs text-slate-200">
                AI-based attendance & behavior analytics for modern classrooms
              </p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-3 text-xs">
            <button
              onClick={() => handleRoleSelect('student', 'login')}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 transition"
            >
              <LogIn className="w-4 h-4" />
              <span>Student Login</span>
            </button>
            <button
              onClick={() => handleRoleSelect('faculty', 'login')}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-white/30 hover:bg-white/10 transition"
            >
              <LogIn className="w-4 h-4" />
              <span>Faculty Login</span>
            </button>
            <button
              onClick={() => handleRoleSelect('admin', 'login')}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-purple-300 bg-purple-500/80 hover:bg-purple-400 transition"
            >
              <LogIn className="w-4 h-4" />
              <span>Admin Login</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col">
        {/* Hero Section */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900" />
          <div className="absolute inset-0 bg-black opacity-50" />
          <div className="relative max-w-6xl mx-auto px-6 py-20 md:py-24">
            <div className="flex flex-col lg:flex-row items-center gap-10">
              {/* Left: text */}
              <div className="flex-1 text-white text-center lg:text-left">
                <div className="flex justify-center lg:justify-start mb-6">
                  <GraduationCap className="h-20 w-20 md:h-24 md:w-24 text-white" />
                </div>
                <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold mb-4 bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">
                  Smart Attendance System
                </h1>
                <p className="text-base md:text-lg mb-8 max-w-xl mx-auto lg:mx-0 opacity-90">
                  Revolutionary face recognition technology for seamless attendance management –
                  secure, efficient, and user-friendly for administrators, faculty, and students.
                </p>
                <div className="flex flex-wrap justify-center lg:justify-start gap-3 text-xs md:text-sm">
                  <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full" />
                    <span>Face Recognition & Liveness</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2">
                    <div className="w-2 h-2 bg-blue-400 rounded-full" />
                    <span>Real-time Tracking</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2">
                    <div className="w-2 h-2 bg-purple-400 rounded-full" />
                    <span>Analytics Dashboard</span>
                  </div>
                </div>
              </div>

              {/* Right: quick role buttons on small screens */}
              <div className="flex-1 w-full lg:max-w-sm lg:self-stretch">
                <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 text-white">
                  <h2 className="text-lg font-semibold mb-3">Quick Access</h2>
                  <p className="text-sm text-slate-200 mb-5">
                    Choose your role to jump directly into the appropriate dashboard.
                  </p>
                  <div className="space-y-3">
                    <button
                      onClick={() => handleRoleSelect('admin', 'login')}
                      className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-purple-500/90 hover:bg-purple-400 transition text-sm"
                    >
                      <span>Administrator</span>
                      <LogIn className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleRoleSelect('faculty', 'login')}
                      className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-blue-500/90 hover:bg-blue-400 transition text-sm"
                    >
                      <span>Faculty</span>
                      <LogIn className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleRoleSelect('student', 'login')}
                      className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-emerald-500/90 hover:bg-emerald-400 transition text-sm"
                    >
                      <span>Student</span>
                      <LogIn className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleRoleSelect('student', 'signup')}
                      className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl border border-white/40 bg-white/5 hover:bg-white/10 transition text-sm"
                    >
                      <span>Student Sign Up</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-slate-50 to-transparent" />
        </section>

        {/* Role Selection */}
        <section className="max-w-6xl mx-auto px-6 py-16 md:py-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
              Choose Your Role
            </h2>
            <p className="text-base md:text-lg text-gray-600 max-w-2xl mx-auto">
              Select your role to access the dashboard and features tailored to your needs.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {roleCards.map(card => {
              const IconComponent = card.icon;
              return (
                <div key={card.role} className="group">
                  <div className="bg-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 p-7 h-full flex flex-col">
                    <div
                      className={`w-14 h-14 rounded-2xl bg-gradient-to-r ${card.gradient} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300`}
                    >
                      <IconComponent className="h-7 w-7 text-white" />
                    </div>

                    <h3 className="text-xl font-bold text-gray-900 mb-2">{card.title}</h3>
                    <p className="text-gray-600 mb-5 text-sm">{card.description}</p>

                    <div className="space-y-1.5 mb-6 text-sm flex-1">
                      {card.features.map((feature, index) => (
                        <div key={index} className="flex items-center gap-2 text-gray-700">
                          <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-2 mt-auto">
                      <button
                        onClick={() => handleRoleSelect(card.role, 'login')}
                        className={`w-full bg-gradient-to-r ${card.gradient} hover:opacity-90 text-white font-semibold py-2.5 px-6 rounded-xl transition-all duration-200 transform hover:scale-[1.02] text-sm`}
                      >
                        Login as {card.title}
                      </button>

                      {/* Only students can sign up directly */}
                      {card.role === 'student' && (
                        <button
                          onClick={() => handleRoleSelect(card.role, 'signup')}
                          className="w-full border-2 border-gray-200 hover:border-gray-300 text-gray-700 font-semibold py-2.5 px-6 rounded-xl transition-all duration-200 hover:bg-gray-50 text-sm"
                        >
                          Sign Up
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Features Section */}
        <section className="bg-white py-16 md:py-20 border-t border-slate-100">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
                Why Choose Our System?
              </h2>
              <p className="text-base md:text-lg text-gray-600 max-w-2xl mx-auto">
                Advanced features designed for modern educational institutions.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                { title: 'Face Recognition', desc: 'Advanced AI-powered face detection and matching.', icon: '🎯' },
                { title: 'Real-time Analytics', desc: 'Live attendance tracking and rich insights.', icon: '📊' },
                { title: '75% Threshold Alerts', desc: 'Automatic alerts for low attendance.', icon: '⚠️' },
                { title: 'Exportable Reports', desc: 'Generate PDF and Excel attendance reports.', icon: '📄' },
              ].map((feature, index) => (
                <div
                  key={index}
                  className="text-center p-6 rounded-xl hover:bg-gray-50 transition-colors duration-200 border border-slate-100"
                >
                  <div className="text-3xl mb-3">{feature.icon}</div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">{feature.title}</h3>
                  <p className="text-gray-600 text-sm">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Modals (use your existing API: role + onClose) */}
      {showLogin && selectedRole && (
        <LoginModal
          role={selectedRole}
          onClose={closeModals}
        />
      )}

      {showSignup && selectedRole && (
        <SignupModal
          role={selectedRole}
          onClose={closeModals}
        />
      )}
    </div>
  );
};

export default HomePage;
