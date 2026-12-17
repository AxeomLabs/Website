import { Routes, Route } from 'react-router-dom'
import App from './App'
import Layout from './Layout'
import Robotics from './pages/Robotics'
import Systems from './pages/Systems'
import Research from './pages/Research'
import News, { Story } from './pages/News'
import { news, storyPath } from './news'
import Founders from './pages/Founders'
import PrivacyPolicy from './pages/PrivacyPolicy'
import TermsOfService from './pages/TermsOfService'
import CookiePolicy from './pages/CookiePolicy'
import Contact from './pages/Contact'
import NotFound from './pages/NotFound'

export default function Website() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<App />} />
        <Route path="/robotics" element={<Robotics />} />
        <Route path="/systems" element={<Systems />} />
        <Route path="/research" element={<Research />} />
        <Route path="/news" element={<News />} />
        {news.map(item => <Route key={item.id} path={storyPath(item)} element={<Story item={item} />} />)}
        <Route path="/founders" element={<Founders />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms-of-service" element={<TermsOfService />} />
        <Route path="/cookie-policy" element={<CookiePolicy />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
