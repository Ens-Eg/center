import { useIntl } from 'react-intl'
import ImageLoad from './ImageLoad'

export default function Offer1({ random_courses }) {
  const { locale } = useIntl()

  return (
    <>
      <section className='offer-section fix section-bg-2 section-padding'>
        <div className='line-shape'>
          <img src='/assets/img/team/line-shape.png' alt='shape-img' />
        </div>
        <div className='mask-shape'>
          <img src='/assets/img/team/mask-shape.png' alt='shape-img' />
        </div>
        <div className='container'>
          <div className='text-center section-title'>
            <span className='wow fadeInUp'>{locale === 'ar' ? 'بعض المراحل التعليمية ' : 'Just Some Education'}</span>
            <h2 className='text-white wow fadeInUp' data-wow-delay='.3s'>
              {locale === 'ar'
                ? 'هذه مجرد البداية… هناك المزيد في انتظارك!'
                : 'This is just the beginning… there’s much more waiting for you!'}
            </h2>
          </div>
          <div className='row'>
            {random_courses.map(course => (
              <div key={course.id} className='col-xl-2 col-lg-4 col-md-4 col-sm-6 wow fadeInUp' data-wow-delay='.2s'>
                <div className='offer-items'>
                  <div className='shape-top'>
                    <img src='/assets/img/shape/offer-top.png' alt='shape-img' />
                  </div>
                  <div className='shape-bottom'>
                    <img src='/assets/img/shape/offer-bottom.png' alt='shape-img' />
                  </div>
                  <div className='icon !flex items-center justify-center'>
                    <ImageLoad
                      src={course.image}
                      alt='offer-img'
                      className='!w-[35px] h-[35px] object-cover'
                      resize={{ width: 100, height: 100 }}
                    />
                  </div>
                  <div className='content'>
                    <h5>{course.name}</h5>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
