# ShopEase - E-commerce Web Application

A modern, responsive e-commerce web application built with Next.js, TypeScript, and Tailwind CSS. Features include product browsing, shopping cart, advanced search with caching, infinite scroll, and dark/light theme support.

## 🚀 How to Run the App Locally

### Prerequisites

- Node.js 20+ 
- npm, yarn, or pnpm

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd e-commerce
```

2. Install dependencies:
```bash
npm install
# or
yarn install
# or
pnpm install
```

3. Run the development server:
```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Build for Production

```bash
npm run build
npm start
```

## 💭 Thought Process & Trade-offs

### Architecture Decisions

**1. State Management Choice: Context API vs Redux**
- **Decision**: Used React Context API for cart and theme state
- **Trade-off**: Simpler setup but less powerful than Redux for complex state
- **Rationale**: For this e-commerce app, the state is relatively simple and Context API provides sufficient functionality without the overhead of Redux

**2. Search Implementation**
- **Decision**: Custom search hook with debouncing and caching
- **Trade-off**: More complex implementation but better UX
- **Rationale**: Debouncing prevents excessive API calls, caching improves performance, and the custom hook provides reusable search logic

**3. Infinite Scroll vs Pagination**
- **Decision**: Implemented infinite scroll for product listing
- **Trade-off**: Better UX but more complex state management
- **Rationale**: Infinite scroll provides seamless browsing experience, especially on mobile devices

**4. Theme System**
- **Decision**: CSS custom properties with localStorage persistence
- **Trade-off**: More CSS complexity but better performance than CSS-in-JS
- **Rationale**: CSS custom properties provide smooth transitions and better performance than runtime theme switching

**5. API Integration**
- **Decision**: Used DummyJSON API for demo purposes
- **Trade-off**: External dependency but realistic data structure
- **Rationale**: Provides realistic product data without needing to build a backend

### Performance Optimizations

**1. Static Generation**
- **Decision**: Used `getStaticProps` for initial product loading
- **Trade-off**: Build-time data fetching vs runtime flexibility
- **Rationale**: Faster initial page loads and better SEO

**2. Image Optimization**
- **Decision**: Used Next.js Image component
- **Trade-off**: Framework dependency but significant performance benefits
- **Rationale**: Automatic optimization, lazy loading, and responsive images

**3. Search Caching**
- **Decision**: Implemented LRU cache for search results
- **Trade-off**: Memory usage vs performance
- **Rationale**: Reduces API calls and improves user experience

### UX Decisions

**1. Loading States**
- **Decision**: Skeleton loaders instead of spinners
- **Trade-off**: More complex implementation but better perceived performance
- **Rationale**: Skeleton loaders maintain layout stability and feel faster

**2. Error Handling**
- **Decision**: Comprehensive error states with retry functionality
- **Trade-off**: More code but better user experience
- **Rationale**: Users should never be stuck with broken states

**3. Search UX**
- **Decision**: Recent searches dropdown with keyboard navigation
- **Trade-off**: Additional complexity but improved usability
- **Rationale**: Makes search more discoverable and efficient

## ⚠️ Known Limitations

### Technical Limitations

1. **API Dependency**
   - The app relies on DummyJSON API for product data
   - If the API is down, the app will not function properly
   - **Mitigation**: Implemented error handling and retry mechanisms

2. **Search Limitations**
   - Search is limited to product titles and descriptions
   - No advanced filtering (price range, category, rating)
   - **Future Enhancement**: Could add faceted search

3. **Cart Persistence**
   - Cart data is stored in localStorage
   - Data is lost if user clears browser data
   - **Future Enhancement**: Could integrate with user accounts

4. **Image Loading**
   - Images are loaded from external URLs
   - No image optimization beyond Next.js defaults

### Browser Compatibility

1. **Intersection Observer**
   - Used for infinite scroll functionality
   - Requires modern browser support
   - **Fallback**: Could implement scroll-based detection for older browsers

2. **CSS Custom Properties**
   - Used for theme system
   - Limited support in very old browsers
   - **Fallback**: Could use CSS classes as fallback

### Performance Considerations

1. **Memory Usage**
   - Search cache stores results in memory
   - Could grow large with extensive usage
   - **Mitigation**: Implemented LRU cache with size limits