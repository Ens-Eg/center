import { yupResolver } from '@hookform/resolvers/yup'
import { Icon } from '@iconify/react'
import { LoadingButton } from '@mui/lab'
import { IoIosImages } from 'react-icons/io'
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  Typography
} from '@mui/material'
import { styled } from '@mui/material/styles'
import { useCallback, useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useIntl } from 'react-intl'
import CustomTextField from 'src/@core/components/mui/text-field'
import * as yup from 'yup'
import { axiosPatch, axiosPost } from '../axiosCall'
import { toast } from 'react-toastify'
import Collapse from '@kunukn/react-collapse'
import { IoClose } from 'react-icons/io5'
import ImageLoad from '../ImageLoad'

const CustomCloseButton = styled(IconButton)(() => ({
  top: 0,
  right: 0,
  color: 'white',
  position: 'absolute',
  boxShadow: '20px',
  transform: 'translate(10px, -10px)',
  borderRadius: '10px',
  backgroundColor: `#00cfe8!important`,
  transition: 'transform 0.25s ease-in-out, box-shadow 0.25s ease-in-out',
  '&:hover': {
    transform: 'translate(7px, -5px)'
  }
}))

export default function AddEvent({ open, setOpen, setRefresh }) {
  const { locale, messages } = useIntl()
  const [loadingBtn, setLoadingBtn] = useState(false)
  const [image, setImage] = useState(false)
  const [image2, setImage2] = useState(false)

  const schema = yup.object().shape({})

  const defaultValues = {
    name: ''
  }

  const {
    control,
    setError,
    setValue,
    reset,
    handleSubmit,
    trigger,
    getValues,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: defaultValues,
    mode: 'onChange'
  })

  const setValueWithTrigger = useCallback(
    (name, value) => {
      setValue(name, value)
      trigger(name)
    },
    [setValue, trigger]
  )

  useEffect(() => {
    if (typeof open !== 'boolean') {
      if (open.large_image) {
        setImage(open.large_image)
      }
      if (open.small_image) {
        setImage2(open.small_image)
      }
    }
  }, [open, setValueWithTrigger])

  const close = () => {
    setOpen(false)
    setImage(false)
    setImage2(false)
    reset()
  }

  const onSubmit = data => {
    setLoadingBtn(true)
    const formData = new FormData()
    formData.append('name', data.name)
    if (!image || !image2) {
      toast.error(locale === 'ar' ? 'من فضلك اختر صورة' : 'Please select an image')
      setLoadingBtn(false)

      return
    }
    if (image && typeof image !== 'string') {
      formData.append('large_image', image)
    }
    if (image2 && typeof image2 !== 'string') {
      formData.append('small_image', image2)
    }
    if (typeof open !== 'boolean') {
      axiosPatch(`structure/event/${open.id}/`, locale, formData)
        .then(res => {
          if (res.status) {
            toast.success(locale === 'ar' ? 'تم تعديل الحدث بنجاح' : 'Event updated successfully')
            close()
            setRefresh(prev => prev + 1)
          }
        })
        .finally(() => {
          setLoadingBtn(false)
        })
    } else {
      axiosPost('structure/event/', locale, formData)
        .then(res => {
          if (res.status) {
            toast.success(locale === 'ar' ? 'تم اضافة الحدث بنجاح' : 'Event added successfully')
            close()
            setRefresh(prev => prev + 1)
          }
        })
        .finally(() => {
          setLoadingBtn(false)
        })
    }
  }

  const handleImageChangeNew = async event => {
    if (event.target.files[0]) {
      try {
        const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg']
        const file = event.target.files[0]

        if (file.size <= 5 * 1024 * 1024) {
          if (allowedTypes.includes(file.type)) {
            setImage(file)
          } else {
            toast.error(messages.FileSizeExceeds)
          }
        } else {
          toast.error(messages.InvalidFileType)
        }
        event.target.value = ''
      } catch (error) {
        console.error('Error:', error)
      }
    }
  }

  const handleImageChangeNew2 = async event => {
    if (event.target.files[0]) {
      try {
        const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg']
        const file = event.target.files[0]

        if (file.size <= 5 * 1024 * 1024) {
          if (allowedTypes.includes(file.type)) {
            setImage2(file)
          } else {
            toast.error(messages.FileSizeExceeds)
          }
        } else {
          toast.error(messages.InvalidFileType)
        }
        event.target.value = ''
      } catch (error) {
        console.error('Error:', error)
      }
    }
  }

  return (
    <Dialog
      sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
      fullWidth
      maxWidth='sm'
      scroll='body'
      open={Boolean(open)}
      onClose={close}
    >
      <form noValidate autoComplete='off' onSubmit={handleSubmit(onSubmit)}>
        <DialogTitle
          component='div'
          sx={{
            textAlign: 'center',
            px: theme => [`${theme.spacing(5)} !important`, `${theme.spacing(15)} !important`],
            pt: theme => [`${theme.spacing(8)} !important`, `${theme.spacing(12.5)} !important`]
          }}
        >
          <Typography variant='h3' sx={{ mb: 2 }}>
            {typeof open !== 'boolean'
              ? locale === 'ar'
                ? 'تعديل' + ' '
                : 'Edit' + ' '
              : locale === 'ar'
              ? 'اضافة مرحلة دراسية'
              : 'Add Academic stage'}
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Grid sx={{ mb: 8 }}>
            <CustomCloseButton onClick={close}>
              <Icon icon='tabler:x' fontSize='1.25rem' />
            </CustomCloseButton>
          </Grid>
          <Box className='flex flex-col items-center'>
            <div className='w-full'>
              <div className='relative || text-center || h-[150px] || w-[150px] || rounded-full || mb-4 || mx-auto || bg-mainColor/20 || hover:bg-mainColor/30 || duration-300 || flex || items-center || justify-center'>
                <div className='absolute || inset-0'>
                  <Collapse
                    style={{ width: '100%' }}
                    transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`}
                    isOpen={Boolean(image)}
                  >
                    <span className='text-2xl z-20 || cursor-pointer flex hover:bg-gray-100 || duration-300 text-[#5B5454]/70 || bg-white || w-[30px] || h-[30px] || rounded-full || items-center || justify-center || absolute || top-[10px]  right-[10px]'>
                      <IoClose
                        onClick={() => {
                          setImage(false)
                        }}
                      />
                    </span>
                    <div className='h-[150px] || rounded-full || w-[150px] || overflow-hidden'>
                      {image && (
                        <img
                          src={typeof image === 'string' ? image : URL?.createObjectURL(image)}
                          alt={''}
                          className='w-full || h-full  !object-cover'
                        />
                      )}
                    </div>
                  </Collapse>
                </div>
                <Collapse
                  style={{ width: '100%' }}
                  transition={`height  300ms cubic-bezier(.4, 0, .2, 1)`}
                  isOpen={Boolean(!image)}
                >
                  <div className='text-mainColor'>
                    <IoIosImages className='mx-auto text-4xl' />

                    <h2>{locale === 'ar' ? 'الصوره في الشاشات الكبيرة' : 'The image in the large screens'}</h2>
                  </div>
                </Collapse>

                <div className='transition-colors || duration-300 || cursor-pointer ||| absolute inset-0 flex justify-center  items-center text-white'>
                  <div className='flex items-center gap-5 flex-wrap || absolute z-10 || cursor-pointer inset-0'>
                    <input
                      style={{ cursor: 'pointer' }}
                      name='file'
                      className='text-[0px] w-full h-full rounded-full opacity-0 || cursor-pointer'
                      type='file'
                      onChange={handleImageChangeNew}
                      accept='image/png, image/jpg, image/jpeg'
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className='w-full'>
              <div className='relative || text-center || h-[150px] || w-[150px] || rounded-full || mb-4 || mx-auto || bg-mainColor/20 || hover:bg-mainColor/30 || duration-300 || flex || items-center || justify-center'>
                <div className='absolute || inset-0'>
                  <Collapse
                    style={{ width: '100%' }}
                    transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`}
                    isOpen={Boolean(image2)}
                  >
                    <span className='text-2xl z-20 || cursor-pointer flex hover:bg-gray-100 || duration-300 text-[#5B5454]/70 || bg-white || w-[30px] || h-[30px] || rounded-full || items-center || justify-center || absolute || top-[10px]  right-[10px]'>
                      <IoClose
                        onClick={() => {
                          setImage2(false)
                        }}
                      />
                    </span>
                    <div className='h-[150px] || rounded-full || w-[150px] || overflow-hidden'>
                      {image2 && (
                        <img
                          src={typeof image2 === 'string' ? image2 : URL?.createObjectURL(image2)}
                          alt={''}
                          className='w-full || h-full  !object-cover'
                        />
                      )}
                    </div>
                  </Collapse>
                </div>
                <Collapse
                  style={{ width: '100%' }}
                  transition={`height  300ms cubic-bezier(.4, 0, .2, 1)`}
                  isOpen={Boolean(!image2)}
                >
                  <div className='text-mainColor'>
                    <IoIosImages className='mx-auto text-4xl' />

                    <h2>{locale === 'ar' ? 'الصوره في الشاشات الصغيره' : 'The image in the small screens'}</h2>
                  </div>
                </Collapse>

                <div className='transition-colors || duration-300 || cursor-pointer ||| absolute inset-0 flex justify-center  items-center text-white'>
                  <div className='flex items-center gap-5 flex-wrap || absolute z-10 || cursor-pointer inset-0'>
                    <input
                      style={{ cursor: 'pointer' }}
                      name='file'
                      className='text-[0px] w-full h-full rounded-full opacity-0 || cursor-pointer'
                      type='file'
                      onChange={handleImageChangeNew2}
                      accept='image/png, image/jpg, image/jpeg'
                    />
                  </div>
                </div>
              </div>
            </div>
          </Box>
        </DialogContent>
        <DialogActions
          sx={{
            justifyContent: 'center',
            mt: 4,
            px: theme => [`${theme.spacing(5)} !important`, `${theme.spacing(15)} !important`],
            pb: theme => [`${theme.spacing(8)} !important`, `${theme.spacing(12.5)} !important`]
          }}
        >
          <LoadingButton loading={loadingBtn} variant='contained' type='submit'>
            {typeof open !== 'boolean' ? (locale === 'ar' ? ' تعديل' : 'Edit') : locale === 'ar' ? ' اضافة' : 'Add'}
          </LoadingButton>
          <Button variant='tonal' color='secondary' onClick={close}>
            {locale === 'ar' ? 'الغاء' : 'Cancel'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
