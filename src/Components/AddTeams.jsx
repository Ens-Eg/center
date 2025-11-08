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

function AddTeams({ open, handleClose, dataOld, updateData, type }) {
  const theme = useTheme()
  const { locale } = useIntl()

  const schema = yup.object().shape({
    name_ar: yup.string().required(locale === 'ar' ? 'الاسم بالعربية مطلوب' : 'Name in Arabic is required'),
    name_en: yup.string().required(locale === 'ar' ? 'الاسم بالانجليزية مطلوب' : 'Name in English is required'),
    job_ar: yup.string().required(locale === 'ar' ? 'الوظيفة بالعربية مطلوبة' : 'Job in Arabic is required'),
    job_en: yup.string().required(locale === 'ar' ? 'الوظيفة بالانجليزية مطلوبة' : 'Job in English is required'),
    facebook: yup
      .string()
      .url(locale === 'ar' ? 'رابط فيسبوك غير صالح' : 'Invalid Facebook URL')
      .test(
        'is-facebook-link',
        locale === 'ar' ? 'الرابط يجب أن يحتوي على facebook' : 'Link must contain "facebook"',
        value => {
          return !value || value.includes('facebook')
        }
      ),

    twitter: yup
      .string()
      .url(locale === 'ar' ? 'رابط تويتر غير صالح' : 'Invalid Twitter URL')
      .test(
        'is-twitter-link',
        locale === 'ar' ? 'الرابط يجب أن يحتوي على twitter' : 'Link must contain "twitter"',
        value => {
          return !value || value.includes('twitter')
        }
      ),

    linkedin: yup
      .string()
      .url(locale === 'ar' ? 'رابط لينكدإن غير صالح' : 'Invalid LinkedIn URL')
      .test(
        'is-linkedin-link',
        locale === 'ar' ? 'الرابط يجب أن يحتوي على linkedin' : 'Link must contain "linkedin"',
        value => {
          return !value || value.includes('linkedin')
        }
      ),

    instagram: yup
      .string()
      .url(locale === 'ar' ? 'رابط انستغرام غير صالح' : 'Invalid Instagram URL')
      .test(
        'is-instagram-link',
        locale === 'ar' ? 'الرابط يجب أن يحتوي على instagram' : 'Link must contain "instagram"',
        value => {
          return !value || value.includes('instagram')
        }
      ),
    image: yup.string().required(locale === 'ar' ? 'الصورة مطلوبة' : 'Image is required')
  })

  const [loading, setLoading] = useState(false)

  const defaultValues = {
    name_ar: '',
    name_en: '',
    job_ar: '',
    job_en: '',
    facebook: '',
    twitter: '',
    linkedin: '',
    instagram: '',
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
            name='job_ar'
            control={control}
            rules={{ required: true }}
            render={({ field: { value, onChange } }) => (
              <div className='mb-4'>
                <CustomTextField
                  fullWidth
                  label={locale === 'ar' ? 'الوظيفة بالعربية' : 'Job in Arabic'}
                  value={value}
                  onChange={onChange}
                  placeholder={locale === 'ar' ? 'الوظيفة بالعربية' : 'Job in Arabic'}
                  error={Boolean(errors.job_ar)}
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
                            setValue('job_en', res)
                            trigger('job_en')
                            toast.dismiss(loading)
                          }}
                        >
                          <Icon fontSize='1.25rem' icon='material-symbols-light:g-translate' />
                        </IconButton>
                      </InputAdornment>
                    )
                  }}
                />
                <Collapse transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`} isOpen={Boolean(errors?.job_ar)}>
                  <h2 className='helperText'>{errors?.job_ar?.message}</h2>
                </Collapse>
              </div>
            )}
          />
          <Controller
            name='job_en'
            control={control}
            rules={{ required: true }}
            render={({ field: { value, onChange } }) => (
              <div className='mb-4'>
                <CustomTextField
                  fullWidth
                  label={locale === 'ar' ? 'الوظيفة بالانجليزية' : 'Job in English'}
                  value={value}
                  onChange={onChange}
                  placeholder={locale === 'ar' ? 'الوظيفة بالانجليزية' : 'Job in English'}
                  error={Boolean(errors.job_en)}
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
                            setValue('job_ar', res)
                            trigger('job_ar')
                            toast.dismiss(loading)
                          }}
                        >
                          <Icon fontSize='1.25rem' icon='material-symbols-light:g-translate' />
                        </IconButton>
                      </InputAdornment>
                    )
                  }}
                />
                <Collapse transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`} isOpen={Boolean(errors?.job_en)}>
                  <h2 className='helperText'>{errors?.job_en?.message}</h2>
                </Collapse>
              </div>
            )}
          />
          <Controller
            name='facebook'
            control={control}
            rules={{ required: true }}
            render={({ field: { value, onChange } }) => (
              <div className='mb-4'>
                <CustomTextField
                  fullWidth
                  label={locale === 'ar' ? 'فيسبوك' : 'Facebook'}
                  value={value}
                  onChange={onChange}
                  placeholder={locale === 'ar' ? 'فيسبوك' : 'Facebook'}
                  error={Boolean(errors.facebook)}
                />
                <Collapse transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`} isOpen={Boolean(errors?.facebook)}>
                  <h2 className='helperText'>{errors?.facebook?.message}</h2>
                </Collapse>
              </div>
            )}
          />
          <Controller
            name='twitter'
            control={control}
            rules={{ required: true }}
            render={({ field: { value, onChange } }) => (
              <div className='mb-4'>
                <CustomTextField
                  fullWidth
                  label={locale === 'ar' ? 'تويتر' : 'Twitter'}
                  value={value}
                  onChange={onChange}
                  placeholder={locale === 'ar' ? 'تويتر' : 'Twitter'}
                  error={Boolean(errors.twitter)}
                />
                <Collapse transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`} isOpen={Boolean(errors?.twitter)}>
                  <h2 className='helperText'>{errors?.twitter?.message}</h2>
                </Collapse>
              </div>
            )}
          />
          <Controller
            name='linkedin'
            control={control}
            rules={{ required: true }}
            render={({ field: { value, onChange } }) => (
              <div className='mb-4'>
                <CustomTextField
                  fullWidth
                  label={locale === 'ar' ? 'لينكدإن' : 'LinkedIn'}
                  value={value}
                  onChange={onChange}
                  placeholder={locale === 'ar' ? 'لينكدإن' : 'LinkedIn'}
                  error={Boolean(errors.linkedin)}
                />
                <Collapse transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`} isOpen={Boolean(errors?.linkedin)}>
                  <h2 className='helperText'>{errors?.linkedin?.message}</h2>
                </Collapse>
              </div>
            )}
          />
          <Controller
            name='instagram'
            control={control}
            rules={{ required: true }}
            render={({ field: { value, onChange } }) => (
              <div className='mb-4'>
                <CustomTextField
                  fullWidth
                  label={locale === 'ar' ? 'انستغرام' : 'Instagram'}
                  value={value}
                  onChange={onChange}
                  placeholder={locale === 'ar' ? 'انستغرام' : 'Instagram'}
                  error={Boolean(errors.instagram)}
                />
                <Collapse transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`} isOpen={Boolean(errors?.instagram)}>
                  <h2 className='helperText'>{errors?.instagram?.message}</h2>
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

export default AddTeams
