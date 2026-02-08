import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import MobileLayout from './components/MobileLayout';
import Welcome from './pages/Welcome';
import LanguageSelection from './pages/LanguageSelection';
import VoiceIntroScreen from './pages/VoiceIntroScreen';
import ChatInterface from './pages/ChatInterface';
import HouseholdSurvey from './pages/HouseholdSurvey';
import Recommendations from './pages/Recommendations';
import PolicySimplifier from './pages/PolicySimplifier';
import Login from './pages/Login';
import KYC from './pages/KYC';
import ClaimsAssistance from './pages/ClaimsAssistance';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import SchemeDetails from './pages/SchemeDetails';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LanguageProvider } from './context/LanguageContext';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

const Home = () => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <Welcome />;
};

function App() {
  return (
    <Router>
      <LanguageProvider>
        <AuthProvider>
          <div className="relative min-h-screen pb-20 sm:pb-0">
            {/* Show TopBar only if authenticated (optional, but keeps login clean) */}
            {/* actually TopBar inside pages or conditional here. Let's keep it simple. */}

            <Routes>
              <Route path="/login" element={<Login />} />

              {/* Public Route (Intro) - Maybe keep public? Or protect? Let's protect after Language */}
              {/* Root logic: Show welcome if not logged in, otherwise dashboard */}
              <Route path="/" element={<Home />} />
              <Route path="/language" element={<ProtectedRoute><LanguageSelection /></ProtectedRoute>} />

              {/* Protected Routes with Mobile Shell */}
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <MobileLayout>
                    <Dashboard />
                  </MobileLayout>
                </ProtectedRoute>
              } />

              <Route path="/admin" element={
                <ProtectedRoute>
                  <MobileLayout>
                    <AdminDashboard />
                  </MobileLayout>
                </ProtectedRoute>
              } />

              <Route path="/voice-intro" element={
                <ProtectedRoute>
                  <MobileLayout>
                    <VoiceIntroScreen />
                  </MobileLayout>
                </ProtectedRoute>
              } />

              <Route path="/chat" element={
                <ProtectedRoute>
                  <MobileLayout>
                    <ChatInterface />
                  </MobileLayout>
                </ProtectedRoute>
              } />

              <Route path="/survey" element={
                <ProtectedRoute>
                  <MobileLayout>
                    <HouseholdSurvey />
                  </MobileLayout>
                </ProtectedRoute>
              } />

              <Route path="/recommendations" element={
                <ProtectedRoute>
                  <MobileLayout>
                    <Recommendations />
                  </MobileLayout>
                </ProtectedRoute>
              } />

              <Route path="/scheme/:id" element={
                <ProtectedRoute>
                  <MobileLayout>
                    <SchemeDetails />
                  </MobileLayout>
                </ProtectedRoute>
              } />

              <Route path="/policy-simplifier" element={
                <ProtectedRoute>
                  <MobileLayout>
                    <PolicySimplifier />
                  </MobileLayout>
                </ProtectedRoute>
              } />

              <Route path="/kyc" element={
                <ProtectedRoute>
                  <MobileLayout>
                    <KYC />
                  </MobileLayout>
                </ProtectedRoute>
              } />

              <Route path="/assist" element={
                <ProtectedRoute>
                  <MobileLayout>
                    <ClaimsAssistance />
                  </MobileLayout>
                </ProtectedRoute>
              } />
            </Routes>
          </div>
        </AuthProvider>
      </LanguageProvider>
    </Router>
  );
}

export default App
