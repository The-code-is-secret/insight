# IIITM Insight - Frontend

React-based frontend for the IIITM Insight student community platform.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm/yarn
- Backend server running

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Update .env with your configuration
# VITE_API_URL=http://localhost:5000
# VITE_SOCKET_URL=http://localhost:5000

# Start development server
npm run dev
```

The app will be available at `http://localhost:3000`

## 📁 Project Structure

```
client/
├── public/              # Static assets
├── src/
│   ├── assets/         # Images, icons, fonts
│   ├── components/     # Reusable React components
│   │   ├── common/    # Generic UI components
│   │   ├── layout/    # Layout components
│   │   ├── auth/      # Authentication components
│   │   └── ...        # Feature-specific components
│   ├── pages/         # Page components
│   ├── context/       # React Context providers
│   ├── hooks/         # Custom React hooks
│   ├── services/      # API service layer
│   ├── store/         # Redux store & slices
│   ├── styles/        # Global styles
│   ├── utils/         # Utility functions
│   ├── App.jsx        # Main App component
│   └── index.jsx      # Entry point
├── .env.example       # Environment variables template
├── vite.config.js     # Vite configuration
├── tailwind.config.js # Tailwind CSS configuration
└── package.json       # Dependencies & scripts
```

## 🛠️ Tech Stack

- **Framework:** React 18
- **Build Tool:** Vite
- **Styling:** Tailwind CSS
- **State Management:** Redux Toolkit + Context API
- **Routing:** React Router v6
- **HTTP Client:** Axios
- **Real-time:** Socket.IO Client
- **Forms:** React Hook Form
- **Notifications:** React Hot Toast
- **Icons:** React Icons
- **Animations:** Framer Motion
- **Date Handling:** date-fns

## 🎨 Available Scripts

```bash
# Development
npm run dev          # Start dev server

# Production
npm run build        # Build for production
npm run preview      # Preview production build

# Code Quality
npm run lint         # Run ESLint
npm run lint:fix     # Fix ESLint errors
```

## 📦 Key Features Implemented

### Core Infrastructure ✅
- Project configuration (Vite, Tailwind, PostCSS)
- Environment setup
- Path aliases for clean imports

### Utilities ✅
- Constants and enums
- Validation helpers
- Formatting utilities
- Date/time helpers
- File handling utilities
- Error handling

### API Layer ✅
- Axios instance with interceptors
- Authentication service
- Notes, Marketplace, Feed services
- Blog, Review, Collaboration services
- Tools, Utilities, Search services
- Upload and Admin services

### State Management ✅
- Redux store configuration
- Auth slice
- Notes slice
- Feed slice
- Notification slice

### Context Providers ✅
- AuthContext - Authentication state
- ThemeContext - Dark/light mode
- NotificationContext - Real-time notifications
- SocketContext - WebSocket connections

### Custom Hooks ✅
- useAuth - Access auth context
- useDebounce - Debounce values
- useInfiniteScroll - Infinite scrolling
- useWebSocket - WebSocket integration
- useLocalStorage - Persistent state
- useNotifications - Notification management
- useFileUpload - File upload with progress

### Styling ✅
- Tailwind CSS configuration
- Custom component classes
- Animation keyframes
- Dark mode support
- Global styles

### Entry Points ✅
- Main index.jsx with providers
- App.jsx with routing setup
- Placeholder pages (Home, Login, Signup, 404)

## 🔧 Configuration

### Path Aliases
Import from aliases instead of relative paths:
```javascript
import { Button } from '@components/common/Button';
import { useAuth } from '@hooks/useAuth';
import api from '@services/api';
```

### Environment Variables
Key variables in `.env`:
- `VITE_API_URL` - Backend API URL
- `VITE_SOCKET_URL` - WebSocket server URL
- `VITE_MAX_FILE_SIZE` - Max upload size
- Feature flags and limits

## 📝 TODO: Components & Pages

The following still need to be implemented:

### Components
- Common: Button, Input, Modal, Dropdown, Card, Loading, etc.
- Layout: Header, Sidebar, Footer, Navigation
- Auth: LoginForm, SignupForm, ProtectedRoute
- Feature-specific components for each module

### Pages
- Complete auth pages with forms
- Notes pages (browse, upload, details)
- Marketplace pages
- Community feed pages
- Blog pages
- Review pages
- Collaboration pages
- Tools pages (GPA calc, attendance)
- Admin dashboard

## 🚀 Next Steps

1. **Implement Common Components**
   - Button, Input, Modal, Card, etc.
   - These will be reused across the app

2. **Build Layout Components**
   - Header with navigation
   - Sidebar for mobile
   - Footer

3. **Create Auth Components**
   - Complete login/signup forms
   - Protected route wrapper

4. **Develop Feature Pages**
   - Notes browsing and upload
   - Marketplace listings
   - Community feed
   - Remaining features

## 📚 Development Guidelines

### Component Structure
```javascript
import { useState } from 'react';
import PropTypes from 'prop-types';

function ComponentName({ prop1, prop2 }) {
  const [state, setState] = useState(null);

  return (
    <div className="...">
      {/* Component JSX */}
    </div>
  );
}

ComponentName.propTypes = {
  prop1: PropTypes.string.isRequired,
  prop2: PropTypes.number
};

export default ComponentName;
```

### API Service Pattern
```javascript
const service = {
  getItems: async (params) => {
    const response = await api.get('/api/items', { params });
    return response.data;
  },
  
  createItem: async (data) => {
    const response = await api.post('/api/items', data);
    return response.data;
  }
};
```

### Context Usage
```javascript
import { useAuth } from '@hooks/useAuth';

function Component() {
  const { user, isAuthenticated, login, logout } = useAuth();
  
  // Use auth state and methods
}
```

## 🤝 Contributing

1. Create feature branch
2. Make changes
3. Test thoroughly
4. Submit for review

## 📄 License

This project is part of the IIITM Insight platform.
