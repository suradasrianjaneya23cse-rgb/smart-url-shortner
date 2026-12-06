# Shortly Frontend - React + Vite

Modern, responsive frontend for the Shortly URL shortener application.

## 📦 Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the client directory:

```bash
cp .env.example .env
```

Edit `.env` and add your configuration:

```
# Backend API URL
VITE_API_URL=http://localhost:5000

# Frontend URL
VITE_FRONTEND_URL=http://localhost:5173
```

### 3. Start Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### 4. Build for Production

```bash
npm run build
```

This creates an optimized production build in the `dist/` directory.

### 5. Preview Production Build

```bash
npm run preview
```

## 🎨 Project Structure

```
client/
├── src/
│   ├── components/
│   │   ├── Navbar.jsx          # Navigation bar
│   │   ├── HeroSection.jsx      # Hero with URL form
│   │   ├── URLShortenForm.jsx   # URL input and submit
│   │   ├── ResultCard.jsx       # Shortened URL display
│   │   ├── FeaturesSection.jsx  # Features showcase
│   │   └── Footer.jsx           # Footer section
│   ├── services/
│   │   └── api.js              # API client and endpoints
│   ├── styles/
│   │   └── globals.css         # Global styles and animations
│   ├── App.jsx                 # Main app component
│   └── main.jsx                # React entry point
├── index.html
├── vite.config.js              # Vite configuration
├── tailwind.config.js          # Tailwind CSS configuration
├── postcss.config.js           # PostCSS configuration
├── package.json
├── .env.example
└── README.md
```

## 🎯 Key Components

### Navbar Component
- Sticky navigation bar with logo
- Links to sections
- Mobile responsive menu

### HeroSection Component
- Main hero with heading and description
- URL Shortener Form
- Result Card display

### URLShortenForm Component
- URL input field
- Optional custom short code
- Form validation
- Loading state handling

### ResultCard Component
- Display original and shortened URL
- Copy to clipboard functionality
- Open URL in new tab
- QR code generation and download
- Statistics display

### FeaturesSection Component
- Showcase of 4 key features
- Feature cards with icons
- Call-to-action section

### Footer Component
- Company links
- Quick links
- Social media links
- Copyright information

## 🛠️ Technologies

- **React 18** - UI library
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS
- **Axios** - HTTP client
- **React Toastify** - Toast notifications
- **Lucide React** - Icon library
- **QRCode.react** - QR code generation

## 🎨 Styling

### Tailwind CSS
The project uses Tailwind CSS v3 for styling. Configuration is in `tailwind.config.js`.

### Color Scheme
- Primary: Blue (#3B82F6)
- Secondary: Dark Blue (#1E40AF)
- Success: Green (#10B981)
- Error: Red (#EF4444)
- Background: White (#FFFFFF)
- Surface: Light Gray (#F9FAFB)

### Responsive Breakpoints
- Mobile: < 640px
- Tablet: 640px - 1024px
- Desktop: > 1024px

## 📱 Features

### URL Shortening
- Paste any URL
- Get instant short URL
- Optional custom short codes
- Copy button for easy sharing

### QR Code
- Auto-generated QR codes
- Display and download options
- Works with any shortened URL

### Responsive Design
- Mobile-first approach
- Works on all devices
- Touch-friendly buttons
- Optimized layouts

### User Experience
- Toast notifications for feedback
- Loading spinners during requests
- Smooth animations
- Error handling

### Validation
- URL format validation
- Custom code validation
- Empty field prevention
- User-friendly error messages

## 🚀 Deployment

### Deploy to Vercel

1. Push code to GitHub
2. Create new project on [Vercel](https://vercel.com)
3. Select `client` directory as root
4. Configure environment variables:
   - `VITE_API_URL=https://your-backend-url.com`
5. Deploy

### Deploy to Netlify

1. Push code to GitHub
2. Create new site on [Netlify](https://netlify.com)
3. Configure build settings:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
4. Add environment variable:
   - `VITE_API_URL=https://your-backend-url.com`
5. Deploy

### Deploy to GitHub Pages

```bash
# Update vite.config.js base:
# base: '/shortly/'

npm run build

# Push dist to gh-pages branch
```

## 🧪 Development Workflow

### Hot Module Replacement (HMR)
Vite automatically refreshes components on save during development.

### API Integration
The API client is in `src/services/api.js`. Update `VITE_API_URL` for different environments.

### Adding Components
1. Create new component in `src/components/`
2. Import in parent component
3. Vite will hot reload automatically

## 📋 Available Scripts

```bash
# Development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Install dependencies
npm install
```

## 🔒 Security

- No sensitive data stored in frontend
- API URLs managed via environment variables
- Input sanitization for all user inputs
- CORS handled by backend

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Find process using port 5173
lsof -i :5173

# Kill the process
kill -9 <PID>
```

### API Connection Issues
- Verify backend is running on correct port
- Check `VITE_API_URL` environment variable
- Verify CORS is configured on backend
- Check browser console for errors

### Build Errors
```bash
# Clear cache and reinstall
rm -rf node_modules dist
npm install
npm run build
```

### Tailwind Styles Not Applied
- Ensure `globals.css` is imported in `main.jsx`
- Check `tailwind.config.js` content paths
- Run `npm install` to ensure Tailwind is installed

## 📊 Performance

- **Vite:** Fast HMR and optimized builds
- **Code splitting:** Automatic chunk splitting
- **Tree-shaking:** Unused code removal
- **CSS optimization:** Tailwind purges unused styles
- **Image optimization:** Lazy loading ready

## 📞 Support

For issues, please check:
1. Backend is running and accessible
2. Environment variables are set correctly
3. Browser console for error messages
4. Network tab for API calls

## 📄 License

MIT License - See LICENSE file for details
