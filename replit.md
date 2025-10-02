# Overview

This is a personal portfolio website for Prakash, a Free Fire player and video/photo editor. The site features a password-protected entry system and multiple sections showcasing personal information, documents, gallery, and contact details. The design uses a red and black gaming-inspired theme with modern animations and a mobile-responsive sidebar navigation.

# User Preferences

- Preferred communication style: Simple, everyday language
- No emojis, use icons instead for visual elements
- Clean, professional design with Free Fire gaming theme
- Mobile-responsive with sidebar navigation

# Recent Updates (October 2, 2025)

## Home Page Redesign
- Updated hero section to match reference design with cleaner layout
- Changed from animated typing text to static subtitle "Free Fire Player"
- Improved layout with image on left, content on right
- Added interactive navigation cards section with 6 unique cards
- Each page now has unique, themed footer design

## Navigation Updates
- Desktop: Sidebar always visible on left, content has 300px left margin
- Mobile: Sidebar hidden by default, menu toggle button appears top-right
- Sidebar opens from left when menu is tapped (on mobile)
- Menu toggle only appears on mobile devices (hidden on desktop)

## Dropbox Integration
- Updated access token with latest credentials
- Improved error handling for API responses
- Better folder path management (root folder support)
- Upload/download/delete functionality for documents and gallery
- Files are stored in Dropbox root folder

# System Architecture

## Frontend Architecture

**Multi-page Static Website**
- Pure HTML/CSS/JavaScript implementation without frameworks
- Separate HTML pages for each section (home, about, documents, gallery, feedback, contact)
- Password protection implemented on the entry page (index.html) with session-based authentication
- Consistent navigation component across all pages

**Design Pattern**
- Client-side rendering with vanilla JavaScript
- Session storage for authentication state persistence (per browser tab)
- Modular JavaScript files for each page's functionality
- Responsive design with mobile-first approach using CSS flexbox/grid

**Navigation System**
- Fixed sidebar on desktop (left side, always visible)
- Toggle button for mobile (top-right, opens sidebar from left)
- Animated transitions for open/close states
- Consistent navigation structure across all pages with active page highlighting
- Click-outside-to-close functionality on mobile

**Styling Approach**
- CSS custom properties (variables) for theme colors (red/black palette)
- Gradient backgrounds with fixed attachment
- Animated particles and visual effects for enhanced UX
- Separate CSS files for password page and main site styles
- Unique footer designs for each page

## Authentication Mechanism

**Password Protection**
- Client-side password validation (password: "prakash143")
- Session storage used to maintain authentication state
- Authentication required on initial site access or new tab/browser
- No re-authentication on page refresh within same tab
- Redirect logic in main.js to enforce password check

**Limitations**
- Client-side only authentication (no backend security)
- Password stored in plain text in JavaScript
- Session-based (not persistent across browser sessions)

## Media Management

**Dropbox Integration**
- Documents and gallery sections integrate with Dropbox API
- Access token configured with user's credentials
- Files stored in Dropbox root folder
- REST API calls to Dropbox for file listing and retrieval
- Client-side file upload, download, and delete functionality
- Improved error handling for better user experience

**File Handling**
- Documents: Generic file type support with preview modal
- Gallery: Image and video file filtering and display
- Grid layout for media display
- Modal-based preview system for full-size viewing

## Form Handling

**Contact & Feedback Forms**
- Asynchronous form submission using Fetch API
- FormData API for data collection
- Formspree integration for form processing
- Client-side status messaging (success/error states)
- Auto-clearing status messages after 5 seconds

# External Dependencies

## Third-party Libraries

**Font Awesome 6.4.0**
- CDN-hosted icon library
- Used for navigation icons, social media links, and UI elements
- Loaded via CDN link in all HTML pages

## External Services

**Dropbox API**
- Purpose: Cloud storage for documents and gallery media
- Integration: Direct REST API calls from client-side JavaScript
- Authentication: Bearer token authentication
- Endpoints used:
  - `/files/list_folder` - List files in root folder
  - `/files/upload` - Upload files to Dropbox
  - `/files/download` - Download files from Dropbox
  - `/files/delete_v2` - Delete files from Dropbox
- Access token embedded in `documents.js` and `gallery.js`
- Files stored in root folder (empty path)

**Formspree**
- Feedback and contact forms submit to Formspree endpoints
- JSON response handling for submission status
- Form action URLs need to be configured with user's Formspree ID

## Browser APIs

- **Session Storage**: Authentication state persistence
- **FormData API**: Form data collection and submission
- **Fetch API**: Asynchronous HTTP requests
- **File API**: File upload handling
- **DOM API**: Dynamic content manipulation and event handling

## Social Media Integration

- Instagram profile link embedded in navigation footer
- External link to: `https://www.instagram.com/leave_it_8`

# File Structure

```
/
├── index.html              # Password protection page
├── home.html              # Home/landing page
├── about.html             # About page
├── documents.html         # Documents management page
├── gallery.html           # Gallery page
├── feedback.html          # Feedback form page
├── contact.html           # Contact page
├── css/
│   ├── password.css       # Password page styles
│   └── style.css          # Main site styles
├── js/
│   ├── password.js        # Password validation logic
│   ├── main.js           # Main navigation and utilities
│   ├── documents.js       # Documents Dropbox integration
│   ├── gallery.js         # Gallery Dropbox integration
│   ├── feedback.js        # Feedback form handling
│   └── contact.js         # Contact form handling
└── images/
    └── prakash.png        # Profile image
```

# Key Features

1. **Password Protection**: Session-based entry system
2. **Responsive Navigation**: Desktop sidebar + mobile toggle menu
3. **Dropbox Integration**: Full file management (upload/download/delete)
4. **Interactive Cards**: Navigation cards on home page
5. **Unique Footers**: Each page has custom footer design
6. **Form Integration**: Contact and feedback forms with Formspree
7. **Mobile Optimized**: Fully responsive across all devices
8. **Gaming Theme**: Red/black Free Fire inspired design
