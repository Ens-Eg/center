import React, { useState } from 'react'
import { Button, Card, Checkbox, MenuItem } from '@mui/material'
import CustomTextField from 'src/@core/components/mui/text-field'
import { useIntl } from 'react-intl'
import dynamic from 'next/dynamic'
import { Icon } from '@iconify/react'
import QrView from './QrView'
import { SET_QR_CODE_DESIGN } from 'src/store/apps/QrCodeDesign/QrCodeDesign'
import { useDispatch, useSelector } from 'react-redux'
import { axiosPatch, axiosPost } from './axiosCall'
import { toast } from 'react-toastify'
import { LoadingButton } from '@mui/lab'

const MuiColorInput = dynamic(() => import('mui-color-input').then(mod => mod.MuiColorInput), { ssr: false })

function QrCodeDesign() {
  const { locale } = useIntl()
  const [viewImage, setViewImage] = useState(false)
  const oldDesign = useSelector(state => state.QrCodeDesign.data)
  const dispatch = useDispatch()

  const [loading, setLoading] = useState(false)

  const [qrDesign, setQrDesign] = useState(
    oldDesign?.imageSettings?.src
      ? oldDesign
      : {
          size: 300,
          bgColor: '#00d2e7',
          fgColor: '#ffffff',
          level: 'L',
          imageSettings: {
            width: 24,
            height: 24,
            isView: false,
            excavate: true
          }
        }
  )

  const handleImageChange = e => {
    const file = e.target.files[0]
    if (file) {
      setQrDesign(prev => ({
        ...prev,
        imageSettings: { ...prev.imageSettings, file, src: URL.createObjectURL(file), isView: true }
      }))
      setViewImage(true)
    }
  }

  const handleSaveDesign = () => {
    setLoading(true)
    const formData = new FormData()

    if (qrDesign.imageSettings.file) {
      formData.append('logo', qrDesign.imageSettings.file)
    }

    const design = {
      size: qrDesign.size,
      bgColor: qrDesign.bgColor,
      fgColor: qrDesign.fgColor,
      level: qrDesign.level,
      imageSettings: {
        width: qrDesign?.imageSettings?.width,
        height: qrDesign?.imageSettings?.height,
        isView: qrDesign?.imageSettings?.isView,
        excavate: qrDesign?.imageSettings?.excavate
      }
    }
    formData.append('design', JSON.stringify(design))

    axiosPost('structure/qr-design/', locale, formData)
      .then(res => {
        if (res.status) {
          toast.success(locale === 'ar' ? 'تم حفظ التصميم بنجاح' : 'Design saved successfully')
          dispatch(SET_QR_CODE_DESIGN(qrDesign))
        }
      })
      .finally(() => {
        setLoading(false)
      })
  }

  const handleResetDesign = () => {
    setQrDesign(oldDesign)
  }

  return (
    <Card className='w-[100%]  mb-5 py-20 mt-5'>
      <h1 className='text-2xl font-bold text-main-color  px-5 text-center mb-5'>
        {locale === 'ar' ? 'تصميم الكود' : 'Qr Code Design'}
      </h1>
      <div className='flex flex-col gap-4 md:flex-row'>
        <div className='flex justify-center items-center w-full max-w-[500px] custom-qr-code mx-auto'>
          <QrView qrDesign={qrDesign} setLoading={setLoading} />
        </div>
        <div className='flex flex-col justify-center gap-4 items-center p-4 mt-4 w-full'>
          <div className='flex flex-col md:flex-row gap-4 w-full'>
            <MuiColorInput
              format='hex'
              style={{ width: '100%', marginTop: '4px' }}
              value={qrDesign.fgColor}
              label={locale === 'ar' ? 'لون الكود' : 'Qr Code Color'}
              onChange={newColor => setQrDesign({ ...qrDesign, fgColor: newColor })}
            />
            <MuiColorInput
              format='hex'
              style={{ width: '100%', marginTop: '4px' }}
              value={qrDesign.bgColor}
              label={locale === 'ar' ? 'لون خلفية الكود' : 'Qr Code Background Color'}
              onChange={newColor => setQrDesign({ ...qrDesign, bgColor: newColor })}
            />
          </div>
          <CustomTextField
            fullWidth
            select
            value={qrDesign.level}
            label={locale === 'ar' ? 'الحجم' : 'Size'}
            id='refer-name'
            onChange={e => {
              setQrDesign({ ...qrDesign, level: e.target.value }) // Update value in the form state
            }}
          >
            <MenuItem value={'L'}>L</MenuItem>
            <MenuItem value={'M'}>M</MenuItem>
            <MenuItem value={'Q'}>Q</MenuItem>
            <MenuItem value={'H'}>H</MenuItem>
          </CustomTextField>
          <div className='p-4 border border-main-color rounded-lg w-full border-dashed '>
            <h1 className='text-lg font-bold text-main-color text-center'>{locale === 'ar' ? 'الصورة' : 'Image'}</h1>
            <p className='text-sm  text-center'>
              {locale === 'ar' ? 'يمكنك تغيير الصورة لتناسب الكود' : 'You can change the image to fit the code'}
            </p>

            <div className='flex items-center gap-2'>
              <Checkbox
                checked={viewImage}
                disabled={!qrDesign?.imageSettings?.src}
                onChange={e => {
                  setViewImage(e.target.checked)
                  if (!e.target.checked) {
                    setQrDesign({ ...qrDesign, imageSettings: { ...qrDesign.imageSettings, isView: false } })
                  } else {
                    setQrDesign({
                      ...qrDesign,
                      imageSettings: { ...qrDesign.imageSettings, isView: true }
                    })
                  }
                }}
              />
              <p className='text-sm'>{locale === 'ar' ? 'عرض الصورة' : 'Show Image'}</p>
            </div>
            <div className='flex justify-center items-center mt-5'>
              <Button variant='contained' color='primary' startIcon={<Icon icon='ph:image' />} component='label'>
                {locale === 'ar' ? 'تغيير الصورة' : 'Change Image'}
                <input type='file' accept='image/png, image/jpeg, image/jpg' hidden onChange={handleImageChange} />
              </Button>
            </div>
            <div className='flex justify-center items-center mt-5 gap-4'>
              <CustomTextField
                fullWidth
                value={qrDesign?.imageSettings?.width}
                label={locale === 'ar' ? 'العرض' : 'Width'}
                type='number'
                onChange={e =>
                  setQrDesign({ ...qrDesign, imageSettings: { ...qrDesign.imageSettings, width: +e.target.value } })
                }
              />
              <CustomTextField
                fullWidth
                value={qrDesign?.imageSettings?.height}
                label={locale === 'ar' ? 'الطول' : 'Height'}
                type='number'
                onChange={e =>
                  setQrDesign({ ...qrDesign, imageSettings: { ...qrDesign.imageSettings, height: +e.target.value } })
                }
              />
            </div>
          </div>
        </div>
      </div>
      <div className='flex gap-4 justify-end w-full mt-5 items-center px-5'>
        <LoadingButton loading={loading} variant='contained' color='success' onClick={handleSaveDesign}>
          {locale === 'ar' ? 'حفظ التصميم' : 'Save Design'}
        </LoadingButton>
        <Button variant='contained' color='error' onClick={handleResetDesign}>
          {locale === 'ar' ? 'إعادة التصميم' : 'Reset Design'}
        </Button>
      </div>
    </Card>
  )
}

export default QrCodeDesign
