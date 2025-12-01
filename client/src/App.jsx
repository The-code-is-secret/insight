/**
 * Main App Component
 */

import { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { useAuth } from '@hooks/useAuth';

// Auth Pages
import Home from '@pages/Home';
import Login from '@pages/auth/Login';
import Signup from '@pages/auth/Signup';
import ForgotPassword from '@pages/auth/ForgotPassword';
import VerifyEmail from '@pages/auth/VerifyEmail';

// Notes Pages
import NotesHome from '@pages/notes/NotesHome';
import NoteDetails from '@pages/notes/NoteDetails';
import UploadNote from '@pages/notes/UploadNote';
import MyNotes from '@pages/notes/MyNotes';

// Marketplace Pages
import MarketplaceHome from '@pages/marketplace/MarketplaceHome';
import ListingDetails from '@pages/marketplace/ListingDetails';
import CreateListing from '@pages/marketplace/CreateListing';
import MyListings from '@pages/marketplace/MyListings';

// Feed Pages
import Feed from '@pages/feed/Feed';
import PostDetails from '@pages/feed/PostDetails';

// Blogs Pages
import { BlogsHome, BlogDetails, CreateBlog, MyBlogs } from '@pages/blogs';

// Reviews Pages
import { ProfessorReviews, CourseReviews, WriteReview, ReviewDetails } from '@pages/reviews';

// Study Groups Pages
import { StudyGroupsHome, StudyGroupDetails, CreateStudyGroup } from '@pages/study-groups';

// Tools Pages
import { CGPACalculator, AttendanceTracker, Timetable, Events, LostAndFound, Opportunities } from '@pages/tools';

// Components
import ProtectedRoute from '@components/auth/ProtectedRoute';

// Other Pages
import NotFound from '@pages/NotFound';

function App() {
  const { isAuthenticated, loading } = useAuth();

  useEffect(() => {
    // Any app-level initialization
    console.log('IIITM Insight App Initialized');
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="App">
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        
        {/* Auth Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        
        {/* Notes Routes */}
        <Route path="/notes" element={<NotesHome />} />
        <Route path="/notes/:id" element={<NoteDetails />} />
        <Route
          path="/notes/upload"
          element={
            <ProtectedRoute>
              <UploadNote />
            </ProtectedRoute>
          }
        />
        <Route
          path="/notes/my-notes"
          element={
            <ProtectedRoute>
              <MyNotes />
            </ProtectedRoute>
          }
        />
        
        {/* Marketplace Routes */}
        <Route path="/marketplace" element={<MarketplaceHome />} />
        <Route path="/marketplace/:id" element={<ListingDetails />} />
        <Route
          path="/marketplace/create"
          element={
            <ProtectedRoute>
              <CreateListing />
            </ProtectedRoute>
          }
        />
        <Route
          path="/marketplace/edit/:id"
          element={
            <ProtectedRoute>
              <CreateListing />
            </ProtectedRoute>
          }
        />
        <Route
          path="/marketplace/my-listings"
          element={
            <ProtectedRoute>
              <MyListings />
            </ProtectedRoute>
          }
        />
        
        {/* Feed Routes */}
        <Route path="/feed" element={<Feed />} />
        <Route path="/feed/:id" element={<PostDetails />} />
        
        {/* Blogs Routes */}
        <Route path="/blogs" element={<BlogsHome />} />
        <Route path="/blogs/:slug" element={<BlogDetails />} />
        <Route
          path="/blogs/create"
          element={
            <ProtectedRoute>
              <CreateBlog />
            </ProtectedRoute>
          }
        />
        <Route
          path="/blogs/edit/:id"
          element={
            <ProtectedRoute>
              <CreateBlog />
            </ProtectedRoute>
          }
        />
        <Route
          path="/blogs/my-blogs"
          element={
            <ProtectedRoute>
              <MyBlogs />
            </ProtectedRoute>
          }
        />
        
        {/* Reviews Routes */}
        <Route path="/reviews" element={<ProfessorReviews />} />
        <Route path="/reviews/professors" element={<ProfessorReviews />} />
        <Route path="/reviews/courses" element={<CourseReviews />} />
        <Route path="/reviews/professor/:id" element={<ReviewDetails />} />
        <Route path="/reviews/course/:id" element={<ReviewDetails />} />
        <Route
          path="/reviews/write"
          element={
            <ProtectedRoute>
              <WriteReview />
            </ProtectedRoute>
          }
        />
        
        {/* Study Groups Routes */}
        <Route path="/study-groups" element={<StudyGroupsHome />} />
        <Route path="/study-groups/:id" element={<StudyGroupDetails />} />
        <Route
          path="/study-groups/create"
          element={
            <ProtectedRoute>
              <CreateStudyGroup />
            </ProtectedRoute>
          }
        />
        <Route
          path="/study-groups/edit/:id"
          element={
            <ProtectedRoute>
              <CreateStudyGroup />
            </ProtectedRoute>
          }
        />
        
        {/* Tools Routes */}
        <Route path="/tools/cgpa-calculator" element={<CGPACalculator />} />
        <Route path="/tools/attendance" element={<AttendanceTracker />} />
        <Route path="/tools/timetable" element={<Timetable />} />
        <Route path="/tools/events" element={<Events />} />
        <Route path="/tools/lost-found" element={<LostAndFound />} />
        <Route path="/tools/opportunities" element={<Opportunities />} />
        
        {/* Placeholder for other routes */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}

export default App;
