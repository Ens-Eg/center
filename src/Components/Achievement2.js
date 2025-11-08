import { useIntl } from 'react-intl'
import CounterUp from './elements/CounterUp'

export default function Achievement2({ num }) {
  const { locale } = useIntl()

  return (
    <>
      <section className='achievement-section-2 fix section-bg-2'>
        <div className='container'>
          <div className='achievement-wrapper style-2 !flex-col'>
            <div className='mb-0 section-title'>
              <span className='text-white wow fadeInUp'>{locale === 'ar' ? 'إنجازاتنا' : 'Achievement'}</span>

            </div>
            <div className='counter-area'>
              <div className='counter-items wow fadeInUp' data-wow-delay='.3s'>
                <div className='icon'>
                  <img src='/assets/img/achievement-icon/01.svg' alt='icon-img' />
                </div>
                <div className='content'>
                  <h2>
                    <CounterUp count={num.num_of_courses} />+
                  </h2>
                  <p>{locale === 'ar' ? 'كورسات' : 'Courses'}</p>
                </div>
              </div>
              <div className='counter-items wow fadeInUp' data-wow-delay='.5s'>
                <div className='icon'>
                  <img src='/assets/img/achievement-icon/02.svg' alt='icon-img' />
                </div>
                <div className='content'>
                  <h2>
                    <CounterUp count={num.num_of_lessons} />+
                  </h2>
                  <p>{locale === 'ar' ? 'دروس' : 'Lessons'}</p>
                </div>
              </div>
              <div className='counter-items wow fadeInUp' data-wow-delay='.7s'>
                <div className='icon'>
                  <img src='/assets/img/achievement-icon/03.svg' alt='icon-img' />
                </div>
                <div className='content'>
                  <h2>
                    <CounterUp count={num.num_of_teachers} />+
                  </h2>
                  <p>{locale === 'ar' ? 'معلم' : 'Teachers'}</p>
                </div>
              </div>
              <div className='counter-items wow fadeInUp' data-wow-delay='.9s'>
                <div className='icon'>
                  <img src='/assets/img/achievement-icon/04.svg' alt='icon-img' />
                </div>
                <div className='content'>
                  <h2>
                    <CounterUp count={num.num_of_users} />+
                  </h2>
                  <p>{locale === 'ar' ? 'الطلاب' : 'Students'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
