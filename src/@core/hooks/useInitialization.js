import { useEffect } from 'react'
import { useTheme } from '@mui/material/styles'
import { useSettings } from './useSettings'
import { useCookies } from 'react-cookie'
import { useIntl } from 'react-intl'
import { useRouter } from 'next/router'
import { usePathname } from 'next/navigation'
import { useSelector } from 'react-redux'

function useInitialization() {
  const theme = useTheme()
  const [cookies] = useCookies(['sub'])
  const { settings, saveSettings } = useSettings()
  const { locale } = useIntl()
  const router = useRouter()
  const user = useSelector(rx => rx.auth.loading)
  const patch = usePathname()
  const userData = useSelector(rx => rx.auth.data)

  useEffect(() => {
    const handleThemeChange = () => {
      document.body.classList.toggle('dark-mode', theme.palette.mode === 'dark')
    }

    handleThemeChange()

    return () => {
      handleThemeChange()
    }
  }, [theme.palette.mode])

  useEffect(() => {
    document.body.classList.toggle('rtl', locale === 'ar')
  }, [locale])

  useEffect(() => {
    if (cookies.mode) {
      const time = setTimeout(() => {
        saveSettings({ ...settings, mode: cookies.mode, themeColor: 'info' })
      }, 500)

      return () => clearTimeout(time)
    }
  }, [cookies.mode])

  useEffect(() => {
    localStorage.clear()
  }, [])


  useEffect(() => {
    if (patch && '/' + patch.split('/')[1] === '/setting' && user !== 'loading' && user === 'no') {
      router.push(`/${locale}/login`)
    }
  }, [locale, router, user, patch])

  useEffect(() => {
    if (userData?.kind === 'student' && patch && '/' + patch.split('/')[1] === '/setting') {
      router.push(`/${locale}/study`)
    }
  }, [userData])

  return
}

export default useInitialization
