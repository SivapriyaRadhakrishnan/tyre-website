import { Suspense, lazy, useEffect, useLayoutEffect, useState } from 'react'
import { initStoryController } from '../animations/scrollController'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import SectionDots from '../components/SectionDots'
import Logo from '../components/Logo'
import HeroSection from '../sections/HeroSection'
import PerformanceSection from '../sections/PerformanceSection'
import TechnologySection from '../sections/TechnologySection'
import CategoriesSection from '../sections/CategoriesSection'
import FeaturedProductsSection from '../sections/FeaturedProductsSection'
import BrandPartnersSection from '../sections/BrandPartnersSection'
import AboutSection from '../sections/AboutSection'
import EnquirySection from '../sections/EnquirySection'

// three.js + the scene live in their own chunk so the page shell paints first.
const TyreCanvas = lazy(() => import('../components/TyreCanvas'))

const chapters = [
  { id: 'hero', label: 'Home' },
  { id: 'performance', label: 'Performance' },
  { id: 'technology', label: 'Technology' },
  { id: 'categories', label: 'Categories' },
  { id: 'products', label: 'Products' },
  { id: 'partners', label: 'Partners' },
  { id: 'about', label: 'About' },
  { id: 'enquiry', label: 'Enquiry' },
]

function Loader() {
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    const done = () => {
      document.documentElement.classList.add('tyre-ready')
      setHidden(true)
    }
    window.addEventListener('tyre:ready', done, { once: true })
    const t = setTimeout(done, 8000) // never block the page on a slow GPU
    return () => {
      window.removeEventListener('tyre:ready', done)
      clearTimeout(t)
    }
  }, [])
  return (
    <div className={`loader ${hidden ? 'loader--hidden' : ''}`} aria-hidden={hidden}>
      <Logo />
      <span className="loader__bar" />
    </div>
  )
}

export default function Home() {
  // Central scroll controller: one instance for the page's lifetime.
  useLayoutEffect(() => {
    const cleanup = initStoryController()
    if (window.location.hash) {
      document.querySelector(window.location.hash)?.scrollIntoView()
    }
    return cleanup
  }, [])

  return (
    <>
      <Loader />
      <Suspense fallback={null}>
        <TyreCanvas />
      </Suspense>
      <Navbar />
      <SectionDots sections={chapters} />
      <main className="home">
        <HeroSection />
        <PerformanceSection />
        <TechnologySection />
        <CategoriesSection />
        <FeaturedProductsSection />
        <BrandPartnersSection />
        <AboutSection />
        <EnquirySection />
      </main>
      <Footer />
    </>
  )
}
