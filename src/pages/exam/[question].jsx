// import Complete from "@/components/QusestionType/Matching/Complete/Complete";
import Link from 'next/link'
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogContent,
  Grid,
  IconButton,
  Stepper,
  Typography
} from '@mui/material'
import { useRouter } from 'next/router'
import { Fragment, useEffect, useRef, useState } from 'react'
import { w3cwebsocket as W3CWebSocket } from 'websocket'
import { createTheme, styled, ThemeProvider } from '@mui/material/styles'
import { useIntl } from 'react-intl'
import { IoExitOutline } from 'react-icons/io5'
import Cookies from 'js-cookie'
import { toast } from 'react-toastify'
import { useSelector } from 'react-redux'
import Single from 'src/Components/Questions/Single'
import BooleanFn from 'src/Components/Questions/Boolean'
import Multiply from 'src/Components/Questions/Multiply'
import Matching from 'src/Components/Questions/Matching'
import Complete from 'src/Components/Questions/complete'
import Article from 'src/Components/Questions/Article'
import Drawing from 'src/Components/Questions/Drawing'
import Todo from 'src/Components/Questions/Todo'
import { axiosGet, axiosPost } from 'src/Components/axiosCall'
import { decryptData } from 'src/Components/encryption'
import IconifyIcon from 'src/Components/icon'
import ImageLoad from 'src/Components/ImageLoad'
import BlankLayout from 'src/@core/layouts/BlankLayout'
import Congratulations from 'src/Components/Congratulations'

const CustomCloseButton = styled(IconButton)(() => ({
  top: 0,
  right: 0,
  color: 'white',
  position: 'absolute',
  boxShadow: '20px',
  transform: 'translate(-25px, 10px)',
  borderRadius: '10px',
  backgroundColor: `#fe1644 !important`,
  transition: 'transform 0.25s ease-in-out, box-shadow 0.25s ease-in-out',
  '&:hover': {
    transform: 'translate(-22px, 7px)'
  }
}))

function Question() {
  const [time, setTime] = useState(false)
  const [number, setNumber] = useState({ start: 0, end: 0 })
  const [data, setData] = useState(false)
  const [loading, setLoading] = useState(true)
  const [startSheet, setStartSheet] = useState(false)
  const [finish, setFinish] = useState(false)
  const { locale } = useRouter()
  const prevChatUser = useRef(null)
  const [socket, setSocket] = useState(null)
  const userData = useSelector(rx => rx.auth.data)

  const {
    query: { question, retest },
    push
  } = useRouter()

  const [error, setError] = useState(false)
  const [canExam, setCanExam] = useState(false)

  useEffect(() => {
    if (question) {
      axiosGet(`structure/lessons/${question}/`, locale).then(res => {
        if (res.status) {
          setLoading(false)
          if (!res.results?.can_view) {
            setError(true)

            return
          }
          if (!res.results?.can_exam) {
            setError(true)
            setCanExam(true)

            return
          }
          setError(false)

          return
        }

        push(`/${locale}/404`)
      })
    }
  }, [question, locale])

  const { messages } = useIntl()
  const authToken = Cookies.get('sub')
  const [percent, setPercent] = useState(0)
  const timeRef = useRef({ hours: 0, minutes: 0, seconds: 0 })
  useEffect(() => {
    let ws
    let reconnectTimeout

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden' && ws.readyState === WebSocket.OPEN) {
        return
      }
    }

    const connectWebSocket = () => {
      try {
        ws = new W3CWebSocket(
          `wss://${process.env.SHEET_URL}/sheet/${startSheet}/?token=${decryptData(authToken).token}`
        )

        ws.onopen = () => {
          console.log('open')
        }

        ws.onmessage = event => {
          console.log(event.data)
          const message = JSON.parse(event.data)
          if (message.message.true + 1) {
            setFinish(message.message)
            setData(false)
            setLoading(false)
          } else {
            if (message.message.time) {
              setTime(message.message.time)
            }
            setPercent(message.message.percent)
            setData(message.message.data)
            setNumber({ end: message.message.length, start: message.message.now })
            setLoading(false)
          }
        }

        ws.onclose = () => {
          console.log('close')
          if (startSheet && startSheet === prevChatUser.current) {
            reconnectTimeout = setTimeout(connectWebSocket, 3000) // 3 seconds delay, adjust as needed
          }
        }

        setSocket(ws)

        document.addEventListener('visibilitychange', handleVisibilityChange)
      } catch (err) {}
    }

    if (startSheet && startSheet !== prevChatUser.current) {
      // Update previous chat_user value
      prevChatUser.current = startSheet
      connectWebSocket()
    }

    return () => {
      if (ws) {
        ws.close()
        document.removeEventListener('visibilitychange', handleVisibilityChange)
      }
      if (reconnectTimeout) {
        clearTimeout(reconnectTimeout)
      }
    }
  }, [authToken, locale, startSheet])
  useEffect(() => {
    let intervalId

    const updateTime = () => {
      if (!loading && data && time) {
        const currentTime = new Date() // Get current time
        currentTime.setSeconds(currentTime.getSeconds() + 2)
        const startTime = new Date(time) // Provided timestamp
        const timeDifference = Math.floor((currentTime - startTime) / 1000) // Calculate time difference in seconds

        let hours = Math.floor(timeDifference / 3600) // Calculate hours
        let minutes = Math.floor((timeDifference % 3600) / 60) // Calculate minutes
        let seconds = timeDifference % 60 // Calculate seconds

        // Handle negative values
        if (hours < 0 || minutes < 0 || seconds < 0) {
          hours = 0
          minutes = 0
          seconds = 0
        }

        timeRef.current = { hours, minutes, seconds } // Update timeRef
        document.querySelector('#second').innerHTML = seconds.toString().padStart(2, '0') // Update seconds display
        document.querySelector('#minutes').innerHTML = minutes.toString().padStart(2, '0') // Update minutes display
        document.querySelector('#hours').innerHTML = hours.toString().padStart(2, '0') // Update hours display

        // Adjust minutes and hours if needed
        if (timeRef.current.seconds === 60) {
          timeRef.current.seconds = 0
          timeRef.current.minutes++

          if (timeRef.current.minutes === 60) {
            timeRef.current.minutes = 0
            timeRef.current.hours++
          }
        }
        if (isTimeExceeded()) {
          document.querySelector('#LateTime').style.background = '#ef4444'
          document.querySelector('#LateTime').innerHTML =
            locale === 'ar' ? 'لقد قمت بالفعل بالاجابة على السؤال' : 'You Late'
          document.querySelector('#changeBgTime').style.background = '#ef4444'
          document.querySelector('#borderColorTime').style.borderColor = '#dc4444'
        } else {
          document.querySelector('#LateTime').style.background = '#028585'
          document.querySelector('#LateTime').innerHTML = locale === 'ar' ? 'وقت الاجابة' : 'Time To Answer'
          document.querySelector('#changeBgTime').style.background = '#028585'
          document.querySelector('#borderColorTime').style.borderColor = '#137b7b'
        }
      } else {
        timeRef.current = { hours: 0, minutes: 0, seconds: 0 }
      }
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        return
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)

    // Start the timer initially
    intervalId = setInterval(updateTime, 1000)

    return () => {
      clearInterval(intervalId)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [loading, data, time])

  const isTimeExceeded = () => {
    if (timeRef.current.hours > parseInt(data.time.split(':')[0])) {
      return true
    } else if (
      timeRef.current.hours === parseInt(data.time.split(':')[0]) &&
      timeRef.current.minutes > parseInt(data.time.split(':')[1])
    ) {
      return true
    } else if (
      timeRef.current.hours === parseInt(data.time.split(':')[0]) &&
      timeRef.current.minutes === parseInt(data.time.split(':')[1]) &&
      timeRef.current.seconds > parseInt(data.time.split(':')[2])
    ) {
      return true
    }

    return false
  }

  const sendMessage = data => {
    if (socket) {
      socket?.send(
        JSON.stringify({
          message: [...data]
        })
      )
    }
  }
  const [answer, setAnswer] = useState([])
  const [openImg, setOpenImg] = useState(false)
  function CircularProgressWithLabel(props) {
    const [progress, setProgress] = useState(0)

    useEffect(() => {
      const timer = setInterval(() => {
        setProgress(prevProgress => {
          const diff = props.value - prevProgress
          const step = diff / 20 // Adjust the speed of animation by dividing diff
          if (prevProgress >= props.value) {
            clearInterval(timer)

            return props.value
          } else {
            return prevProgress + step
          }
        })
      }, 50) // Adjust animation speed by changing interval

      return () => {
        clearInterval(timer)
      }
    }, [props.value])

    return (
      <Box sx={{ position: 'relative', display: 'inline-flex' }}>
        <CircularProgress
          variant='determinate'
          thickness={4}
          className={`!transition-colors !duration-300 !w-[100px] ${
            progress < 50 ? '!text-red-500' : progress < 75 ? '!text-orange-500' : '!text-green-500'
          } || !h-[100px] relative z-20`}
          value={progress}
        />
        <div className='absolute !w-[100px] || !h-[100px] rounded-full border-[10px] border-gray-200 inset-0'></div>
        <Box
          sx={{
            top: 0,
            left: 0,
            bottom: 0,
            right: 0,
            position: 'absolute',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <Typography
            variant='caption'
            component='div'
            color='text.secondary'
            className={`relative z-10 !transition-colors !duration-300 !text-lg ${
              progress < 50 ? '!text-red-500' : progress < 75 ? '!text-orange-500' : '!text-green-500'
            }`}
          >
            {`${Math.round(props.value)}%`}
          </Typography>
        </Box>
      </Box>
    )
  }

  const lightTheme = createTheme({
    palette: {
      mode: 'light'
    }
  })

  return (
    <ThemeProvider theme={lightTheme}>
      <div className=''>
        {userData?.age ? (
          new Date(userData?.age).getFullYear() - new Date().getFullYear() < 12 ? (
            <>
              <div
                style={{
                  background: `#1673b2 `
                }}
                className='fixed inset-0 z-40 overflow-hidden'
              ></div>
              <div
                style={{
                  background:
                    'url(https://onze-egypt.s3.us-east-005.backblazeb2.com/WhatsApp+Image+2024-07-05+at+01.33.43_acc50ed8.jpg)'
                }}
                className='fixed inset-0 z-50 overflow-hidden animationBg'
              ></div>
            </>
          ) : (
            <div className='fixed inset-0 overflow-hidden || z-10'>
              <div className='fixed inset-0 flex items-center justify-center' style={{ zIndex: 11111111111111 }}></div>

              <div className='HomePageContainer !overflow-hidden w-[100vw] || h-screen'>
                <div>
                  <nav className='main'>
                    <div className='absolute-container'>
                      <div className='switch-to-jungle biomebutton'>
                        <h4>Jungle</h4>
                      </div>
                    </div>
                  </nav>
                  <div className='mountain-biome currentbiome'>
                    <div className='star-container'>
                      <div className='star'></div>
                      <div className='star'></div>
                      <div className='star'></div>
                    </div>
                    <div className='cloud-container'>
                      <div className='cloud'></div>
                      <div className='cloud cloud2'></div>
                    </div>
                    <div className='orbit'>
                      <div className='sun'></div>
                      <div className='moon '>
                        <div className='moon_crater'></div>
                        <div className='moon_crater'></div>
                        <div className='moon_crater'></div>
                        <div className='moon_crater'></div>
                        <div className='moon_crater'></div>
                      </div>
                    </div>
                    <div className='mountain left-[-40%] md:left-[-0%]  lg:left-[-10%]'></div>
                    <div className='mountain2 right-[20%] md:right-[-10%]  lg:right-[-40%]'></div>
                  </div>
                </div>
              </div>
            </div>
          )
        ) : (
          <>
            <div
              style={{
                background: `#1673b2 `
              }}
              className='fixed inset-0 z-40 overflow-hidden'
            ></div>
            <div
              style={{
                background:
                  'url(https://onze-egypt.s3.us-east-005.backblazeb2.com/WhatsApp+Image+2024-07-05+at+01.33.43_acc50ed8.jpg)'
              }}
              className='fixed inset-0 z-50 overflow-hidden animationBg'
            ></div>
          </>
        )}
        <Link
          href={`/${locale}/lessons/${question}`}
          className='fixed top-[20px] flex items-center gap-1 start-[20px] bg-mainColor || text-white || select-none || px-4 || py-2 || rounded-md cursor-pointer '
          style={{ zIndex: 11111 }}
        >
          <IoExitOutline className={`${locale === 'ar' ? '' : 'rotate-180'}`} />
          {messages.exit}
        </Link>

        <Dialog
          open={Boolean(openImg)}
          className='homeAppS'
          fullWidth
          aria-labelledby='alert-dialog-title'
          aria-describedby='alert-dialog-description'
          sx={{ width: '100%' }}
          maxWidth='xl'
          onClose={(event, reason) => {
            setOpenImg(false)
          }}
        >
          <DialogContent>
            <Grid sx={{ mb: 8 }}>
              <CustomCloseButton
                onClick={() => {
                  setOpenImg(false)
                }}
              >
                <IconifyIcon icon='tabler:x' fontSize='1.25rem' />
              </CustomCloseButton>
            </Grid>
            <div className='min-h-[400px] ~~ flex ~~ items-center ~~ justify-center'>
              {openImg && (
                <ImageLoad
                  src={openImg}
                  placeholderSrc={openImg}
                  className='!max-w-[600px] object-cover'
                  alt={'Image'}
                />
              )}
            </div>
          </DialogContent>
        </Dialog>

        <Dialog
          open={true}
          dir={locale === 'ar' ? 'rtl' : 'ltr'}
          aria-labelledby='alert-dialog-title'
          aria-describedby='alert-dialog-description'
          fullWidth
          maxWidth='xl'
        >
          <DialogContent>
            {loading ? (
              <div className='relative min-h-[550px]'>
                <div className='clock'>
                  <div className='top'></div>
                  <div className='right'></div>
                  <div className='bottom'></div>
                  <div className='left'></div>
                  <div className='center'></div>
                  <div className='shadowClock'></div>
                  <div className='hour'></div>
                  <div className='minute'></div>
                  <div className='second'></div>
                </div>
              </div>
            ) : (
              <div className='relative min-h-[550px] || flex || flex-col'>
                {data ? (
                  <div className='relative flex-1 || flex || flex-col'>
                    <div className='flex-1 || relative'>
                      <div className='flex || justify-between || items-center'>
                        <div className=''>
                          <h2
                            id='changeBgTime'
                            className='rounded-b-xl || bg-[#137b7b] || text-white || duration-300 || flex || items-center  || w-fit || justify-center'
                          >
                            <span className='px-3 || pt-3 || pb-2 || flex || items-center || flex-col || justify-center || text-md || min-w-[70px]'>
                              <span id='hours'>00</span>
                              <span className='text-[10px] || font-semibold || uppercase'>
                                {locale === 'ar' ? 'ساعة' : 'Hour'}
                              </span>
                            </span>
                            <span
                              id='borderColorTime'
                              className='px-3 || pt-3 || border-[#137b7b] || pb-2 duration-300 || flex || items-center || flex-col || justify-center || border-s-2 || border-e-2  || text-md || min-w-[70px]'
                            >
                              <span id='minutes'>00</span>
                              <span className='text-[10px] || font-semibold || uppercase'>
                                {locale === 'ar' ? 'دقيقة' : 'Minute'}
                              </span>
                            </span>
                            <span className='px-3 || pt-3 || pb-2 || flex || items-center || flex-col || justify-center  || text-md || min-w-[70px]'>
                              <span id='second'>00</span>
                              <span className='text-[10px] || font-semibold || uppercase'>
                                {locale === 'ar' ? 'ثانية' : 'Second'}
                              </span>
                            </span>
                          </h2>
                          <h2
                            id='LateTime'
                            className={`text-center || text-xs bg-[#028585] || text-white || duration-300 || rounded-b-lg || py-1 || w-fit || mx-auto || px-2`}
                          >
                            {locale === 'ar' ? 'الوقت المتبقي' : 'Remaining Time'}
                          </h2>
                        </div>
                        <div className=''>
                          <h2 className='rounded-b-xl bg-[#028585] || text-white  || flex || items-center  || w-fit || justify-center'>
                            <span className='px-3 || pt-3 || pb-2 || flex || items-center || flex-col || justify-center || text-md || min-w-[70px]'>
                              <span>{data.time.split(':')[0]}</span>
                              <span className='text-[10px] || font-semibold || uppercase'>
                                {locale === 'ar' ? 'ساعة' : 'Hour'}
                              </span>
                            </span>
                            <span className='px-3 || pt-3 || pb-2 || flex || items-center || flex-col || justify-center || border-s-2 || border-e-2 || border-[#137b7b] || text-md || min-w-[70px]'>
                              <span>{data.time.split(':')[1]}</span>
                              <span className='text-[10px] || font-semibold || uppercase'>
                                {locale === 'ar' ? 'دقيقة' : 'Minute'}
                              </span>
                            </span>
                            <span className='px-3 || pt-3 || pb-2 || flex || items-center || flex-col || justify-center  || text-md || min-w-[70px]'>
                              <span>{data.time.split(':')[2]}</span>
                              <span className='text-[10px] || font-semibold || uppercase'>
                                {locale === 'ar' ? 'ثانية' : 'Second'}
                              </span>
                            </span>
                          </h2>
                          <h2 className='text-center || text-xs bg-[#028585] || text-white || rounded-b-lg || py-1 || w-fit || mx-auto || px-2'>
                            {locale === 'ar' ? 'وقت الاجابة' : 'Time To Answer'}
                          </h2>
                        </div>
                      </div>
                      <div className=''>
                        {data.type === 'single' && (
                          <Single
                            timeRef={timeRef}
                            setOpenImg={setOpenImg}
                            data={data}
                            answer={answer}
                            setAnswer={setAnswer}
                          />
                        )}
                        {data.type === 'boolean' && (
                          <BooleanFn
                            timeRef={timeRef}
                            setOpenImg={setOpenImg}
                            data={data}
                            answer={answer}
                            setAnswer={setAnswer}
                          />
                        )}
                        {data.type === 'multiply' && (
                          <Multiply
                            timeRef={timeRef}
                            setOpenImg={setOpenImg}
                            data={data}
                            answer={answer}
                            setAnswer={setAnswer}
                          />
                        )}
                        {data.type === 'matching' && (
                          <Matching
                            timeRef={timeRef}
                            setOpenImg={setOpenImg}
                            data={data}
                            answer={answer}
                            setAnswer={setAnswer}
                          />
                        )}
                        {data.type === 'sorting' && (
                          <Todo
                            timeRef={timeRef}
                            setOpenImg={setOpenImg}
                            data={data}
                            answer={answer}
                            setAnswer={setAnswer}
                          />
                        )}
                        {data.type === 'complete' && (
                          <Complete
                            timeRef={timeRef}
                            setOpenImg={setOpenImg}
                            data={data}
                            answer={answer}
                            setAnswer={setAnswer}
                          />
                        )}
                        {data.type === 'article' && (
                          <Article
                            timeRef={timeRef}
                            setOpenImg={setOpenImg}
                            data={data}
                            answer={answer}
                            setAnswer={setAnswer}
                          />
                        )}
                        {data.type === 'drawing' && (
                          <Drawing
                            timeRef={timeRef}
                            setOpenImg={setOpenImg}
                            data={data}
                            answer={answer}
                            setAnswer={setAnswer}
                          />
                        )}
                      </div>
                    </div>

                    <div
                      style={{ direction: 'ltr' }}
                      className=' sticky bottom-[10px] z-30 || items-center || mt-auto  flex w-full || justify-between'
                    >
                      <p className='select-none cta2'>
                        <span className={`flex || gap-1 ${locale === 'ar' ? 'flex-row-reverse' : ''}`}>
                          <span>{number.start + 1}</span>
                          <span>{locale === 'ar' ? 'من' : 'Of'}</span>
                          <span>{number.end}</span>
                        </span>
                      </p>
                      <p className='select-none cta2'>
                        <span className={`flex || gap-1 ${locale === 'ar' ? 'flex-row-reverse' : ''}`}>
                          <span>{locale === 'ar' ? 'نسبة الاجابات الصحيحة' : 'Correct Answers Percentage'}:</span>
                          <span>{percent}%</span>
                        </span>
                      </p>

                      <div className='select-none wrapper2'>
                        <button
                          onClick={() => {
                            if (answer.length === 0) {
                              return toast.error('Please Answer')
                            }
                            if (!answer?.answer && data.text === 'complete') {
                              return toast.error('Please Answer')
                            }

                            let dataFind
                            if (data.type === 'matching') {
                              dataFind = [...answer[0].value].map(el => {
                                return { text: el.from.data, to: el.to.data ? el.to.data : '' }
                              })
                            } else {
                              dataFind = answer[0].value.map(el => {
                                return { text: el.text ? el.text : el.value, to: el.to ? el.to : '' }
                              })
                            }

                            setLoading(true)
                            sendMessage(dataFind)
                            setAnswer([])
                          }}
                          className='cta'
                          href='#'
                        >
                          <span>
                            {number.start + 1 !== number.end
                              ? locale === 'ar'
                                ? 'التالي'
                                : 'Next'
                              : locale === 'ar'
                              ? 'انهاء'
                              : 'Finish'}
                          </span>
                          <Stepper activeStep={1} alternativeLabel></Stepper>
                          <span>
                            <svg
                              width='30px'
                              height='20px'
                              viewBox='0 0 66 43'
                              version='1.1'
                              xmlns='http://www.w3.org/2000/svg'
                              xmlnsXlink='http://www.w3.org/1999/xlink'
                            >
                              <g id='arrow2' stroke='none' strokeWidth={1} fill='none' fillRule='evenodd'>
                                <path
                                  className='one2'
                                  d='M40.1543933,3.89485454 L43.9763149,0.139296592 C44.1708311,-0.0518420739 44.4826329,-0.0518571125 44.6771675,0.139262789 L65.6916134,20.7848311 C66.0855801,21.1718824 66.0911863,21.8050225 65.704135,22.1989893 C65.7000188,22.2031791 65.6958657,22.2073326 65.6916762,22.2114492 L44.677098,42.8607841 C44.4825957,43.0519059 44.1708242,43.0519358 43.9762853,42.8608513 L40.1545186,39.1069479 C39.9575152,38.9134427 39.9546793,38.5968729 40.1481845,38.3998695 C40.1502893,38.3977268 40.1524132,38.395603 40.1545562,38.3934985 L56.9937789,21.8567812 C57.1908028,21.6632968 57.193672,21.3467273 57.0001876,21.1497035 C56.9980647,21.1475418 56.9959223,21.1453995 56.9937605,21.1432767 L40.1545208,4.60825197 C39.9574869,4.41477773 39.9546013,4.09820839 40.1480756,3.90117456 C40.1501626,3.89904911 40.1522686,3.89694235 40.1543933,3.89485454 Z'
                                  fill='#FFFFFF'
                                />
                                <path
                                  className='two2'
                                  d='M20.1543933,3.89485454 L23.9763149,0.139296592 C24.1708311,-0.0518420739 24.4826329,-0.0518571125 24.6771675,0.139262789 L45.6916134,20.7848311 C46.0855801,21.1718824 46.0911863,21.8050225 45.704135,22.1989893 C45.7000188,22.2031791 45.6958657,22.2073326 45.6916762,22.2114492 L24.677098,42.8607841 C24.4825957,43.0519059 24.1708242,43.0519358 23.9762853,42.8608513 L20.1545186,39.1069479 C19.9575152,38.9134427 19.9546793,38.5968729 20.1481845,38.3998695 C20.1502893,38.3977268 20.1524132,38.395603 20.1545562,38.3934985 L36.9937789,21.8567812 C37.1908028,21.6632968 37.193672,21.3467273 37.0001876,21.1497035 C36.9980647,21.1475418 36.9959223,21.1453995 36.9937605,21.1432767 L20.1545208,4.60825197 C19.9574869,4.41477773 19.9546013,4.09820839 20.1480756,3.90117456 C20.1501626,3.89904911 20.1522686,3.89694235 20.1543933,3.89485454 Z'
                                  fill='#FFFFFF'
                                />
                                <path
                                  className='three2'
                                  d='M0.154393339,3.89485454 L3.97631488,0.139296592 C4.17083111,-0.0518420739 4.48263286,-0.0518571125 4.67716753,0.139262789 L25.6916134,20.7848311 C26.0855801,21.1718824 26.0911863,21.8050225 25.704135,22.1989893 C25.7000188,22.2031791 25.6958657,22.2073326 25.6916762,22.2114492 L4.67709797,42.8607841 C4.48259567,43.0519059 4.17082418,43.0519358 3.97628526,42.8608513 L0.154518591,39.1069479 C-0.0424848215,38.9134427 -0.0453206733,38.5968729 0.148184538,38.3998695 C0.150289256,38.3977268 0.152413239,38.395603 0.154556228,38.3934985 L16.9937789,21.8567812 C17.1908028,21.6632968 17.193672,21.3467273 17.0001876,21.1497035 C16.9980647,21.1475418 16.9959223,21.1453995 16.9937605,21.1432767 L0.15452076,4.60825197 C-0.0425130651,4.41477773 -0.0453986756,4.09820839 0.148075568,3.90117456 C0.150162624,3.89904911 0.152268631,3.89694235 0.154393339,3.89485454 Z'
                                  fill='#FFFFFF'
                                />
                              </g>
                            </svg>
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    {finish ? (
                      <div className='flex flex-col || items-center w-full || justify-center flex-1'>
                        {finish.pending === 0 ? (
                          <>
                            <CircularProgressWithLabel value={finish.percent} />
                            {finish.percent > 80 && (
                              <>
                                <Congratulations />
                              </>
                            )}
                            <div className={`flex || gap-5 || mt-6 flex-row-reverse`}>
                              <div className='flex || flex-col || gap-1'>
                                <h2 className={`flex || gap-1 `}>
                                  <span>{finish.true}</span>
                                  <span>{locale === 'ar' ? 'الاجابات' : 'Answers'} </span>
                                </h2>
                                <h2 className={`flex || gap-1 `}>
                                  <span>{finish.false}</span>
                                  <span>{locale === 'ar' ? 'الاجابات' : 'Answers'} </span>
                                </h2>
                                <h2 className={`flex || gap-1 `}>
                                  <span>{finish.late}</span>
                                  <span>{locale === 'ar' ? 'الاجابات' : 'Answers'} </span>
                                </h2>
                              </div>
                              <div className='flex || flex-col || gap-1'>
                                <h2 className={`flex `}>
                                  <span className='text-mainColor'>
                                    {locale === 'ar' ? 'الاجابات الصحيحة' : 'Correct Answers'}
                                  </span>
                                  <span>:</span>
                                </h2>
                                <h2 className={`flex `}>
                                  <span className='text-mainColor'>
                                    {locale === 'ar' ? 'الاجابات الخطأ' : 'Wrong Answers'}
                                  </span>
                                  <span>:</span>
                                </h2>
                                <h2 className={`flex `}>
                                  <span className='text-mainColor'>
                                    {locale === 'ar' ? 'الاجابات المتاخرة' : 'Delayed Answers'}
                                  </span>
                                  <span>:</span>
                                </h2>
                              </div>
                            </div>
                            <Button
                              variant='contained'
                              className='!mt-5'
                              color='error'
                              onClick={() => setFinish(false)}
                            >
                              {locale === 'ar' ? 'العودة' : 'Back'}
                            </Button>
                          </>
                        ) : (
                          <>
                            <span className='loaderBtnNew'></span>
                            <div className='text-center || text-base || md:text-xl || mt-2 || text-mainColor'>
                              {locale === 'ar'
                                ? 'جاري التحقق من الاجابات سيتم الاشعار بالنتيجة'
                                : 'Checking Answers we will notify you when the results are ready'}
                            </div>
                            <Button
                              variant='contained'
                              className='!mt-5'
                              color='error'
                              onClick={() => setFinish(false)}
                            >
                              {locale === 'ar' ? 'العودة' : 'Back'}
                            </Button>
                          </>
                        )}
                      </div>
                    ) : !error ? (
                      <div className='flex || items-center w-full || justify-center flex-1'>
                        <div id='wrapper' className='w-full py-5'>
                          <div className='flex || items-center || justify-center'>
                            <button
                              onClick={() => {
                                setLoading(true)

                                const sendData = {
                                  lessons: question
                                }

                                axiosPost(`structure/create-sheet/`, locale, sendData).then(res => {
                                  if (res.status) {
                                    setStartSheet(res.results.id)
                                  }
                                })
                              }}
                              className='my-super-cool-btn '
                            >
                              <div className='dots-container'>
                                <div className='dotGo'></div>
                                <div className='dotGo'></div>
                                <div className='dotGo'></div>
                                <div className='dotGo'></div>
                              </div>
                              <span>{locale === 'ar' ? 'ابدأ' : 'Start'}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : canExam ? (
                      <div className='flex items-center justify-center my-auto'>
                        <p className='text-gray-500'>
                          {locale === 'ar' ? 'لقد قمت بالفعل بالاختبار' : 'You have already passed the exam'}
                        </p>
                      </div>
                    ) : (
                      <div className='flex items-center justify-center my-auto'>
                        <p className='text-gray-500'>
                          {locale === 'ar'
                            ? 'يجب اجتياز الاختبارات المطلوبة لفتح الدرس'
                            : 'You must pass the required quizzes to pass the lesson'}
                        </p>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </ThemeProvider>
  )
}

export default Question

Question.getLayout = page => <BlankLayout>{page}</BlankLayout>
