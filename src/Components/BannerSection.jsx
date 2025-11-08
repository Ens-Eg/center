import { yupResolver } from '@hookform/resolvers/yup'
import { Icon } from '@iconify/react'
import Collapse from '@kunukn/react-collapse'
import { Card, CardContent, IconButton, InputAdornment, Skeleton, Typography, useTheme } from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import { useIntl } from 'react-intl'
import CustomTextField from 'src/@core/components/mui/text-field'
import * as yup from 'yup'
import { axiosGet, axiosPatch, uploadImage, UrlTranAr, UrlTranEn, validateImageFile } from './axiosCall'
import { toast } from 'react-toastify'
import { useEffect, useState } from 'react'
import { LoadingButton } from '@mui/lab'
import UploadSingleImg from './UploadSingleImg'
import { sortObjectByKeys } from './_Shared'

export default function BannerSection() {
  const { locale, messages } = useIntl()

  const schema = yup.object().shape({
    title_ar: yup.string().required(messages.required),
    title_en: yup.string().required(messages.required),
    header_ar: yup.string().required(messages.required),
    header_en: yup.string().required(messages.required),
    description_ar: yup.string().required(messages.required),
    description_en: yup.string().required(messages.required),
    image1: yup.string(),
    info_en: yup
      .string()
      .required(messages.required)
      .url(locale === 'ar' ? 'الرابط غير صحيح' : 'The URL is not valid')
      .test(
        'is-youtube-url',
        locale === 'ar' ? 'الرابط يجب أن يكون رابط يوتيوب' : 'The URL must be a YouTube link',
        value => {
          if (!value) return false
          const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+$/

          return youtubeRegex.test(value)
        }
      )
  })

  const defaultValues = {
    title_ar: '',
    title_en: '',
    header_ar: '',
    header_en: '',
    description_ar: '',
    description_en: '',
    image1: '',
    info_en: ''
  }

  const {
    control,
    setError,
    setValue,
    trigger,
    reset,
    handleSubmit,
    getValues,
    watch,
    formState: { errors }
  } = useForm({
    defaultValues,
    mode: 'onChange',
    resolver: yupResolver(schema)
  })
  const [loadingButton, setLoadingButton] = useState(false)

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    axiosGet('student-interface/static-data/banner/', locale)
      .then(res => {
        if (res.status) {
          const myData = res?.results
          console.log(myData)
          setData({
            title_ar: myData?.title_ar,
            title_en: myData?.title_en,
            header_ar: myData?.header_ar,
            header_en: myData?.header_en,
            description_ar: myData?.description_ar,
            description_en: myData?.description_en,
            image1: myData?.image,
            info_en: myData?.info_en
          })
          setValue('title_ar', myData?.title_ar)
          setValue('title_en', myData?.title_en)
          setValue('header_ar', myData?.header_ar)
          setValue('header_en', myData?.header_en)
          setValue('description_ar', myData?.description_ar)
          setValue('description_en', myData?.description_en)
          setValue('info_en', myData?.info_en)
          setValue('image1', myData?.image1)
        }
      })
      .finally(() => {
        setLoading(false)
      })
  }, [locale, setValue])

  const theme = useTheme()
  const [disabled, setDisabled] = useState(false)

  const handleFileChange = e => {
    setValue('image1', e.target.files[0])
    const validation = validateImageFile(e.target.files[0])
    if (!validation.isValid) {
      setValue('image1', null)

      return toast.error(validation.error)
    }
    e.target.value = ''
  }

  const [progress, setProgress] = useState(0)
  const [loadingButton2, setLoadingButton2] = useState(false)

  const onSubmit = formData => {
    if (JSON.stringify(data) === JSON.stringify(formData)) {
      return toast.error(locale === 'ar' ? 'لا يوجد تعديلات' : 'No changes')
    }
    setLoadingButton(true)
    setLoadingButton2(true)

    if (typeof getValues('image1') === 'string') {
      axiosPatch('student-interface/static-data/banner/', locale, {
        ...formData
      })
        .then(res2 => {
          if (res2.status) {
            toast.success(locale === 'ar' ? 'تم الحفظ' : 'Saved')
            setData({ ...formData })
          }
        })
        .finally(() => {
          setLoadingButton(false)
          setLoadingButton2(false)
          setProgress(0)
        })

      return
    }
    console.log(getValues('image1'))
    uploadImage(getValues('image1'), setProgress, locale).then(res => {
      if (res.status) {
        setValue('image1', res.data)
        axiosPatch('student-interface/static-data/banner/', locale, {
          ...formData,
          image1: res.data
        })
          .then(res2 => {
            if (res2.status) {
              toast.success(locale === 'ar' ? 'تم الحفظ' : 'Saved')
              setData({ ...formData, image1: res.data })
            }
          })
          .finally(() => {
            setLoadingButton(false)
            setLoadingButton2(false)
            setProgress(0)
          })
      } else {
        setLoadingButton2(false)
        setProgress(0)
        setLoadingButton(false)
      }
    })
  }

  return (
    <>
      <Card className='w-[100%]   py-4 mb-5'>
        <CardContent
          className='h-full'
          sx={{
            display: 'flex',
            textAlign: 'center',
            alignItems: 'center',
            justifyContent: 'space-between',
            py: '0 !important',
            flexDirection: { xs: 'column', md: 'row' },
            gap: 2
          }}
        >
          <div className='flex gap-2 justify-center items-center'>
            <Typography variant='h5' sx={{ color: 'primary.main', fontWeight: 'bold', textAlign: 'center' }}>
              {locale === 'ar' ? 'أول قسم' : 'First Section'}
            </Typography>
          </div>
        </CardContent>

        <div className='relative mt-5 w-full'>
          {loading && (
            <div
              className='absolute top-0 bottom-0 left-1/2 rounded-lg overflow-hidden -translate-x-1/2 z-10 w-[calc(100%-1rem)] '
              style={{ backgroundColor: theme.palette.background.default }}
            >
              <Skeleton variant='rectangular' height='100%' />
            </div>
          )}
          <form onSubmit={handleSubmit(onSubmit)} className='px-5 ~~ mb-5 ||'>
            <UploadSingleImg
              handleFileChange={handleFileChange}
              selectedFile={watch('image1')}
              loadingButton={loadingButton2}
              progress={progress}
            />
            <div className=' grid  || grid-cols-1 || md:grid-cols-2 ||  gap-5 || mt-5'>
              <Controller
                name='header_ar'
                control={control}
                rules={{ required: true }}
                render={({ field: { value, onChange } }) => (
                  <div className=''>
                    <CustomTextField
                      fullWidth
                      label={locale === 'ar' ? 'العنوان الرئيسي بالعربية' : 'Main Header in Arabic'}
                      value={value}
                      onChange={onChange}
                      placeholder={locale === 'ar' ? 'العنوان الرئيسي بالعربية' : 'Main Header in Arabic'}
                      error={Boolean(errors.header_ar)}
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
                                setValue('header_en', res)
                                trigger('header_en')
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
                      isOpen={Boolean(errors?.header_ar)}
                    >
                      <h2 className='helperText'>{errors?.header_ar?.message}</h2>
                    </Collapse>
                  </div>
                )}
              />
              <Controller
                name='header_en'
                control={control}
                rules={{ required: true }}
                render={({ field: { value, onChange } }) => (
                  <div className=''>
                    <CustomTextField
                      fullWidth
                      label={locale === 'ar' ? 'العنوان الرئيسي بالانجليزية' : 'Main Header in English'}
                      value={value}
                      onChange={onChange}
                      placeholder={locale === 'ar' ? 'العنوان الرئيسي بالانجليزية' : 'Main Header in English'}
                      error={Boolean(errors.header_en)}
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
                                setValue('header_ar', res)
                                trigger('header_ar')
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
                      isOpen={Boolean(errors?.header_en)}
                    >
                      <h2 className='helperText'>{errors?.header_en?.message}</h2>
                    </Collapse>
                  </div>
                )}
              />
              <Controller
                name='title_ar'
                control={control}
                rules={{ required: true }}
                render={({ field: { value, onChange } }) => (
                  <div className=''>
                    <CustomTextField
                      fullWidth
                      label={locale === 'ar' ? 'الاسم بالعربية' : 'Name in Arabic'}
                      value={value}
                      onChange={onChange}
                      placeholder={locale === 'ar' ? 'الاسم بالعربية' : 'Name in Arabic'}
                      error={Boolean(errors.title_ar)}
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
                                setValue('title_en', res)
                                trigger('title_en')
                                toast.dismiss(loading)
                              }}
                            >
                              <Icon fontSize='1.25rem' icon='material-symbols-light:g-translate' />
                            </IconButton>
                          </InputAdornment>
                        )
                      }}
                    />
                    <Collapse transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`} isOpen={Boolean(errors?.title_ar)}>
                      <h2 className='helperText'>{errors?.title_ar?.message}</h2>
                    </Collapse>
                  </div>
                )}
              />
              <Controller
                name='title_en'
                control={control}
                rules={{ required: true }}
                render={({ field: { value, onChange } }) => (
                  <div className=''>
                    <CustomTextField
                      fullWidth
                      label={locale === 'ar' ? 'الاسم بالانجليزية' : 'Name in English'}
                      value={value}
                      onChange={onChange}
                      placeholder={locale === 'ar' ? 'الاسم بالانجليزية' : 'Name in English'}
                      error={Boolean(errors.title_en)}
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
                                setValue('title_ar', res)
                                trigger('title_ar')
                                toast.dismiss(loading)
                              }}
                            >
                              <Icon fontSize='1.25rem' icon='material-symbols-light:g-translate' />
                            </IconButton>
                          </InputAdornment>
                        )
                      }}
                    />
                    <Collapse transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`} isOpen={Boolean(errors?.title_en)}>
                      <h2 className='helperText'>{errors?.title_en?.message}</h2>
                    </Collapse>
                  </div>
                )}
              />
              <Controller
                name='description_ar'
                control={control}
                rules={{ required: true }}
                render={({ field: { value, onChange } }) => (
                  <div className=''>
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
                  <div className=''>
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
              <Controller
                name='info_en'
                control={control}
                rules={{ required: true }}
                render={({ field: { value, onChange } }) => (
                  <div className=''>
                    <CustomTextField
                      fullWidth
                      label={locale === 'ar' ? 'رابط الفيديو' : 'Video URL'}
                      value={value}
                      onChange={onChange}
                      placeholder={locale === 'ar' ? 'رابط الفيديو' : 'Video URL'}
                      error={Boolean(errors.info_en)}
                    />
                    <Collapse transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`} isOpen={Boolean(errors?.info_en)}>
                      <h2 className='helperText'>{errors?.info_en?.message}</h2>
                    </Collapse>
                  </div>
                )}
              />
            </div>

            <div
              onMouseEnter={e => {
                const sortedData = sortObjectByKeys(data)
                const sortedValues = sortObjectByKeys(getValues())
                if (JSON.stringify(sortedData) === JSON.stringify(sortedValues)) {
                  setDisabled(true)
                }
              }}
              onMouseLeave={e => {
                setDisabled(false)
              }}
              className='flex justify-end mt-5'
            >
              <LoadingButton
                loading={loadingButton}
                variant='contained'
                type='submit'
                color='primary'
                disabled={disabled}
              >
                {disabled
                  ? locale === 'ar'
                    ? 'لا يوجد تعديلات'
                    : 'No changes'
                  : locale === 'ar'
                  ? 'حفظ التعديلات'
                  : 'Save Changes'}
              </LoadingButton>
            </div>
          </form>
        </div>
      </Card>
    </>
  )
}
