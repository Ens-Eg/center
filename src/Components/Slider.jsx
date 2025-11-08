// components/Slider.js
import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay, Navigation } from 'swiper/modules'
import { useIntl } from 'react-intl'
import { Card, Skeleton, Typography } from '@mui/material'
import ImageLoad from './ImageLoad'
import { useTheme } from '@emotion/react'
import { IoIosArrowBack, IoIosArrowForward } from 'react-icons/io'

const Slider = ({ banners, loadingBanner }) => {
  const { locale } = useIntl()
  const theme = useTheme()
  const isRTL = locale === 'ar'

  return (
    <div className='px-[1.5rem]'>
      <Card className='container mt-5  !p-2  relative'>
        {loadingBanner && (
          <div
            className='absolute top-0 left-0 w-full h-full z-[55555]'
            style={{ backgroundColor: theme.palette.background.default }}
          >
            <Skeleton variant='rectangular' height={'100%'} className='' />
          </div>
        )}
        <Swiper
          modules={[Navigation, Autoplay]}
          spaceBetween={50}
          slidesPerView={1}
          navigation={{
            prevEl: '.swiper-button-prev',
            nextEl: '.swiper-button-next'
          }}
          autoplay={{
            delay: 5000,
            disableOnInteraction: false,
            waitForTransition: true,
            pauseOnMouseEnter: true
          }}
          className='mySwiper rounded-md overflow-hidden'
        >
          {/* السلايدات */}
          {banners.map(banner => (
            <SwiperSlide key={banner.id} className=''>
              <div className='h-[250px] md:h-[400px]   relative '>
                <ImageLoad src={banner.image} alt={banner.title_ar} className='!w-full !h-full object-cover ' />

                <div className='absolute top-0 left-0 w-full h-full bg-black/10  items-start justify-start p-16 hidden md:flex'>
                  <div
                    style={{ background: theme.palette.background.paper }}
                    className='flex flex-col gap-2 p-4 rounded-md shadow-2xl max-w-[400px] '
                  >
                    <Typography variant='h5' sx={{ fontWeight: 'bold' }}>
                      {locale === 'ar' ? banner.title_ar : banner.title_en}
                    </Typography>
                    <Typography variant='body1'>
                      {locale === 'ar' ? banner.description_ar : banner.description_en}
                    </Typography>
                  </div>
                </div>
              </div>
              <div className='md:hidden mt-5'>
                <Typography variant='h5' sx={{ fontWeight: 'bold' }}>
                  {locale === 'ar' ? banner.title_ar : banner.title_en}
                </Typography>
                <Typography variant='body1'>
                  {locale === 'ar' ? banner.description_ar : banner.description_en}
                </Typography>
              </div>
            </SwiperSlide>
          ))}

          {/* أزرار التنقل مع أيقونات React Icons */}
          <div className='absolute top-0 left-0 w-full h-[250px] md:h-[400px]'>
            <div
              className={`absolute  inset-y-0 ${isRTL ? 'right-0' : 'left-0'}
          flex items-center px-4 z-10`}
            >
              <button
                className={`swiper-button-prev disabled:opacity-0 disabled:invisible duration-300 hover:-translate-y-0.5 ${
                  theme.palette.mode === 'dark' ? '!text-white' : '!text-black'
                }`}
                style={{
                  backgroundColor: theme.palette.background.paper
                }}
                aria-label='prev'
              >
                <IoIosArrowBack
                  className={`
              ${isRTL ? 'transform rotate-180' : ''}`}
                />
              </button>
            </div>
            <div
              className={`absolute inset-y-0 ${isRTL ? 'left-0' : 'right-0'}
          flex items-center px-4 z-10`}
            >
              <button
                className={`swiper-button-next disabled:opacity-0 disabled:invisible duration-300 hover:-translate-y-0.5  ${
                  theme.palette.mode === 'dark' ? '!text-white' : '!text-black'
                }`}
                style={{
                  backgroundColor: theme.palette.background.paper
                }}
                aria-label='next'
              >
                <IoIosArrowForward
                  className={`
              ${isRTL ? 'transform rotate-180' : ''}`}
                />
              </button>
            </div>
          </div>
        </Swiper>
      </Card>
    </div>
  )
}

export default Slider
