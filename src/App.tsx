import { Link, Route, Routes } from 'react-router-dom'
import SettingsPage from './pages/SettingsPage'
import './App.css'

function Home() {
  return <h1>Run Tracker</h1>
}

export default function App() {
  return (
    <>
      <nav className="app-nav">
        <Link to="/">Run Tracker</Link>
        <Link to="/settings">Settings</Link>
      </nav>
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </main>
    </>
  )
}
