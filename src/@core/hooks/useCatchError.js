import axios from 'axios'
import { useCallback, useEffect } from 'react'
import { useCookies } from 'react-cookie'
import { useDispatch } from 'react-redux'
import { toast } from 'react-toastify'
import { REMOVE_USER } from 'src/store/apps/authSlice/authSlice'

function useCatchError() {
  const [__, _, removeCookie] = useCookies(['sub'])
  const dispatch = useDispatch()

  useEffect(() => {
    axios.interceptors.response.use(
      function (response) {
        handleErrorResponse(response.data, response.status)

        return response
      },
      function (error) {
        if (error?.config?.url?.includes('/structure/attendance/')) {
          return Promise.reject(error)
        }
        handleErrorResponse(error.response?.data, error.response.status)

        return Promise.reject(error)
      }
    )
  }, [])

  const handleErrorResponse = useCallback(
    (data, status) => {
      if (!data?.status) {
        if (typeof data.message === 'string') {
          if (status === 401) {
            removeCookie('sub', { path: '/' })
            dispatch(REMOVE_USER())
          } else {
            toast.error(data.message)
          }

          return
        }

        for (const key in data.message) {
          const messages = data.message[key]
          if (Array.isArray(messages)) {
            messages.forEach(message => toast.error(message))
          } else {
            toast.error(messages)
          }
        }
      }
    },
    [dispatch, removeCookie]
  )

  return
}

export default useCatchError
