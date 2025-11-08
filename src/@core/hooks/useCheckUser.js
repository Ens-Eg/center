import { useEffect, useState } from 'react'
import { useCookies } from 'react-cookie'
import { useIntl } from 'react-intl'
import { useDispatch } from 'react-redux'
import { axiosGet } from 'src/Components/axiosCall'
import { REMOVE_USER, SET_ACTIVE_USER } from 'src/store/apps/authSlice/authSlice'
import { SET_ACTIVE_LOADING } from 'src/store/apps/LoadingMainSlice/LoadingMainSlice'

function useCheckUser() {
  const [cookies, _, removeCookie] = useCookies(['sub'])
  const dispatch = useDispatch()
  const { locale } = useIntl()
  const [login, setLogin] = useState(true)

  useEffect(() => {
    if (cookies.sub) {
      Promise.all([axiosGet('auth/profile/', locale)])
        .then(([resInfo]) => {
          if (resInfo.status) {
            dispatch(SET_ACTIVE_USER({ ...resInfo.results }))
          } else {
            throw new Error('')
          }
        })
        .catch(err => {
          removeCookie('sub', { path: '/' })
          dispatch(REMOVE_USER())
        })
        .finally(_ => {
          setTimeout(() => {
            setLogin(false)
            dispatch(SET_ACTIVE_LOADING())
          }, 2000)
        })
    } else {
      dispatch(REMOVE_USER())

      const time = setTimeout(() => {
        setLogin(false)
        dispatch(SET_ACTIVE_LOADING())
      }, 2000)

      return () => clearTimeout(time)
    }
  }, [])

  return { login }
}

export default useCheckUser
