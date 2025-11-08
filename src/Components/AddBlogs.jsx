import { yupResolver } from '@hookform/resolvers/yup'
import { Icon } from '@iconify/react'
import { Box, Button, Dialog, IconButton, InputAdornment, useTheme } from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import * as yup from 'yup'
import CustomTextField from 'src/@core/components/mui/text-field'
import { LoadingButton } from '@mui/lab'
import { toast } from 'react-toastify'
import { useEffect, useState } from 'react'
import { axiosPatch, axiosPost, uploadImage, UrlTranAr, UrlTranEn, validateImageFile } from './axiosCall'
import { useIntl } from 'react-intl'
import UploadSingleImg from './UploadSingleImg'
import Collapse from '@kunukn/react-collapse'
import Editor from './Editor'

function AddBlogs({ open, handleClose, setRefresh, kind = 'blog' }) {
  const { locale, messages } = useIntl()
  const theme = useTheme()
  const [progress, setProgress] = useState(0)
  const [loadingButton2, setLoadingButton2] = useState(false)
  const [loading, setLoading] = useState(false)

  const schema = yup.object().shape({
    image: yup.string().required(messages.required),
    name_ar: yup.string().required(messages.required),
    name_en: yup.string().required(messages.required),
    description_ar: yup.string().required(messages.required),
    description_en: yup.string().required(messages.required)
  })

  const defaultValues = {
    image: null,
    name_ar: '',
    name_en: '',
    description_ar: '',
    description_en: ''
  }

  const {
    control,
    setError,
    setValue,
    reset,
    handleSubmit,
    trigger,
    watch,
    getValues,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: defaultValues,
    mode: 'onChange'
  })

  const callApi = (formData, image, open) => {
    const sendData = {
      name_ar: formData.name_ar,
      kind: kind,
      name_en: formData.name_en,
      description_ar: formData.description_ar,
      description_en: formData.description_en
    }
    if (image) {
      sendData.image = image
    }
    if (open) {
      axiosPatch(`student-interface/blogs/${open.id}/`, locale, sendData)
        .then(res2 => {
          if (res2.status) {
            toast.success(locale === 'ar' ? 'تم التعديل' : 'Updated')
            setRefresh(prev => prev + 1)
            handleClose()
          }
        })
        .finally(() => {
          setLoading(false)
          setLoadingButton2(false)
          setProgress(0)
        })

      return
    }
    axiosPost('student-interface/blogs/', locale, sendData)
      .then(res2 => {
        if (res2.status) {
          toast.success(locale === 'ar' ? 'تم الحفظ' : 'Saved')
          setRefresh(prev => prev + 1)
          handleClose()
        }
      })
      .finally(() => {
        setLoading(false)
        setLoadingButton2(false)
        setProgress(0)
      })
  }

  const onSubmit = formData => {
    setLoading(true)
    if (typeof open === 'boolean') {
      uploadImage(getValues('image'), setProgress, locale).then(res => {
        if (res.status) {
          callApi(formData, res.data)
        } else {
          setLoadingButton2(false)
          setProgress(0)
          setLoading(false)
        }
      })
    } else {

      if ( formData.image === open.image) {
        callApi(formData, null, open)
      } else {
        uploadImage(getValues('image'), setProgress, locale).then(res => {
          if (res.status) {
            callApi(formData, res.data, open)
          } else {
            setLoadingButton2(false)
            setProgress(0)
            setLoading(false)
          }
        })
      }
    }
  }

  useEffect(() => {
    if (!open) {
      reset()
      setLoading(false)
    } else {
      if (typeof open === 'object') {
        setValue('image', open.image)
        setValue('name_ar', open.name_ar || '')
        setValue('name_en', open.name_en || '')
        setValue('description_ar', open.description_ar || '')
        setValue('description_en', open.description_en || '')
        trigger('image')
        trigger('name_ar')
        trigger('name_en')
        trigger('description_ar')
        trigger('description_en')
      }
    }
  }, [open, reset, setValue, trigger])

  const handleFileChange = e => {
    setValue('image', e.target.files[0])
    const validation = validateImageFile(e.target.files[0])
    if (!validation.isValid) {
      setValue('image', null)

      return toast.error(validation.error)
    }
    e.target.value = ''
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullScreen
      fullWidth
      sx={{ '& .MuiDialog-paper': { width: '100% !important' } }}
      aria-labelledby='alert-dialog-title'
      aria-describedby='alert-dialog-description'
      className='main_Des_AddBlog'
    >
      <div className='flex flex-col h-full'>
        <div
          style={{ backgroundColor: theme.palette.mode === 'dark' ? '#2f324a' : '#feffff' }}
          className='flex justify-between items-center p-4'
        >
          {typeof open === 'boolean' ? (
            <h1 className='text-2xl font-bold'>
              {locale === 'ar' ? 'إضافة مقال' : kind === 'news' ? 'Add Article' : 'Add Blog'}
            </h1>
          ) : (
            <h1 className='text-2xl font-bold'>
              {locale === 'ar' ? 'تعديل مقال' : kind === 'news' ? 'Edit Article' : 'Edit Blog'}
            </h1>
          )}
          <button
            onClick={handleClose}
            className='flex justify-center items-center w-8 h-8 text-2xl text-white rounded-full transition-all duration-300 bg-main-color hover:bg-main-color/80'
          >
            <Icon icon='tabler:x' />
          </button>
        </div>
        <form noValidate autoComplete='off' onSubmit={handleSubmit(onSubmit)} className='flex flex-col flex-1 p-4'>
          <div className='mt-4'></div>
          <UploadSingleImg
            handleFileChange={handleFileChange}
            selectedFile={watch('image')}
            loadingButton={loadingButton2}
            progress={progress}
          />
          <Collapse transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`} isOpen={Boolean(errors?.image)}>
            <h2 className='helperText'>{errors?.image?.message}</h2>
          </Collapse>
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
          <Box className='flex flex-col items-center border border-main-color px-3 py-2 || rounded-md || border-dashed || mb-4'>
            {open && (
              <>
                <Box sx={{ mb: 4, width: '100%' }}>
                  <Controller
                    name='description_ar'
                    control={control}
                    rules={{ required: true }}
                    render={({ field: { value, onChange } }) => (
                      <Box sx={{ position: 'relative', width: '100%' }}>
                        <label className='w-full PhoneLabel'>
                          {locale === 'ar' ? 'الوصف بالعربية' : 'Arabic Description'}
                        </label>

                        <Editor
                          setLoadingBtn={loading}
                          initialTemplateName={value}
                          setValue={setValue}
                          trigger={trigger}
                          type={'description_ar'}
                          setShowDescription={() => {}}
                          to={'description_en'}
                        />
                        <Collapse
                          transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`}
                          isOpen={Boolean(errors?.description_ar)}
                        >
                          <p className='text-[12px] || text-red-500'>{errors?.description_ar?.message}</p>
                        </Collapse>
                      </Box>
                    )}
                  />
                </Box>
                <Box sx={{ mb: 4, width: '100%' }}>
                  <Controller
                    name='description_en'
                    control={control}
                    rules={{ required: true }}
                    render={({ field: { value, onChange } }) => (
                      <Box sx={{ position: 'relative', width: '100%' }}>
                        <label className='w-full PhoneLabel'>
                          {locale === 'ar' ? 'الوصف بالانجليزية' : 'English Description'}
                        </label>
                        <Editor
                          initialTemplateName={value}
                          setValue={setValue}
                          trigger={trigger}
                          type={'description_en'}
                        />
                      </Box>
                    )}
                  />
                  <Collapse
                    transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`}
                    isOpen={Boolean(errors?.description_en)}
                  >
                    <p className='text-[12px] || text-red-500'>{errors?.description_en?.message}</p>
                  </Collapse>
                </Box>
              </>
            )}
          </Box>
          <div
            className='flex sticky bottom-0 z-10 gap-2 justify-end py-2 mt-auto'
            style={{
              backgroundColor: theme.palette.background.paper
            }}
          >
            <LoadingButton loading={loading} variant='tonal' color='success' type='submit'>
              {typeof open === 'boolean' ? (locale === 'ar' ? 'إضافة' : 'Add') : locale === 'ar' ? 'تعديل' : 'Edit'}
            </LoadingButton>
            <Button variant='tonal' color='error' onClick={handleClose}>
              {locale === 'ar' ? 'إلغاء' : 'Cancel'}
            </Button>
          </div>
        </form>
      </div>
    </Dialog>
  )
}

export default AddBlogs
