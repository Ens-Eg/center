import Team from './Team'
import { FaArrowRightLong } from 'react-icons/fa6'
import { useIntl } from 'react-intl'

export default function Team2({ type, random_courses }) {
  const { locale } = useIntl()

  return (
    <>
      <section
        className='bg-cover team-section-2 section-padding'
        style={{ backgroundImage: 'url("assets/img/team/bg.jpg")' }}
      >
        <div className='container'>
          <div className='section-title-area'>
            <div className='section-title'>
              <span className='wow fadeInUp'>
                {type === 'course'
                  ? locale === 'ar'
                    ? 'بعض الكورسات '
                    : 'Just Some Courses'
                  : locale === 'ar'
                  ? 'فريقنا'
                  : 'Our Team'}
              </span>
              <h2 className='wow fadeInUp' data-wow-delay='.3s'>
                {locale === 'ar' ? 'هذه مجرد البداية… !' : 'This is just the beginning…'}
                <br />
                {locale === 'ar' ? 'هناك المزيد في انتظارك!' : 'There’s much more waiting for you!'}
              </h2>
            </div>
            <div className='array-button wow fadeInUp' data-wow-delay='.5s'>
              <button className='!flex justify-center items-center array-prev swiper-button-next2'>
                <FaArrowRightLong className={locale !== 'ar' ? 'rotate-180' : ''} />
              </button>
              <button className='!flex justify-center items-center array-next swiper-button-prev2'>
                <FaArrowRightLong className={locale !== 'ar' ? '' : 'rotate-180'} />
              </button>
            </div>
          </div>
          <Team random_courses={random_courses} type={type} />
        </div>
      </section>
    </>
  )
}
