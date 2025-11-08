import Link from 'next/link'
import { Autoplay, Navigation, Pagination } from 'swiper/modules'
import { Swiper, SwiperSlide } from 'swiper/react'
import { useIntl } from 'react-intl'
import ImageLoad from './ImageLoad'

export default function ProjectSlider2({ random_courses, showDots }) {
  const { locale } = useIntl()

  const swiperOptions = {
    modules: [Autoplay, Pagination, Navigation],
    spaceBetween: 30,
    speed: 1500,
    key: locale,
    dir: locale === 'ar' ? 'rtl' : 'ltr',
    loop: true,
    autoplay: {
      delay: 1500,
      disableOnInteraction: false
    },
    pagination: {
      el: '.dot-2',
      clickable: true
    },
    navigation: {
      nextEl: '.project-next',
      prevEl: '.project-prev'
    },
    breakpoints: {
      1199: {
        slidesPerView: 3
      },
      991: {
        slidesPerView: 2
      },
      767: {
        slidesPerView: 2
      },

      575: {
        slidesPerView: 1
      },

      0: {
        slidesPerView: 1
      }
    }
  }

  return (
    <>
      <div className='swiper project-slider-2'>
        <Swiper {...swiperOptions} className='swiper-wrapper'>
          {random_courses.map(course => (
            <SwiperSlide key={course.id}>
              <div className='project-items style-2'>
                <div className='project-image'>
                  <ImageLoad
                    resize={{ width: 400, height: 400 }}
                    src={course.image}
                    alt='project-img'
                    className='object-cover w-full h-[200px]'
                  />
                  <div className='project-content'>
                    <p className='text-xl font-bold'>{course.name}</p>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      {showDots && (
        <div className='swiper-dot-2'>
          <div className='dot-2' />
        </div>
      )}
    </>
  )
}
