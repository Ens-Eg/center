import { useState } from 'react'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay, EffectFade, Navigation } from 'swiper/modules'
import 'swiper/css/effect-fade'
import { useIntl } from 'react-intl'
import ImageLoad from './ImageLoad'

export default function SwiperAdv({ banner, type }) {
  const [banners] = useState(banner)
  const [Reload, setReload] = useState(0)
  const { locale } = useIntl()

  const cors = [Autoplay, Navigation, EffectFade]

  console.log(banners)

  return (
    <section className='relative'>
      <div
        style={{
          clipPath:
            type !== 'h-vac' ? 'polygon(0 0, 100% 0, 100% 90%, 0% 100%)' : 'polygon(0 0, 100% 0, 100% 100%, 0% 100%)'
        }}
        className='overflow-hidden relative select-none'
      >
        <Swiper
          spaceBetween={30}
          loop
          navigation={{
            nextEl: `.swiper-button-nextSwiperAdv`,
            prevEl: `.swiper-button-prevSwiperAdv`
          }}
          effect={type === 'h-vac' ? 'fade' : 'slide'}
          onSlideChange={() => setReload(Reload + 1)}
          autoplay={{
            delay: 5000,
            disableOnInteraction: false,
            waitForTransition: true,
            pauseOnMouseEnter: true
          }}
          pagination={{
            clickable: true
          }}
          modules={cors}
          className='mySwiper'
        >
          {banners.map((ele, i) => (
            <SwiperSlide key={i} className='relative'>
              <div className=' w-full  overflow-hidden h-[60dvh] relative'>
                <ImageLoad
                  src={ele.large_image}
                  alt='h-vac'
                  className='hidden object-cover w-full h-full md:block'
                  resize={{ width: 1000, height: 1000 }}
                />
                <ImageLoad
                  src={ele.small_image}
                  alt='h-vac'
                  className='block object-cover w-full h-full md:hidden'
                  resize={{ width: 1000, height: 1000 }}
                />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  )
}
