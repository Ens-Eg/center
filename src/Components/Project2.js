import { FaArrowRightLong } from 'react-icons/fa6'
import ProjectSlider2 from './ProjectSlider2'
import { useIntl } from 'react-intl'

export default function Project2({ random_courses }) {
  const { locale } = useIntl()

  return (
    <>
      <section className='project-section-2 section-padding fix' id='project'>
        <div className='left-shape'>
          <img src='/assets/img/project/left-shape.png' alt='shape-img' />
        </div>
        <div className='right-shape'>
          <img src='/assets/img/project/right-shape.png' alt='shape-img' />
        </div>
        <div className='container'>
          <div className='section-title-area'>
            <div className='section-title'>
              <span className='wow fadeInUp'>{locale === 'ar' ? 'بعض الكورسات ' : 'Just Some Courses'}</span>
              <h2 className='wow fadeInUp' data-wow-delay='.3s'>
                {locale === 'ar'
                  ? 'هذه مجرد البداية… !'
                  : 'This is just the beginning…'}
                <br />
                {locale === 'ar'
                  ? 'هناك المزيد في انتظارك!'
                  : 'There’s much more waiting for you!'}
              </h2>
            </div>
            <div className='array-button wow fadeInUp' data-wow-delay='.5s'>
              <button className='!flex justify-center items-center array-prev project-next'>
                <FaArrowRightLong className={locale !== 'ar' ? 'rotate-180' : ''} />
              </button>
              <button className='!flex justify-center items-center array-next project-prev'>
                <FaArrowRightLong className={locale !== 'ar' ? '' : 'rotate-180'} />
              </button>
            </div>
          </div>
          <div className='project-wrapper'>
            <ProjectSlider2 random_courses={random_courses} />
          </div>
        </div>
      </section>
    </>
  )
}
