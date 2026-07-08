import { useState, useEffect } from 'react';
import { 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged, 
  User as FirebaseUser 
} from 'firebase/auth';
import { ShieldAlert, LogIn, Sparkles } from 'lucide-react';
import { auth, googleAuthProvider } from './lib/firebase.ts';
import { UserProfile, Project, Skill } from './types.ts';
import PublicPortfolio from './components/PublicPortfolio.tsx';
import AdminDashboard from './components/AdminDashboard.tsx';

export default function App() {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [portfolioUser, setPortfolioUser] = useState<UserProfile | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  
  // View states
  const [isAdminView, setIsAdminView] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Fetch full portfolio public data
  const fetchPortfolioData = async () => {
    try {
      const res = await fetch('/api/portfolio/public');
      if (res.ok) {
        const data = await res.json();
        setPortfolioUser(data.user || null);
        setProjects(data.projects || []);
        setSkills(data.skills || []);
      }
    } catch (err) {
      console.error('Error fetching public portfolio details:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Synchronize authenticated user with backend SQL DB
  const syncUserWithBackend = async (firebaseUser: FirebaseUser) => {
    setIsSyncing(true);
    setAuthError(null);
    try {
      const token = await firebaseUser.getIdToken();
      const response = await fetch('/api/auth/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to sync authentication profile.');
      }

      await fetchPortfolioData(); // Reload details to get new user details
    } catch (err: any) {
      console.error('Failed to sync auth with backend:', err);
      setAuthError(err.message || 'Verification failed. Could not authenticate administrator.');
      await signOut(auth); // Sign out locally if sync fails to prevent stale states
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    // 1. Fetch public portfolio data on initial render
    fetchPortfolioData();

    // 2. Set up Firebase Auth state change listener
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user);
        await syncUserWithBackend(user);
      } else {
        setCurrentUser(null);
        setIsAdminView(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleAdminToggle = async () => {
    if (currentUser) {
      setIsAdminView(prev => !prev);
    } else {
      // Trigger login popup
      setAuthError(null);
      try {
        const result = await signInWithPopup(auth, googleAuthProvider);
        if (result.user) {
          setIsAdminView(true);
        }
      } catch (err: any) {
        console.error('Authentication error:', err);
        if (err.code !== 'auth/popup-closed-by-user') {
          setAuthError(err.message || 'Login attempt failed. Please check permissions.');
        }
      }
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setIsAdminView(false);
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center font-sans">
        <div className="space-y-4 text-center">
          <div className="h-10 w-10 border-4 border-slate-300 border-t-slate-900 rounded-full animate-spin mx-auto"></div>
          <p className="text-sm font-semibold text-slate-500 font-mono tracking-wider">LOADING PERSONAL PORTFOLIO...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Authorization Error Overlay banner if applicable */}
      {authError && (
        <div className="bg-rose-600 text-white px-6 py-3 flex items-center justify-between text-xs font-semibold gap-4 shadow-md sticky top-0 z-50">
          <div className="flex items-center gap-2">
            <ShieldAlert size={16} />
            <span>Authentication Warning: {authError}</span>
          </div>
          <button 
            id="dismiss-auth-error"
            onClick={() => setAuthError(null)} 
            className="hover:bg-white/10 px-2.5 py-1 rounded border border-white/20 transition-all font-mono"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Syncing Overlay Loader */}
      {isSyncing && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex flex-col items-center justify-center text-white font-sans gap-3">
          <Sparkles className="animate-spin text-slate-200" size={32} />
          <p className="text-xs font-mono font-semibold tracking-wider">SYNCHRONIZING SECURE WORKSPACE...</p>
        </div>
      )}

      {isAdminView && currentUser ? (
        <AdminDashboard
          initialUser={portfolioUser}
          initialProjects={projects}
          initialSkills={skills}
          onBack={() => setIsAdminView(false)}
          onRefresh={fetchPortfolioData}
        />
      ) : (
        <PublicPortfolio
          user={portfolioUser}
          projects={projects}
          skills={skills}
          onAdminToggle={handleAdminToggle}
          isAuthenticated={!!currentUser}
          onLogout={handleLogout}
        />
      )}
    </>
  );
}
