import React from 'react'
import ImageLoad from './ImageLoad'
import { useSelector } from 'react-redux'
import { Card, Typography } from '@mui/material'
import { useIntl } from 'react-intl'

function WelcomeBack() {
  const profile = useSelector(state => state.auth.data)
  const { locale } = useIntl()

  return (
    <div className='px-[1.5rem]'>
      <Card className='flex items-center gap-2  mt-5 py-4 container'>
        <ImageLoad
          src={profile?.image}
          notFound={profile?.image ? false : true}
          id={3}
          isFirstWord={!profile?.image ? profile?.first_name : false}
          isSecondWord={!profile?.image ? profile?.second_name : false}
          alt={profile?.name}
          stop={profile?.image ? false : true}
          className='!w-[35px] !h-[35px] object-cover rounded-full !text-lg  '
        />
        <div>
          <div className='text-[18px] font-semibold capitalize'>
            {locale === 'ar' ? 'مرحبا بك مرة أخرى' : 'Welcome back'} ,{profile?.first_name}
          </div>
        </div>
      </Card>
    </div>
  )
}

export default WelcomeBack
