// frontend/src/components/student/StudentDashboard.tsx
import React, { useState, useEffect } from 'react';
import {
  LogOut,
  Percent,
  BookOpenCheck,
  User,
  GraduationCap,
  TrendingUp,
  AlertCircle,
  Download,
  BarChart3,
  Clock,
  CheckCircle,
  XCircle,
  Home,
  FileText,
  Settings,
  Bell
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../common/LoadingSpinner';

const API_URL = 'http://localhost:5000';

interface OverallStats {
  overallPercentage: number;
  classesAttended: number;
  classesMissed: number;
  totalSubjects: number;
}

interface SubjectStats {
  subjectName: string;
  attended: number;
  total: number;
  percentage: number;
}

interface DashboardData {
  overallStats: OverallStats;
  subjectWise: SubjectStats[];
}

const StudentDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<'dashboard' | 'reports' | 'settings'>('dashboard');

  useEffect(() => {
    if (!user?.registrationNumber) {
      setError('No registration number found for this user.');
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/student-dashboard/${user.registrationNumber}`
        );
        if (!response.ok) {
          throw new Error('Could not fetch dashboard data.');
        }
        const data: DashboardData = await response.json();
        setDashboardData(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  if (loading) return <LoadingSpinner />;

  if (error || !dashboardData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
        <header className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-4">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <div className="flex items-center gap-3">
              <GraduationCap className="h-8 w-8" />
              <div>
                <h1 className="text-xl font-bold">Smart Attendance System</h1>
                <p className="text-sm text-blue-100">Student Portal</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </header>
        <main className="max-w-7xl mx-auto p-6">
          <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
            <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Unable to Load Data</h2>
            <p className="text-gray-600 mb-6">{error || 'No data available for your account.'}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Retry
            </button>
          </div>
        </main>
      </div>
    );
  }

  const { overallStats, subjectWise } = dashboardData;

  const renderDashboard = () => (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-2xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-2">Welcome back, {user?.firstName}! 👋</h2>
            <p className="text-blue-100">
              Track your attendance performance and stay updated with your academic progress.
            </p>
          </div>
          <div className="hidden md:flex items-center gap-4">
            <div className="text-center">
              <div className="text-xs text-blue-200 uppercase tracking-wider">Current Date</div>
              <div className="font-semibold">{new Date().toLocaleDateString()}</div>
            </div>
            <div className="h-10 w-px bg-white/30"></div>
            <div className="text-center">
              <div className="text-xs text-blue-200 uppercase tracking-wider">Department</div>
              <div className="font-semibold">{user?.department}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Key Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Overall Attendance */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Overall Attendance</h3>
            <Percent className="h-5 w-5 text-blue-600" />
          </div>
          <div className="text-center mb-4">
            <div className={`text-4xl font-bold ${
              overallStats.overallPercentage >= 75 ? 'text-green-600' : 
              overallStats.overallPercentage >= 60 ? 'text-yellow-500' : 'text-red-500'
            }`}>
              {overallStats.overallPercentage}%
            </div>
            <div className="text-sm text-gray-500 mt-1">Current Percentage</div>
          </div>
          <div className="flex items-center justify-between text-sm">
            <div className="text-green-600 flex items-center gap-1">
              <CheckCircle className="h-4 w-4" />
              <span>{overallStats.classesAttended} attended</span>
            </div>
            <div className="text-red-600 flex items-center gap-1">
              <XCircle className="h-4 w-4" />
              <span>{overallStats.classesMissed} missed</span>
            </div>
          </div>
        </div>

        {/* Attendance Trend */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Attendance Trend</h3>
            <TrendingUp className={`h-5 w-5 ${
              overallStats.overallPercentage >= 75 ? 'text-green-600' : 
              overallStats.overallPercentage >= 60 ? 'text-yellow-500' : 'text-red-500'
            }`} />
          </div>
          <div className="text-center mb-4">
            <div className="text-2xl font-bold text-gray-900">
              {overallStats.overallPercentage >= 75 ? 'Excellent' : 
               overallStats.overallPercentage >= 60 ? 'Good' : 'Needs Improvement'}
            </div>
            <div className="text-sm text-gray-500 mt-1">Performance Status</div>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Target: 75%</span>
            <span className={`font-medium ${
              overallStats.overallPercentage >= 75 ? 'text-green-600' : 'text-red-600'
            }`}>
              {overallStats.overallPercentage >= 75 ? '✓ On track' : '✗ Below target'}
            </span>
          </div>
        </div>

        {/* Total Subjects */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Subjects Enrolled</h3>
            <BookOpenCheck className="h-5 w-5 text-purple-600" />
          </div>
          <div className="text-center mb-4">
            <div className="text-4xl font-bold text-purple-600">
              {overallStats.totalSubjects}
            </div>
            <div className="text-sm text-gray-500 mt-1">Active Subjects</div>
          </div>
          <div className="text-center">
            <button className="text-sm text-purple-600 hover:text-purple-700 font-medium">
              View All Subjects →
            </button>
          </div>
        </div>

        {/* Download Report */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Reports</h3>
            <Download className="h-5 w-5 text-blue-600" />
          </div>
          <div className="text-center mb-4">
            <div className="text-3xl font-bold text-blue-600">PDF/Excel</div>
            <div className="text-sm text-gray-500 mt-1">Export Options</div>
          </div>
          <button className="w-full py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium">
            Download Report
          </button>
        </div>
      </div>

      {/* Subject-wise Attendance */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <BarChart3 className="h-6 w-6 text-emerald-600" />
              Subject-wise Attendance
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              Detailed breakdown of your attendance across all subjects
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-gray-600 flex items-center gap-1">
              <Clock className="h-4 w-4" />
              Updated just now
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Subject</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Attended</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Total</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Percentage</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Status</th>
              </tr>
            </thead>
            <tbody>
              {subjectWise.map((subject, index) => (
                <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-4 px-4">
                    <div className="font-medium text-gray-900">{subject.subjectName}</div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span className="font-medium">{subject.attended}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <span className="text-gray-700">{subject.total}</span>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            subject.percentage >= 75
                              ? 'bg-green-500'
                              : subject.percentage >= 60
                              ? 'bg-yellow-400'
                              : 'bg-red-500'
                          }`}
                          style={{ width: `${subject.percentage}%` }}
                        />
                      </div>
                      <span className={`font-bold ${
                        subject.percentage >= 75
                          ? 'text-green-600'
                          : subject.percentage >= 60
                          ? 'text-yellow-600'
                          : 'text-red-600'
                      }`}>
                        {subject.percentage}%
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                      subject.percentage >= 75
                        ? 'bg-green-100 text-green-800'
                        : subject.percentage >= 60
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {subject.percentage >= 75 ? 'Good' : subject.percentage >= 60 ? 'Fair' : 'Low'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {subjectWise.length === 0 && (
          <div className="text-center py-8">
            <BookOpenCheck className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No subject-wise data available yet.</p>
          </div>
        )}
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Attendance Activity</h3>
        <div className="space-y-4">
          {[
            { subject: 'Artificial Intelligence', time: 'Today, 10:00 AM', status: 'Present', type: 'success' },
            { subject: 'Data Structures', time: 'Yesterday, 02:00 PM', status: 'Present', type: 'success' },
            { subject: 'Web Development', time: 'Yesterday, 04:00 PM', status: 'Absent', type: 'warning' },
            { subject: 'Database Systems', time: '2 days ago, 11:00 AM', status: 'Present', type: 'success' },
          ].map((activity, index) => (
            <div key={index} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                  activity.type === 'success' ? 'bg-green-100' : 'bg-yellow-100'
                }`}>
                  {activity.type === 'success' ? 
                    <CheckCircle className="h-4 w-4 text-green-600" /> : 
                    <AlertCircle className="h-4 w-4 text-yellow-600" />
                  }
                </div>
                <div>
                  <div className="font-medium text-gray-900">{activity.subject}</div>
                  <div className="text-sm text-gray-500">{activity.time}</div>
                </div>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                activity.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
              }`}>
                {activity.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <GraduationCap className="h-8 w-8" />
            <div>
              <h1 className="text-xl font-bold">Smart Attendance System</h1>
              <p className="text-sm text-blue-100">Student Portal</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2">
              <div className="h-8 w-8 rounded-full bg-white/20 flex items-center justify-center">
                <User className="h-4 w-4" />
              </div>
              <div>
                <div className="text-sm font-medium">{user?.firstName} {user?.lastName}</div>
                <div className="text-xs text-blue-200">{user?.registrationNumber}</div>
              </div>
            </div>
            <button className="relative p-2 hover:bg-white/10 rounded-lg transition-colors">
              <Bell className="h-5 w-5" />
              <span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full"></span>
            </button>
            <button
              onClick={logout}
              className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden md:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Vertical Sidebar */}
        <div className="w-64 border-r border-gray-200 bg-white hidden md:block">
          <div className="p-6">
            <div className="text-center mb-8">
              <img
                src={user?.profilePicture || `https://ui-avatars.com/api/?name=${user?.firstName}+${user?.lastName}&background=3b82f6&color=fff`}
                alt="Profile"
                className="h-24 w-24 rounded-full mx-auto mb-4 border-4 border-blue-100"
              />
              <h2 className="text-lg font-bold text-gray-900">
                {user?.firstName} {user?.lastName}
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                {user?.registrationNumber}
              </p>
              <div className="mt-2 px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium inline-block">
                {user?.department}
              </div>
            </div>

            <div className="space-y-2">
              {navItems.map(item => {
                const Icon = item.icon;
                const active = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveView(item.id as any)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors ${
                      active
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Quick Stats in Sidebar */}
            <div className="mt-8 pt-6 border-t border-gray-100">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Quick Stats</h3>
              <div className="space-y-3">
                <div className="p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-green-700">Attendance</span>
                    <span className="font-bold text-green-800">{overallStats.overallPercentage}%</span>
                  </div>
                  <div className="mt-2 h-1.5 bg-green-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-green-500 rounded-full"
                      style={{ width: `${Math.min(overallStats.overallPercentage, 100)}%` }}
                    ></div>
                  </div>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-blue-700">Subjects</span>
                    <span className="font-bold text-blue-800">{overallStats.totalSubjects}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          <div className="max-w-7xl mx-auto p-6">
            {renderDashboard()}
          </div>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200">
        <div className="flex justify-around p-3">
          {navItems.map(item => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id as any)}
                className={`flex flex-col items-center p-2 ${active ? 'text-blue-600' : 'text-gray-500'}`}
              >
                <Icon className="h-5 w-5" />
                <span className="text-xs mt-1">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;