// src/components/HomeStylesLoader.jsx
import Head from 'next/head'

const stylesheets = [
  '/assets/css/bootstrap.min.css',
  '/assets/css/all.min.css',
  '/assets/css/animate.css',
  '/assets/css/magnific-popup.css',
  '/assets/css/meanmenu.css',
  '/assets/css/swiper-bundle.min.css',
  '/assets/css/nice-select.css',
  '/assets/css/main.css'
]

const HomeStylesLoader = () => {


  return <Head>
    {
      stylesheets.map((href, index) => (
        <link key={index} rel='stylesheet' href={href} />
      ))
    }
    </Head>
}

export default HomeStylesLoader
