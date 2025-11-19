# FitFlip Frontend

A modern, cross-platform frontend for FitFlip - the AI-powered virtual try-on fashion app.

## 🚀 Features

- **Multi-platform**: Web, Mobile (iOS/Android), and Desktop (Windows/Mac/Linux)
- **Modern UI**: Built with React, TypeScript, and TailwindCSS
- **Smooth Animations**: Framer Motion for web, React Native Reanimated for mobile
- **Tinder-style Swiping**: Intuitive swipe gestures for fashion discovery
- **Virtual Try-On**: AI-powered virtual try-on integration
- **Real-time Notifications**: Push notifications and real-time updates
- **Dark/Light Mode**: Theme switching with system preference detection
- **Responsive Design**: Works seamlessly across all device sizes

## 🛠️ Tech Stack

### Web App
- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: TailwindCSS + Shadcn/UI
- **Animations**: Framer Motion
- **State Management**: Zustand + React Query
- **Forms**: React Hook Form + Zod validation
- **Routing**: React Router v6

### Mobile App
- **Framework**: React Native (Expo)
- **Styling**: NativeWind (TailwindCSS for React Native)
- **Animations**: React Native Reanimated
- **Navigation**: React Navigation v6
- **Gestures**: React Native Gesture Handler

### Desktop App
- **Framework**: Tauri (Rust + Web)
- **Packaging**: Cross-platform native apps (.exe, .dmg, .AppImage)

## 📁 Project Structure

```
frontend/
├── src/                    # Web app source code
│   ├── components/         # Reusable UI components
│   ├── pages/             # Page components
│   ├── contexts/          # React contexts
│   ├── hooks/             # Custom hooks
│   ├── lib/               # Utilities and API client
│   └── test/              # Test setup
├── mobile/                # React Native mobile app
│   ├── src/
│   │   ├── screens/       # Mobile screens
│   │   ├── contexts/      # Mobile contexts
│   │   └── lib/           # Shared utilities
├── desktop/               # Tauri desktop app
│   ├── src/               # Rust backend
│   └── tauri.conf.json    # Tauri configuration
└── dist/                  # Build output
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- For mobile: Expo CLI (`npm install -g @expo/cli`)
- For desktop: Rust and Tauri CLI

### Installation

1. **Clone and install dependencies:**
   ```bash
   cd frontend
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp env.example .env.local
   # Edit .env.local with your API keys
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

### Mobile Development

```bash
cd mobile
npm install
npm start
```

### Desktop Development

```bash
cd desktop
npm install
npm run tauri dev
```

## 🧪 Testing

```bash
# Run tests
npm run test

# Run tests with UI
npm run test:ui

# Run tests with coverage
npm run test:coverage
```

## 🏗️ Building

### Web App
```bash
npm run build
```

### Mobile App
```bash
cd mobile
# For Android
npm run build:android

# For iOS
npm run build:ios
```

### Desktop App
```bash
cd desktop
npm run build
```

## 📱 API Integration

The frontend integrates with the FitFlip backend API with the following endpoints:

- **User Management**: `/api/register`, `/api/avatar/generate`, `/api/user/{userId}`
- **Catalog**: `/api/catalog`, `/api/catalog/category/{category}`, `/api/catalog/{id}`
- **Swipe & Try-On**: `/api/swipe`, `/api/swipe/history/{userId}`, `/api/swipe/liked/{userId}`
- **Recommendations**: `/api/recommend/{userId}`
- **Cart & Checkout**: `/api/cart/add`, `/api/cart/{userId}`, `/api/checkout`
- **Notifications**: `/api/notification/send`, `/api/notification/history/{userId}`

## 🎨 Design System

The app uses a consistent design system with:

- **Colors**: Primary blue (#007AFF), success green, error red
- **Typography**: System fonts with proper hierarchy
- **Spacing**: 4px base unit with consistent spacing scale
- **Components**: Shadcn/UI components for consistency
- **Animations**: Smooth transitions and micro-interactions

## 🔧 Configuration

### Environment Variables

- `VITE_API_URL`: Backend API URL
- `VITE_STRIPE_PUBLISHABLE_KEY`: Stripe payment integration
- `VITE_FIREBASE_*`: Firebase configuration for notifications

### Theme Configuration

The app supports three themes:
- **Light**: Clean, bright interface
- **Dark**: Dark mode for low-light usage
- **System**: Automatically follows system preference

## 📦 Deployment

### Web App
- **Vercel**: `vercel --prod`
- **Netlify**: `netlify deploy --prod`
- **Docker**: `docker build -t fitflip-web .`

### Mobile App
- **Expo EAS**: `eas build --platform all`
- **App Stores**: `eas submit --platform all`

### Desktop App
- **Tauri**: `npm run tauri build`
- **Auto-updater**: Built-in with Tauri

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support, email support@fitflip.com or join our Discord community.

---

Built with ❤️ by the FitFlip team
