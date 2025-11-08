import Team from './Team'
import { FaArrowRightLong } from 'react-icons/fa6'
import { useIntl } from 'react-intl'
import ViewVow from './ViewVow'

export default function Subject({ random_courses, type = '' }) {
  const { locale } = useIntl()

  return (
    <>
      <section
        className={`bg-cover ${type ? 'border-2 border-gray-200' : ''} team-section-2 section-padding`}
        style={{ backgroundImage: 'url("assets/img/team/bg.jpg")' }}
      >
        <div className='container'>
          <div className='section-title-area'>
            <div className='section-title'>
              <span className='wow fadeInUp'>
                {type ? random_courses.name : locale === 'ar' ? 'موادي ' : 'my subjects'}
              </span>
            </div>
            <div className='array-button wow fadeInUp' data-wow-delay='.5s'>
              <button className={`!flex justify-center items-center array-prev swiper-button-next2${type}`}>
                <FaArrowRightLong className={locale !== 'ar' ? 'rotate-180' : ''} />
              </button>
              <button className={`!flex justify-center items-center array-next swiper-button-prev2${type}`}>
                <FaArrowRightLong className={locale !== 'ar' ? '' : 'rotate-180'} />
              </button>
            </div>
          </div>
          <ViewVow
            random_courses={type ? random_courses.lessons : random_courses}
            type={type}
            mainSubject={random_courses}
          />
        </div>
      </section>
    </>
  )
}
