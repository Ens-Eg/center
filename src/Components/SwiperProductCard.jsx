import { useRouter } from 'next/router'
import React from 'react'
import { MdOutlineKeyboardArrowLeft, MdOutlineKeyboardArrowRight } from 'react-icons/md'
import ReactPlayer from 'react-player'
import SwiperCore, { Navigation, Autoplay } from 'swiper/core'
import { Swiper, SwiperSlide } from 'swiper/react'

SwiperCore.use([Navigation, Autoplay])

const style = {
  title: `absolute || opacity-0 || invisible || group-hover:opacity-100 || group-hover:visible || bottom-[calc(100%)] || w-full || rounded-sm || bg-[#253237] || text-white || text-sm || z-10 || px-1 || py-1 || duration-500 || text-center`,
  arrowDown: `arrowDown || opacity-0 || invisible || group-hover:opacity-100 || group-hover:visible || top-[0] || absolute || left-1/2 || -translate-x-1/2 || duration-500`,
  newBtn: `absolute || top-0  || z-10 || bg-blue-500 || text-[12px] || font-semibold || px-2 || py-1 || text-white || rounded-full`,
  discount: `absolute || top-0  || z-10 || bg-[#c81d1d] || text-[12px] || font-semibold || px-3 || py-1 || text-white || rounded-full`,
  swiperIcon: `w-[35px] || h-[35px] || bg-maintext || text-bg-body || rounded-full || flex || items-center || justify-center || text-lg`,
  swiperBtn: `w-[30px] || h-[30px] || cursor-pointer || text-xl || text-mainColor || rounded-full || flex || justify-center || items-center || border  || duration-500`
}

function SwiperProduct({ data, type }) {
  const classBtn = 'Product'
  const { locale } = useRouter()

  return (
    <div className='relative'>
      {data.length !== 1 && (
        <div className='flex || gap-3 '>
          <button
            className={`${style.swiperBtn} || swiperBtnControl || absolute || top-1/2 || -translate-y-1/2 || start-[10px] z-[2000] bg-main-color !border-main-color text-white hover:bg-main-color/70  || productPrev${classBtn}${type}`}
          >
            {locale === 'ar' ? <MdOutlineKeyboardArrowRight /> : <MdOutlineKeyboardArrowLeft />}
          </button>
          <button
            className={`${style.swiperBtn} || swiperBtnControl || absolute || top-1/2 || -translate-y-1/2 || end-[10px] z-[2000] bg-main-color !border-main-color text-white hover:bg-main-color/70 || || productNext${classBtn}${type}`}
          >
            {locale !== 'ar' ? <MdOutlineKeyboardArrowRight /> : <MdOutlineKeyboardArrowLeft />}{' '}
          </button>
        </div>
      )}
      <div className='overflow-hidden rounded-md'>
        <div className={``}>
          <Swiper
            key={locale}
            spaceBetween={10}
            slidesPerView={'auto'}
            autoplay={
              type === 'reels'
                ? false
                : {
                    delay: 2500,
                    disableOnInteraction: false,
                    pauseOnMouseEnter: true,
                    waitForTransition: true
                  }
            }
            breakpoints={{
              0: {
                slidesPerView: 1
              },
              640: {
                slidesPerView: 1
              },
              768: {
                slidesPerView: data.length === 1 ? 1 : type === 'reels' ? 1 : 2
              },
              1024: {
                slidesPerView: data.length === 1 ? 1 : type === 'reels' ? 1 : 2
              },
              1280: {
                slidesPerView: data.length === 1 ? 1 : type === 'reels' ? 1 : 2
              }
            }}
            navigation={{
              prevEl: `.productPrev${classBtn}${type}`,
              nextEl: `.productNext${classBtn}${type}`
            }}
          >
            {data.map((array, i) => (
              <SwiperSlide key={i}>
                <div className='rounded-md overflow-hidden'>
                  <ReactPlayer url={array} controls={true} width='100%' height='250px' />
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>
    </div>
  )
}

export default SwiperProduct
