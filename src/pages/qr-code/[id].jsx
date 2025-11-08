import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import BlankLayout from 'src/@core/layouts/BlankLayout'
import { toast } from 'react-toastify'
import { axiosPost } from 'src/Components/axiosCall'
import { useIntl } from 'react-intl'
import { useSelector } from 'react-redux'
import LoginComp from 'src/Components/LoginComp'

function QR() {
  const router = useRouter()
  const { id } = router.query
  const { locale } = useIntl()
  const [location, setLocation] = useState(null)
  const [showRetryButton, setShowRetryButton] = useState(false)
  const user = useSelector(state => state.auth.data)

  const getLocation = () => {
    setShowRetryButton(false)

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        position => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          })
          console.log('Location:', position.coords.latitude, position.coords.longitude)
        },
        error => {
          setShowRetryButton(true)
          toast.error(
            locale === 'ar' ? 'فشل تحديد الموقع. يرجى المحاولة مرة أخرى.' : 'Failed to get location. Please try again.'
          )
        }
      )
    } else {
      toast.error(locale === 'ar' ? 'من فضلك قم بالسماح بالموقع' : 'Please allow location')
    }
  }

  useEffect(() => {
    if (id && user) {
      getLocation()
    }
  }, [id, user])
  useEffect(() => {
    if (location) {
      axiosPost(`structure/attendance/`, locale, {
        lat: location.lat,
        lng: location.lng,
        subject: id
      }).then(res => {
        console.log(res)
        if (res.status) {
          toast.success(locale === 'ar' ? 'تم الحضور بنجاح' : 'Attendance successful')
        }
        if (res?.code === 400) {
          toast.error(locale === 'ar' ? 'انت لست مشترك في هذا المحتوى' : 'You are not subscribed to this content')
        }

        router.push(`/${locale}`)
      })
    }
  }, [location])

  return user ? (
    <div>
      <div className='qr-loader'>
        <div className='modelViewPort bg-linear flex flex-col items-center justify-center'>
          {showRetryButton ? (
            <div className='flex flex-col items-center justify-center'>
              <h2 className='text-4xl mb-4 font-bold text-white'>
                {locale === 'ar' ? 'لم يتم العثور على الموقع' : 'Location not found'}
              </h2>
              <p className='text-white'>{locale === 'ar' ? 'يرجى إعادة المحاولة' : 'Please try again'}</p>
              <button
                onClick={getLocation}
                className='mt-6 px-6 py-2 bg-white text-black font-semibold rounded-lg shadow-md hover:bg-gray-200 transition'
              >
                {locale === 'ar' ? 'إعادة المحاولة' : 'Retry'}
              </button>
            </div>
          ) : (
            <>
              <div className='eva'>
                <div className='head'>
                  <div className='eyeChamber'>
                    <div className='eye'></div>
                    <div className='eye'></div>
                  </div>
                </div>
                <div className='body'>
                  <div className='hand'></div>
                  <div className='hand'></div>
                  <div className='scannerThing'></div>
                  <div className='scannerOrigin'></div>
                </div>
              </div>
              <div className='text-center text-2xl font-bold text-white animate-pulse mt-4'>
                {locale === 'ar' ? 'جاري تحميل البيانات...' : 'Loading...'}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  ) : (
    <div className='flex justify-center items-center h-screen'>
      <div className='container'>
        <LoginComp noRedirect={true} />
      </div>
    </div>
  )
}

QR.getLayout = page => <BlankLayout>{page}</BlankLayout>

export default QR
