import VideoPopup from './elements/VideoPopup'
import circle from 'src/img/circle-2.png'



export default function Hero2() {
  return (
    <>
      <section
        className='bg-cover hero-section fix hero-1 hero-2'
        style={{ backgroundImage: 'url("assets/img/hero/hero-bg-2.jpg")' }}
      >
        <div className='line-shape-2'>
          <img src='/assets/img/hero/line-shape-2.png' alt='shape-img' />
        </div>
        <div className='right-shape'>
          <img src='/assets/img/hero/right-shape.png' alt='shape-img' />
        </div>
        <div className='left-shape'>
          <img src='/assets/img/hero/left-shape.png' alt='shape-img' />
        </div>
        <div className='frame-3'>
          <img src='/assets/img/hero/frame.png' alt='shape-img' />
        </div>
        <div className='circle-shape'>
          <img src={circle.src} alt='shape-img' />
        </div>
        <div className='container'>
          <div className='flex flex-col gap-6 lg:flex-row align-items-center'>
            <div className=''>
              <div className='hero-content'>
                <h6 className='wow fadeInUp' data-wow-delay='.2s'>
                  Best it SOULTION Provider
                </h6>
                <h1 className='wow fadeInUp' data-wow-delay='.4s'>
                  Excellent It Services for Your Success
                </h1>
                <p className='wow fadeInUp' data-wow-delay='.6s'>
                  Consectetur adipiscing elit aenean scelerisque at augue vitae consequat <br /> quisque eget congue
                  velit in cursus leo sed sodales est eget turpis.
                </p>
                <div className='hero-button'>

                  <VideoPopup />
                </div>
              </div>
            </div>
            <div className='mx-auto w-fit lg:w-auto'>
              <div className='hero-image wow fadeInUp' data-wow-delay='.4s'>
                <img src='/assets/img/hero/hero-2.png' alt='hero-img' />
                <div className='border-circle'>
                  <img src='/assets/img/hero/border-circle.png' alt='shape-img' />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
