import Link from 'next/link'
import { Autoplay, Navigation, Pagination } from 'swiper/modules'
import { Swiper, SwiperSlide } from 'swiper/react'
import { useIntl } from 'react-intl'
import { IoShareSocialSharp } from 'react-icons/io5'
import { FaFacebookF, FaLinkedinIn, FaTwitter } from 'react-icons/fa'
import ImageLoad from './ImageLoad'

export default function Team({ random_courses, type, showDots }) {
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
      nextEl: '.swiper-button-next2',
      prevEl: '.swiper-button-prev2'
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
      <div className='swiper team-slider-2'>
        <Swiper {...swiperOptions} className='swiper-wrapper'>
          {type === 'course'
            ? random_courses.map(course => (
                <SwiperSlide key={course.id}>
                  <div className='team-card-items'>
                    <div className='team-image'>
                      <ImageLoad
                        resize={{ width: 500, height: 500 }}
                        src={course.image}
                        alt='project-img'
                        className='object-cover w-full !h-[400px]'
                      />
                      {/* <div className='social-profile'>
                        <span className='!flex justify-center items-center plus-btn'>
                          <IoShareSocialSharp />
                        </span>

                        <ul>
                          <li>
                            <Link href='#' className='!flex justify-center items-center'>
                              <FaFacebookF />
                            </Link>
                          </li>
                          <li>
                            <Link href='#' className='!flex justify-center items-center'>
                              <FaTwitter />
                            </Link>
                          </li>
                          <li>
                            <Link href='#' className='!flex justify-center items-center'>
                              <FaLinkedinIn />
                            </Link>
                          </li>
                        </ul>
                      </div> */}
                    </div>
                    <div className='text-center team-content'>
                      <h3>{course.name}</h3>
                      {/* <p>Web Designer</p> */}
                    </div>
                  </div>
                </SwiperSlide>
              ))
            : ''}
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
