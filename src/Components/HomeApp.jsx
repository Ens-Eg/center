/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useRouter } from 'next/router'
import { usePathname } from 'next/navigation'
import LoadingMain from './LoadingMain'
import useInitialization from 'src/@core/hooks/useInitialization'
import useCheckUser from 'src/@core/hooks/useCheckUser'
import useCatchError from 'src/@core/hooks/useCatchError'
import useQrCode from 'src/@core/hooks/useQrCode'

function HomeApp({ children }) {
  const user = useSelector(rx => rx.auth.loading)
  const patch = usePathname()

  // Hooks
  useInitialization()
  useCatchError()
  useQrCode({ user })
  const { login } = useCheckUser()

  if (patch && '/' + patch.split('/')[1] === '/setting' && user !== 'loading' && user === 'no') {
    return <LoadingMain login={true} />
  }

  return (
    <>
      <LoadingMain login={login} />

      {patch ? <>{'/' + patch.split('/')[1] === '/setting' && login ? null : children}</> : null}
    </>
  )
}

export default HomeApp
