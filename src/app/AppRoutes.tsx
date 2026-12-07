import { Route, Routes } from 'react-router'
import AppLayout from '../components/layout/AppLayout'
import CalendarPage from '../pages/CalendarPage'
import HomePage from '../pages/HomePage'
import MyPage from '../pages/MyPage'
import NotFoundPage from '../pages/NotFoundPage'
import ProgramDetailPage from '../pages/ProgramDetailPage'

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path="programs/:id" element={<ProgramDetailPage />} />
        <Route path="calendar" element={<CalendarPage />} />
        <Route path="me" element={<MyPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
