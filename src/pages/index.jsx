import { CssBaseline } from '@mui/material'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import BlankLayout from 'src/@core/layouts/BlankLayout'
import About2 from 'src/Components/About2'
import Achievement2 from 'src/Components/Achievement2'
import ChooseUs1 from 'src/Components/ChooseUs1'
import Contact1 from 'src/Components/Contact1'
import Hero2 from 'src/Components/Hero2'
import News2 from 'src/Components/News2'
import Offer1 from 'src/Components/Offer1'
import Service2 from 'src/Components/Service2'
import Team2 from 'src/Components/Team2'
import HomeStylesLoader from 'src/Components/HomeStylesLoader'
import { getFromGetServerSideProps } from 'src/Components/axiosCall'

const lightTheme = createTheme({
  palette: {
    mode: 'light'
  }
})

function Index({ infoData, bannerData }) {
  console.log(infoData, 'infoData')
  console.log(bannerData, 'bannerData')


  return (
    <ThemeProvider theme={lightTheme}>
      <HomeStylesLoader />

      <CssBaseline />
      <section className='min-h-screen bg-white'>
        <Hero2 />
        <Service2 />
        <About2 />

        <Offer1 random_courses={infoData.random_of_education} />

        <Team2 random_courses={infoData.random_courses} type='course' />
        {/* <Team2 /> */}
        <ChooseUs1 />
        <Achievement2
          num={{
            num_of_courses: infoData.num_of_courses,
            num_of_lessons: infoData.num_of_lessons,
            num_of_teachers: infoData.num_of_teachers,
            num_of_users: infoData.num_of_users
          }}
        />
        <Contact1 />
        <News2 />
      </section>
    </ThemeProvider>
  )
}

export default Index

Index.getLayout = page => <BlankLayout>{page}</BlankLayout>

export async function getServerSideProps() {
  try {
    const apiUrl = `student-interface/user-interface-data/`
    const apiUrlBanner = `student-interface/static-data/banner/`

    const [response, responseBanner] = await Promise.all([
      getFromGetServerSideProps(apiUrl),
      getFromGetServerSideProps(apiUrlBanner)
    ])
    const initialData = response.data
    const initialBannerData = responseBanner.data
    console.log(responseBanner, 'initialData')

    let infoData
    let bannerData

    if (!initialData.status) {
      infoData = {}
    } else {
      infoData = initialData.data.results
    }

    console.log(initialBannerData, 'infoData')

    if (!initialBannerData.status) {
      bannerData = {}
    } else {
      bannerData = initialBannerData.data.results
    }

    return {
      props: {
        infoData: infoData,
        bannerData: bannerData
      }
    }
  } catch (err) {
    console.log(err)

    return {
      props: {
        first_Section: {}
      }
    }
  }
}
