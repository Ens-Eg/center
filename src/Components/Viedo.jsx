// components/Slider.js
import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay, Navigation } from 'swiper/modules'
import { useIntl } from 'react-intl'
import { Card, CircularProgress, Skeleton, Typography } from '@mui/material'
import ImageLoad from './ImageLoad'
import { useTheme } from '@emotion/react'
import { IoIosArrowBack, IoIosArrowForward } from 'react-icons/io'
import ReactPlayer from 'react-player'
import { Player } from 'video-react'

const VideoView = ({ videoPlayers, poster, type }) => {
  const { locale } = useIntl()
  const theme = useTheme()
  const isRTL = locale === 'ar'

  return (
    <div className={`${!type ? 'px-[1.5rem]' : ''} relative`}>
      {type ? (
        <SwiperVideo videoPlayers={videoPlayers} poster={poster} isRTL={isRTL} theme={theme} type={type} />
      ) : (
        <Card className='container mt-5  !p-2 '>
          <SwiperVideo videoPlayers={videoPlayers} poster={poster} isRTL={isRTL} theme={theme} type={type} />
        </Card>
      )}
    </div>
  )
}

const SwiperVideo = ({ videoPlayers, poster, isRTL, theme, type }) => {
  const modules = [Navigation]
  if (!type) {
    modules.push(Autoplay)
  }

  return (
    <Swiper
      modules={modules}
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
      rtl={isRTL}
      className={`mySwiper SwiperVideo  ${!type ? 'rounded-md overflow-hidden' : ''}`}
    >
      {videoPlayers.map(videoPlayer => (
        <SwiperSlide
          key={videoPlayer.id}
          className={` ${type ? (!poster ? '!h-[60vh] !min-h-[300px]' : '!h-auto !max-h-[70vh]') : ''} relative`}
        >
          <div className='absolute inset-0 flex items-center justify-center bg-main-color/10'>
            <CircularProgress disableShrink />
          </div>
          <div className='h-full w-full relative z-10 max-h-[70vh] '>
            {videoPlayer.includes('youtube') ? (
              <ReactPlayer
                url={videoPlayer}
                controls={true}
                width='100%'
                height={'100%'}
                stop={videoPlayer ? false : true}
              />
            ) : poster ? (
              <Player src={videoPlayer} poster={poster} height={'100%'} />
            ) : (
              <ImageLoad
                src={videoPlayer}
                notFound={videoPlayer ? false : true}
                alt={videoPlayer}
                stop={videoPlayer ? false : true}
                className={`${!type ? '!w-[100%] !h-[100%]  rounded-md' : 'object-cover'} h-full `}
              />
            )}
          </div>
        </SwiperSlide>
      ))}

      <div className={` ${!type ? 'h-[250px] md:h-[400px] absolute top-0 left-0 w-full' : ''}`}>
        <div
          className={`absolute h-[40px]  top-1/2 -translate-y-1/2 inset-y-0 ${isRTL ? 'right-0' : 'left-0'}
    flex items-center px-4 z-10`}
        >
          <button
            className={`swiper-button-prev disabled:opacity-0 disabled:invisible duration-300 hover:-translate-y-0.5 text-white hover:bg-main-color/50 !bg-main-color`}
            aria-label='prev'
          >
            <IoIosArrowBack
              className={`
        ${isRTL ? 'transform rotate-180' : ''}`}
            />
          </button>
        </div>
        <div
          className={`absolute h-[40px]  top-1/2 -translate-y-1/2 inset-y-0 ${isRTL ? 'left-0' : 'right-0'}
    flex items-center px-4 z-10`}
        >
          <button
            className={`swiper-button-next disabled:opacity-0 disabled:invisible duration-300 hover:-translate-y-0.5  text-white hover:bg-main-color/50 !bg-main-color`}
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
  )
}

export default VideoView
