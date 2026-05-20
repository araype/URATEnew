import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import Layout from './components/layout/Layout'
import ProtectedRoute from './components/layout/ProtectedRoute'
import Courses from './pages/student/Courses'
import CourseProfessors from './pages/student/CourseProfessors'
import Dashboard from './pages/student/Dashboard'
import Insights from './pages/student/Insights'
import Landing from './pages/public/Landing'
import Login from './pages/auth/Login'
import ProfessorDetail from './pages/student/ProfessorDetail'
import Profile from './pages/student/Profile'
import Register from './pages/auth/Register'
import Reviews from './pages/student/Reviews'

import AdminPanel from './pages/admin/AdminPanel'
import ProfessorPanel from './pages/professor/ProfessorPanel'
import StudentPanel from './pages/student/StudentPanel'
import AdminCareers from './pages/admin/AdminCareers'
import AdminCourses from './pages/admin/AdminCourses'
import AdminUsers from './pages/admin/AdminUsers'
import AdminReviews from './pages/admin/AdminReviews'
import ProfessorCourses from './pages/professor/ProfessorCourses'
import ProfessorCourseDetail from './pages/professor/ProfessorCourseDetail'
import ProfessorRepository from './pages/professor/ProfessorRepository'
import CourseRepository from './pages/student/CourseRepository'

function App() {
  const location = useLocation()

  // Solo cambiamos la key cuando salimos o entramos al dashboard
  // Esto evita que Layout se desmonte al cambiar entre Carreras, Perfil, etc.
  const isDashboardPath = 
    location.pathname.startsWith('/careers') || 
    location.pathname.startsWith('/admin') ||
    location.pathname.startsWith('/professor') ||
    location.pathname.startsWith('/dashboard') || 
    location.pathname.startsWith('/courses') || 
    location.pathname.startsWith('/professors') || 
    ['/reviews', '/insights', '/profile'].includes(location.pathname)

  const groupKey = isDashboardPath ? 'dashboard-group' : location.pathname

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={groupKey}>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            {/* Student Routes */}
            <Route path="/student" element={<StudentPanel />} />

            {/* Student & Shared Routes */}
            <Route path="/careers" element={<Dashboard />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/careers/:careerId/courses" element={<Courses />} />
            <Route path="/courses/:courseId/professors" element={<CourseProfessors />} />
            <Route path="/courses/:courseId/repository" element={<CourseRepository />} />
            <Route path="/professors/:professorId" element={<ProfessorDetail />} />
            <Route path="/reviews" element={<Reviews />} />
            <Route path="/insights" element={<Insights />} />
            <Route path="/profile" element={<Profile />} />

            {/* Admin Routes */}
            <Route path="/admin" element={<AdminPanel />} />
            <Route path="/admin/careers" element={<AdminCareers />} />
            <Route path="/admin/courses" element={<AdminCourses />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/reviews" element={<AdminReviews />} />

            {/* Professor Routes */}
            <Route path="/professor" element={<ProfessorPanel />} />
            <Route path="/professor/courses" element={<ProfessorCourses />} />
            <Route path="/professor/courses/:courseId" element={<ProfessorCourseDetail />} />
            <Route path="/professor/courses/:courseId/repository" element={<ProfessorRepository />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  )
}

export default App
