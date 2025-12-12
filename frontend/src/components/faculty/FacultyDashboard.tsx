// frontend/src/components/faculty/FacultyDashboard.tsx

import React, { useState } from 'react';
import {
  Users,
  UserCheck,
  UserX,
  TrendingUp,
  Calendar,
  Plus,
  Settings,
  LayoutGrid,
  Bell,
  BookOpen,
  Clock,
} from 'lucide-react';
import Header from '../common/Header';
import StatCard from '../common/StatCard';
import AttendanceChart from '../common/AttendanceChart';
import ManageStudents from './ManageStudents';
import CreateSession from './CreateSession';
import ManageSessions from './ManageSessions';

type ActiveView = 'dashboard' | 'manage-students' | 'create-session' | 'manage-sessions';

const FacultyDashboard: React.FC = () => {
  const [activeView, setActiveView] = useState<ActiveView>('dashboard');

  // Mock data – replace later with API
  const stats = {
    totalStudents: 85,
    presentToday: 72,
    absentToday: 13,
    attendanceRate: 84.7,
  };

  const today = new Date().toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const renderContent = () => {
    switch (activeView) {
      case 'manage-students':
        return <ManageStudents onBack={() => setActiveView('dashboard')} />;
      case 'create-session':
        return (
          <CreateSession
            onBack={() => setActiveView('dashboard')}
            onSessionCreated={() => setActiveView('manage-sessions')}
          />
        );
      case 'manage-sessions':
        return <ManageSessions onBack={() => setActiveView('dashboard')} />;
      default:
        return renderDashboard();
    }
  };

  const renderDashboard = () => (
    <div className="space-y-8">
      {/* Welcome Message */}
      <div className="bg-gradient-to-r from-blue-600 via-cyan-600 to-teal-600 rounded-2xl p-6 md:p-8 text-white flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold mb-1">Welcome back, Faculty 👋</h2>
          <p className="text-blue-100 text-sm md:text-base">
            Get a quick overview of today&apos;s sessions and attendance.
          </p>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex flex-col items-start">
            <span className="text-xs uppercase tracking-wide text-blue-100">
              Today
            </span>
            <span className="font-semibold">{today}</span>
          </div>
          <div className="border-l border-white/30 h-8 hidden md:block" />
          <div className="flex flex-col items-start">
            <span className="text-xs uppercase tracking-wide text-blue-100">
              Avg Attendance
            </span>
            <span className="font-semibold">{stats.attendanceRate}%</span>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Students"
          value={stats.totalStudents}
          icon={Users}
          gradient="from-green-500 to-green-600"
          change="+5 this week"
          changeType="positive"
        />
        <StatCard
          title="Present Today"
          value={stats.presentToday}
          icon={UserCheck}
          gradient="from-emerald-500 to-emerald-600"
          change="+2.3%"
          changeType="positive"
        />
        <StatCard
          title="Absent Today"
          value={stats.absentToday}
          icon={UserX}
          gradient="from-red-500 to-red-600"
          change="-1.2%"
          changeType="positive"
        />
        <StatCard
          title="Attendance Rate"
          value={`${stats.attendanceRate}%`}
          icon={TrendingUp}
          gradient="from-indigo-500 to-indigo-600"
          change="+1.5%"
          changeType="positive"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Quick Actions Card (Replaces Overview) */}
        <div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 h-full">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button
                onClick={() => setActiveView('create-session')}
                className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium py-3 px-4 rounded-lg transition-all"
              >
                <Plus className="h-5 w-5" />
                <span>Create Session</span>
              </button>
              <button
                onClick={() => setActiveView('manage-sessions')}
                className="w-full flex items-center justify-center space-x-2 border-2 border-gray-300 hover:border-gray-400 text-gray-700 font-medium py-3 px-4 rounded-lg transition-all"
              >
                <Settings className="h-5 w-5" />
                <span>Manage Sessions</span>
              </button>
              <button
                onClick={() => setActiveView('manage-students')}
                className="w-full flex items-center justify-center space-x-2 border-2 border-gray-300 hover:border-gray-400 text-gray-700 font-medium py-3 px-4 rounded-lg transition-all"
              >
                <Users className="h-5 w-5" />
                <span>Manage Students</span>
              </button>
            </div>

            {/* Upcoming Sessions */}
            <div className="mt-8 pt-6 border-t border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Upcoming Sessions</h3>
              <div className="space-y-3">
                {[
                  { course: 'AI & ML', time: '10:00 AM', room: 'Lab 302' },
                  { course: 'Data Structures', time: '02:00 PM', room: 'Room 405' },
                  { course: 'Web Development', time: '04:00 PM', room: 'Lab 301' },
                ].map((session, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors"
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-900">{session.course}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs text-gray-500 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {session.time}
                        </span>
                        <span className="text-xs text-gray-500 flex items-center gap-1">
                          <BookOpen className="w-3 h-3" />
                          {session.room}
                        </span>
                      </div>
                    </div>
                    <button className="text-xs px-3 py-1 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors">
                      Mark
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Attendance Overview */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg md:text-xl font-semibold text-gray-900">
                  My Attendance Overview
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Attendance trend across your recent sessions.
                </p>
              </div>
              <div className="flex space-x-2 text-xs">
                <button className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors">
                  7 Sessions
                </button>
                <button className="px-3 py-1 text-gray-600 rounded-lg hover:bg-gray-100 transition-colors">
                  30 Days
                </button>
              </div>
            </div>
            <AttendanceChart />
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
              <span className="text-xs text-gray-500 flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                Today
              </span>
            </div>
            <div className="space-y-3">
              {[
                { action: 'Session created for CSE-A', time: '2 mins ago', type: 'success' },
                { action: 'Attendance marked for AI & ML', time: '15 mins ago', type: 'info' },
                { action: 'Student enrolled to your course', time: '1 hour ago', type: 'success' },
                { action: 'Low attendance alert sent', time: '2 hours ago', type: 'warning' },
              ].map((activity, index) => (
                <div
                  key={index}
                  className="flex items-start space-x-3 p-3 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <div
                    className={`mt-1 w-2 h-2 rounded-full ${
                      activity.type === 'success'
                        ? 'bg-green-500'
                        : activity.type === 'warning'
                        ? 'bg-yellow-500'
                        : 'bg-blue-500'
                    }`}
                  />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">
                      {activity.action}
                    </p>
                    <p className="text-xs text-gray-500">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const navItems: { id: ActiveView; label: string; icon: React.ElementType }[] = [
    { id: 'dashboard', label: 'Overview', icon: LayoutGrid },
    { id: 'create-session', label: 'Create Session', icon: Plus },
    { id: 'manage-sessions', label: 'My Sessions', icon: Settings },
    { id: 'manage-students', label: 'Students', icon: Users },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <Header />
      <div className="flex">
        {/* Vertical Sidebar Navigation */}
        <div className="w-64 border-r border-gray-200 bg-white">
          <div className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Faculty Dashboard</h2>
            <div className="space-y-2">
              {navItems.map(item => {
                const Icon = item.icon;
                const active = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveView(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors ${
                      active
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Notifications */}
            <div className="mt-8 pt-6 border-t border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-gray-700">Notifications</h3>
                <Bell className="w-4 h-4 text-gray-500" />
              </div>
              <div className="space-y-2">
                <div className="p-2 bg-red-50 rounded-lg">
                  <p className="text-xs text-red-700 font-medium">3 pending sessions</p>
                  <p className="text-xs text-red-600">Need attendance marking</p>
                </div>
                <div className="p-2 bg-yellow-50 rounded-lg">
                  <p className="text-xs text-yellow-700 font-medium">Low attendance</p>
                  <p className="text-xs text-yellow-600">2 students below 75%</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          <div className="max-w-7xl mx-auto px-6 py-8">
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FacultyDashboard;