import { axiosGet } from 'src/Components/axiosCall'
import { useIntl } from 'react-intl'
import { useEffect } from 'react'
import { SET_QR_CODE_DESIGN } from 'src/store/apps/QrCodeDesign/QrCodeDesign'
import { useDispatch } from 'react-redux'

function useQrCode({ user }) {
  const { locale } = useIntl()
  const dispatch = useDispatch()

  useEffect(() => {
    if (user === 'yes') {
      axiosGet('structure/qr-design/', locale).then(res => {
        if (res.status) {
          const qrDesign = res.results?.[0]?.design ? JSON.parse(res.results?.[0]?.design) : {}

          const qrData = {
            ...qrDesign
          }
          
          if (res.results?.[0]?.logo) {
            qrDesign.imageSettings.src = res.results?.[0]?.logo
          }
          
          dispatch(SET_QR_CODE_DESIGN(qrData))
        }
      })
    }
  }, [user])

  return
}

export default useQrCode
