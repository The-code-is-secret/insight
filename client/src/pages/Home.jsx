/**
 * Home Page (Placeholder)
 */

import { Link } from 'react-router-dom';
import { useAuth } from '@hooks/useAuth';

function Home() {
  const { isAuthenticated, user } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">
          <h1 className="text-5xl font-display font-bold text-gray-900 mb-4">
            Welcome to IIITM Insight
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Your Complete Student Community Platform
          </p>
          
          {isAuthenticated ? (
            <div className="space-y-4">
              <p className="text-lg">Welcome back, <span className="font-semibold">{user?.name}</span>!</p>
              <div className="flex gap-4 justify-center">
                <Link
                  to="/notes"
                  className="btn btn-primary"
                >
                  Browse Notes
                </Link>
                <Link
                  to="/feed"
                  className="btn btn-secondary"
                >
                  Community Feed
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex gap-4 justify-center">
              <Link
                to="/login"
                className="btn btn-primary"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="btn btn-outline"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
        
        <div className="mt-16 grid md:grid-cols-3 gap-8">
          <div className="card text-center">
            <div className="text-4xl mb-4">📚</div>
            <h3 className="text-xl font-semibold mb-2">Study Resources</h3>
            <p className="text-gray-600">Access notes, PYQs, and study materials</p>
          </div>
          
          <div className="card text-center">
            <div className="text-4xl mb-4">🤝</div>
            <h3 className="text-xl font-semibold mb-2">Collaborate</h3>
            <p className="text-gray-600">Join study groups and connect with peers</p>
          </div>
          
          <div className="card text-center">
            <div className="text-4xl mb-4">🛠️</div>
            <h3 className="text-xl font-semibold mb-2">Useful Tools</h3>
            <p className="text-gray-600">GPA calculator, attendance tracker, and more</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;
