// ** React Imports
import * as cookie from 'cookie'
import LoginComp from 'src/Components/LoginComp'

const LoginPage = () => {
  return (
    <>
      <LoginComp />
    </>
  )
}

export default LoginPage

export async function getServerSideProps(context) {
  const reqCookies = context.req.headers.cookie
  const cookies = reqCookies ? cookie.parse(reqCookies) : {}
  if (cookies.sub) {
    return {
      redirect: {
        destination: `/${context.locale}/setting/setting`,
        permanent: false
      }
    }
  } else {
    return {
      props: {
        int: []
      }
    }
  }
}
