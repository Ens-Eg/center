import { yupResolver } from '@hookform/resolvers/yup'
import { Icon } from '@iconify/react'
import { Button, Drawer, IconButton, InputAdornment, useTheme } from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import * as yup from 'yup'
import CustomTextField from 'src/@core/components/mui/text-field'
import { LoadingButton } from '@mui/lab'
import { toast } from 'react-toastify'
import { useEffect, useState } from 'react'
import { uploadImage, UrlTranAr, UrlTranEn, validateImageFile } from './axiosCall'
import { useIntl } from 'react-intl'
import UploadSingleImg from './UploadSingleImg'
import Collapse from '@kunukn/react-collapse'

function AddServices({ open, handleClose, dataOld, updateData, type }) {
  const theme = useTheme()
  const { locale } = useIntl()

  const schema = yup.object().shape({
    name_ar: yup.string().required(locale === 'ar' ? 'الاسم بالعربية مطلوب' : 'Name in Arabic is required'),
    name_en: yup.string().required(locale === 'ar' ? 'الاسم بالانجليزية مطلوب' : 'Name in English is required'),
    description_ar: yup
      .string()
      .required(locale === 'ar' ? 'الوصف بالعربية مطلوب' : 'Description in Arabic is required'),
    description_en: yup
      .string()
      .required(locale === 'ar' ? 'الوصف بالانجليزية مطلوب' : 'Description in English is required')
  })

  const [loading, setLoading] = useState(false)

  const defaultValues = {
    name_ar: '',
    name_en: '',
    description_ar: '',
    description_en: '',
    image: ''
  }

  const {
    control,
    setError,
    setValue,
    reset,
    handleSubmit,
    trigger,
    getValues,
    watch,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: defaultValues,
    mode: 'onChange'
  })

  useEffect(() => {
    if (!open) {
      reset()
      setLoading(false)
    }
  }, [open, reset])

  const handleFileChange = e => {
    setValue('image', e.target.files[0])
    const validation = validateImageFile(e.target.files[0])
    if (!validation.isValid) {
      setValue('image', null)

      return toast.error(validation.error)
    }
    e.target.value = ''
  }

  const [progress, setProgress] = useState(0)
  const [loadingButton2, setLoadingButton2] = useState(false)

  const onSubmit = data => {
    setLoading(true)
    uploadImage(getValues('image'), setProgress, locale)
      .then(res => {
        if (res.status) {
          updateData('info', [...dataOld, { ...data, id: new Date().getTime(), image: res.data }])
          handleClose()
          toast.success(locale === 'ar' ? 'تم الإضافة بنجاح' : 'Added successfully')
          reset()
        }
      })
      .finally(() => {
        setLoadingButton2(false)
        setProgress(0)
        setLoading(false)
      })
  }

  return (
    <Drawer
      open={open}
      anchor='right'
      variant='temporary'
      className='Drawer'
      onClose={handleClose}
      ModalProps={{ keepMounted: true }}
      sx={{ '& .MuiDrawer-paper': { width: { xs: '90%', sm: '500px' } } }}
    >
      <div className='flex flex-col h-full'>
        <div
          style={{ backgroundColor: theme.palette.mode === 'dark' ? '#2f324a' : '#feffff' }}
          className='flex sticky top-0 justify-between items-center p-4'
        >
          <h1 className='text-2xl font-bold'>{locale === 'ar' ? 'إضافة معلومة' : 'Add Info'}</h1>
          <button
            onClick={handleClose}
            className='flex justify-center items-center w-8 h-8 text-2xl text-white rounded-full transition-all duration-300 bg-main-color hover:bg-main-color/80'
          >
            <Icon icon='tabler:x' />
          </button>
        </div>
        <form noValidate autoComplete='off' onSubmit={handleSubmit(onSubmit)} className='flex flex-col flex-1 p-4'>
          <UploadSingleImg
            handleFileChange={handleFileChange}
            selectedFile={watch('image')}
            loadingButton={loadingButton2}
            progress={progress}
          />
          <div className='mt-4'></div>
          <Controller
            name='name_ar'
            control={control}
            rules={{ required: true }}
            render={({ field: { value, onChange } }) => (
              <div className='mb-4'>
                <CustomTextField
                  fullWidth
                  label={locale === 'ar' ? 'الاسم بالعربية' : 'Name in Arabic'}
                  value={value}
                  onChange={onChange}
                  placeholder={locale === 'ar' ? 'الاسم بالعربية' : 'Name in Arabic'}
                  error={Boolean(errors.name_ar)}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position='end'>
                        <IconButton
                          edge='end'
                          onMouseDown={e => e.preventDefault()}
                          onClick={async () => {
                            if (value.trim().length === 0) {
                              return
                            }

                            const loading = toast.loading(locale === 'ar' ? 'يتم الترجمه' : 'Translating')
                            const res = await UrlTranAr(value)
                            setValue('name_en', res)
                            trigger('name_en')
                            toast.dismiss(loading)
                          }}
                        >
                          <Icon fontSize='1.25rem' icon='material-symbols-light:g-translate' />
                        </IconButton>
                      </InputAdornment>
                    )
                  }}
                />
                <Collapse transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`} isOpen={Boolean(errors?.name_ar)}>
                  <h2 className='helperText'>{errors?.name_ar?.message}</h2>
                </Collapse>
              </div>
            )}
          />
          <Controller
            name='name_en'
            control={control}
            rules={{ required: true }}
            render={({ field: { value, onChange } }) => (
              <div className='mb-4'>
                <CustomTextField
                  fullWidth
                  label={locale === 'ar' ? 'الاسم بالانجليزية' : 'Name in English'}
                  value={value}
                  onChange={onChange}
                  placeholder={locale === 'ar' ? 'الاسم بالانجليزية' : 'Name in English'}
                  error={Boolean(errors.name_en)}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position='end'>
                        <IconButton
                          edge='end'
                          onMouseDown={e => e.preventDefault()}
                          onClick={async () => {
                            if (value.trim().length === 0) {
                              return
                            }

                            const loading = toast.loading(locale === 'ar' ? 'يتم الترجمه' : 'Translating')
                            const res = await UrlTranEn(value)
                            setValue('name_ar', res)
                            trigger('name_ar')
                            toast.dismiss(loading)
                          }}
                        >
                          <Icon fontSize='1.25rem' icon='material-symbols-light:g-translate' />
                        </IconButton>
                      </InputAdornment>
                    )
                  }}
                />
                <Collapse transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`} isOpen={Boolean(errors?.name_en)}>
                  <h2 className='helperText'>{errors?.name_en?.message}</h2>
                </Collapse>
              </div>
            )}
          />
          <Controller
            name='description_ar'
            control={control}
            rules={{ required: true }}
            render={({ field: { value, onChange } }) => (
              <div className='mb-4'>
                <CustomTextField
                  fullWidth
                  label={locale === 'ar' ? 'الوصف بالعربية' : 'Description in Arabic'}
                  value={value}
                  onChange={onChange}
                  multiline
                  rows={4}
                  placeholder={locale === 'ar' ? 'الوصف بالعربية' : 'Description in Arabic'}
                  error={Boolean(errors.description_ar)}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position='end'>
                        <IconButton
                          edge='end'
                          onMouseDown={e => e.preventDefault()}
                          onClick={async () => {
                            if (value.trim().length === 0) {
                              return
                            }

                            const loading = toast.loading(locale === 'ar' ? 'يتم الترجمه' : 'Translating')
                            const res = await UrlTranAr(value)
                            setValue('description_en', res)
                            trigger('description_en')
                            toast.dismiss(loading)
                          }}
                        >
                          <Icon fontSize='1.25rem' icon='material-symbols-light:g-translate' />
                        </IconButton>
                      </InputAdornment>
                    )
                  }}
                />
                <Collapse
                  transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`}
                  isOpen={Boolean(errors?.description_ar)}
                >
                  <h2 className='helperText'>{errors?.description_ar?.message}</h2>
                </Collapse>
              </div>
            )}
          />
          <Controller
            name='description_en'
            control={control}
            rules={{ required: true }}
            render={({ field: { value, onChange } }) => (
              <div className='mb-4'>
                <CustomTextField
                  fullWidth
                  label={locale === 'ar' ? 'الوصف بالانجليزية' : 'Description in English'}
                  value={value}
                  onChange={onChange}
                  multiline
                  rows={4}
                  placeholder={locale === 'ar' ? 'الوصف بالانجليزية' : 'Description in English'}
                  error={Boolean(errors.description_en)}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position='end'>
                        <IconButton
                          edge='end'
                          onMouseDown={e => e.preventDefault()}
                          onClick={async () => {
                            if (value.trim().length === 0) {
                              return
                            }

                            const loading = toast.loading(locale === 'ar' ? 'يتم الترجمه' : 'Translating')
                            const res = await UrlTranEn(value)
                            setValue('description_ar', res)
                            trigger('description_ar')
                            toast.dismiss(loading)
                          }}
                        >
                          <Icon fontSize='1.25rem' icon='material-symbols-light:g-translate' />
                        </IconButton>
                      </InputAdornment>
                    )
                  }}
                />
                <Collapse
                  transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`}
                  isOpen={Boolean(errors?.description_en)}
                >
                  <h2 className='helperText'>{errors?.description_en?.message}</h2>
                </Collapse>
              </div>
            )}
          />
          <div className='flex gap-2 justify-end mt-auto'>
            <LoadingButton loading={loading} variant='tonal' color='success' type='submit'>
              {locale === 'ar' ? 'إضافة' : 'Add'}
            </LoadingButton>
            <Button variant='tonal' color='error' onClick={handleClose}>
              {locale === 'ar' ? 'إلغاء' : 'Cancel'}
            </Button>
          </div>
        </form>
      </div>
    </Drawer>
  )
}

export default AddServices
