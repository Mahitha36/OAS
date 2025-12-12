// frontend/src/HomePage.tsx

import React, { useState } from 'react';
import { GraduationCap, LogIn, Shield, BarChart3, Bell, FileText } from 'lucide-react';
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

  const features = [
    {
      title: 'Face Recognition',
      subtitle: 'AI-powered authentication',
      description: 'Advanced face detection with anti-spoofing protection for secure attendance.',
      icon: Shield,
      color: 'bg-blue-100',
      iconColor: 'text-blue-600',
      borderColor: 'border-blue-200'
    },
    {
      title: 'Real-time Analytics',
      subtitle: 'Live tracking & insights',
      description: 'Comprehensive attendance insights with real-time reporting and monitoring.',
      icon: BarChart3,
      color: 'bg-green-100',
      iconColor: 'text-green-600',
      borderColor: 'border-green-200'
    },
    {
      title: 'Automated Alerts',
      subtitle: 'Threshold notifications',
      description: 'Automatic notifications for attendance compliance and threshold monitoring.',
      icon: Bell,
      color: 'bg-amber-100',
      iconColor: 'text-amber-600',
      borderColor: 'border-amber-200'
    },
    {
      title: 'Exportable Reports',
      subtitle: 'Professional documentation',
      description: 'Generate professional PDF and Excel reports for audit and compliance purposes.',
      icon: FileText,
      color: 'bg-purple-100',
      iconColor: 'text-purple-600',
      borderColor: 'border-purple-200'
    }
  ];

  return (
    <div className="h-screen flex bg-gray-50 overflow-hidden">
      {/* Left Sidebar - Login Buttons */}
      <div className="w-64 border-r border-gray-200 bg-white flex flex-col">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-blue-600 flex items-center justify-center">
              <GraduationCap className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="text-lg font-semibold tracking-tight text-gray-900">Smart Attendance</div>
              <p className="text-xs text-gray-500">AI Attendance System</p>
            </div>
          </div>
        </div>

        <div className="p-6 flex-1">
          <h3 className="text-sm font-semibold text-gray-700 mb-4 uppercase tracking-wider">Quick Access</h3>
          <div className="space-y-3">
            <button
              onClick={() => handleRoleSelect('admin', 'login')}
              className="w-full flex items-center gap-2 px-4 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm transition-colors"
            >
              <LogIn className="w-4 h-4" />
              <span>Administrator Login</span>
            </button>
            
            <button
              onClick={() => handleRoleSelect('faculty', 'login')}
              className="w-full flex items-center gap-2 px-4 py-3 rounded-lg border border-blue-600 text-blue-600 hover:bg-blue-50 font-medium text-sm transition-colors"
            >
              <LogIn className="w-4 h-4" />
              <span>Faculty Login</span>
            </button>
            
            <button
              onClick={() => handleRoleSelect('student', 'login')}
              className="w-full flex items-center gap-2 px-4 py-3 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium text-sm transition-colors"
            >
              <LogIn className="w-4 h-4" />
              <span>Student Login</span>
            </button>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-100">
            <h3 className="text-sm font-semibold text-gray-700 mb-4 uppercase tracking-wider">Get Started</h3>
            <button
              onClick={() => handleRoleSelect('student', 'signup')}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg border border-gray-300 hover:border-blue-500 text-gray-700 hover:text-blue-600 font-medium text-sm transition-colors"
            >
              <span>Student Registration</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content - Single Screen */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Blue Box - Only Header */}
        <div className="bg-gradient-to-r from-blue-700 via-blue-800 to-blue-900 p-6">
          <div className="max-w-6xl mx-auto">
            {/* Header within Blue Box */}
            <div className="flex items-center gap-4">
              <GraduationCap className="h-12 w-12 text-white" />
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-white">
                  Smart Attendance System
                </h1>
                <p className="text-blue-100 mt-1 text-sm">
                  Advanced face recognition for modern attendance management
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col gap-6 p-6">
          {/* Welcome Card */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Welcome</h2>
            <p className="text-gray-600 mb-6">
              Our AI-powered attendance system provides secure, efficient, and scalable 
              solutions for educational institutions. Using advanced face recognition 
              technology, we ensure accurate attendance tracking in real-time.
            </p>
            <div className="grid grid-cols-3 gap-4">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-gray-700 text-sm">Secure authentication with face recognition</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span className="text-gray-700 text-sm">Real-time attendance tracking</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                <span className="text-gray-700 text-sm">Comprehensive analytics dashboard</span>
              </div>
            </div>
          </div>

          {/* Single Card with 4 Feature Boxes */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="grid grid-cols-4 gap-4">
              {features.map((feature, index) => {
                const IconComponent = feature.icon;
                return (
                  <div 
                    key={index} 
                    className={`p-4 rounded-lg border ${feature.borderColor} hover:shadow-md transition-shadow`}
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <div className={`h-10 w-10 rounded-lg ${feature.color} flex items-center justify-center`}>
                        <IconComponent className={`h-5 w-5 ${feature.iconColor}`} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{feature.title}</h3>
                        <p className="text-xs text-gray-500">{feature.subtitle}</p>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer - Fixed at bottom */}
        <div className="bg-gray-900 text-white py-4 px-6">
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-6 w-6 rounded bg-blue-600 flex items-center justify-center">
                <GraduationCap className="h-3 w-3" />
              </div>
              <span className="text-sm font-medium">Smart Attendance System</span>
            </div>
            <div className="text-xs text-gray-400">
              © {new Date().getFullYear()} All rights reserved
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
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