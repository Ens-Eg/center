import { Card, CircularProgress, CssBaseline, Skeleton } from '@mui/material'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import { useIntl } from 'react-intl'
import { useSelector } from 'react-redux'
import BlankLayout from 'src/@core/layouts/BlankLayout'
import { axiosGet } from 'src/Components/axiosCall'
import HomeStylesLoader from 'src/Components/HomeStylesLoader'
import LessonsModal from 'src/Components/LessonsModal'
import MyResaults from 'src/Components/MyResaults'
import Subject from 'src/Components/Subject'
import SwiperAdv from 'src/Components/SwiperView'

function Study() {
  const lightTheme = createTheme({
    palette: {
      mode: 'light'
    }
  })

  const user = useSelector(state => state.auth)
  const { locale } = useIntl()

  const [subjectsData, setSubjectsData] = useState([])
  const [loadingBanner, setLoadingBanner] = useState(true)

  const [loading, setLoading] = useState(true)
  const [banners, setBanners] = useState([])
  const { push } = useRouter()

  useEffect(() => {
    if (user.loading === 'yes' && user?.data?.kind !== 'student') {
      push(`/${locale}/`)
    }
  }, [user, locale, push])
  const [myGrades, setMyGrades] = useState([])

  useEffect(() => {
    const fetchData = async () => {
      const [res, res2, res3] = await Promise.all([
        axiosGet('structure/subject/?my=true&page_limit=100', locale),
        axiosGet('structure/create-sheet/my-grades/', locale),
        axiosGet('structure/event/?page_limit=100', locale)
      ])
      const subjects = []
      if (res.status && res2.status && res3.status) {
        setMyGrades(res2.result)
        setBanners(res3.results)
        if (res.results.length === 0) {
          setLoading(false)
          setSubjectsData(res.results)

          return
        }

        Promise.all(
          res.results.map(async subject => {
            const res = await axiosGet(`structure/lessons/?subject__id=${subject.id}`, locale)
            if (res.status) {
              subjects.push({
                ...subject,
                lessons: res.results
              })
            }
          })
        )
          .then(() => {
            setSubjectsData(subjects)
          })
          .finally(() => {
            setLoading(false)
          })
      }
    }
    fetchData()
  }, [locale])

  // useEffect(() => {
  //   axiosGet('structure/banners/', locale)
  //     .then(res => {
  //       if (res.status) {
  //         setBanners(res.results)
  //       }
  //     })
  //     .finally(() => {
  //       setLoadingBanner(false)
  //     })
  // }, [locale])

  return (
    <ThemeProvider theme={lightTheme}>
      <HomeStylesLoader />

      <CssBaseline />
      <section className='min-h-screen bg-white'>
        {loading ? (
          <div className='px-[1.5rem]'>
            <Card className='  container !p-2 !py-5 min-h-[500px] flex justify-center items-center relative !shadow-none'>
              <Skeleton variant='rectangular' height={'100%'} className='w-full h-full' />
              <div className='flex absolute top-0 left-0 justify-center items-center w-full h-full'>
                <CircularProgress />
              </div>
            </Card>
          </div>
        ) : (
          <>
            {banners.length > 0 && <SwiperAdv banner={banners} type='h-vac' />}
            <h1 className='container py-5 text-xl font-bold'>
              <span className='!text-[#3c49ff]'>{locale === 'ar' ? 'مرحبا' : 'Welcome'}</span>, {user?.data?.first_name}{' '}
              {user?.data?.second_name}
            </h1>
            <MyResaults num={myGrades} />
            <Subject random_courses={subjectsData} />
            <div className='flex flex-col gap-5'>
              {subjectsData.map(
                (subject, index) =>
                  subject.lessons.length > 0 && <Subject key={subject.id} random_courses={subject} type='subject' />
              )}
            </div>
          </>
        )}
      </section>
    </ThemeProvider>
  )
}

export default Study

Study.getLayout = page => <BlankLayout>{page}</BlankLayout>
