import { yupResolver } from '@hookform/resolvers/yup'
import { Icon } from '@iconify/react'
import Collapse from '@kunukn/react-collapse'
import {
  Button,
  Card,
  CardContent,
  IconButton,
  InputAdornment,
  Skeleton,
  Tooltip,
  Typography,
  useTheme
} from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import { useIntl } from 'react-intl'
import CustomTextField from 'src/@core/components/mui/text-field'
import * as yup from 'yup'
import { axiosGet, axiosPatch, uploadImage, UrlTranAr, UrlTranEn, validateImageFile } from './axiosCall'
import { toast } from 'react-toastify'
import { useEffect, useState } from 'react'
import { LoadingButton } from '@mui/lab'
import { sortObjectByKeys } from './_Shared'
import TableEdit from './TableEdit/TableEdit'
import { Box } from '@mui/system'
import AddServices from './AddServices'
import ImageLoad from './ImageLoad'
import UploadSingleImg from './UploadSingleImg'

export default function AboutSection() {
  const { locale, messages } = useIntl()

  const schema = yup.object().shape({
    title_ar: yup.string().required(messages.required),
    title_en: yup.string().required(messages.required),
    description_ar: yup.string().required(messages.required),
    description_en: yup.string().required(messages.required),
    info: yup.array(),
    image1: yup.string(),
    image2: yup.string()
  })

  const defaultValues = {
    title_ar: '',
    title_en: '',
    description_ar: '',
    description_en: '',
    info: [],
    image1: '',
    image2: ''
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

  const InvitationsColumns = [
    {
      flex: 0.2,
      minWidth: 50,
      field: 'index',
      headerName: '#',
      renderCell: params => {
        const { row } = params

        return (
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
              <Typography variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                {row.index + 1}
              </Typography>
            </Box>
          </Box>
        )
      }
    },
    {
      flex: 0.2,
      minWidth: 100,
      field: 'image',
      headerName: locale === 'ar' ? 'الصورة' : 'Image',
      renderCell: params => {
        const { row } = params

        return (
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
              <Typography variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                <ImageLoad
                  src={row.image}
                  alt={row.name_en}
                  resize={{ width: 40, height: 40 }}
                  className='!w-10 h-10 rounded-full object-cover'
                />
              </Typography>
            </Box>
          </Box>
        )
      }
    },

    {
      flex: 0.9,
      minWidth: 270,
      field: 'name_en',
      headerName: locale === 'ar' ? 'الاسم بالعربية' : 'Name in Arabic',
      renderCell: params => {
        const { row } = params

        return (
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Box sx={{ display: 'flex', alignItems: 'flex-start', flexDirection: 'column' }}>
              <Typography
                variant='subtitle2'
                className='capitalize'
                sx={{
                  fontWeight: 500,
                  textDecoration: 'none'
                }}
              >
                <div className='flex || items-center || gap-1'>{row.name_en}</div>
              </Typography>
            </Box>
          </Box>
        )
      }
    },
    {
      flex: 0.9,
      minWidth: 270,
      field: 'name_ar',
      headerName: locale === 'ar' ? 'الاسم بالانجليزية' : 'Name in English',
      renderCell: params => {
        const { row } = params

        return (
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Box sx={{ display: 'flex', alignItems: 'flex-end', flexDirection: 'column' }}>
              <Typography
                variant='subtitle2'
                className='capitalize'
                sx={{
                  fontWeight: 500,
                  textDecoration: 'none'
                }}
              >
                <div className='flex || items-center || gap-1'>{row.name_ar}</div>
              </Typography>
            </Box>
          </Box>
        )
      }
    },

    {
      flex: 0.2,
      minWidth: 100,
      field: 'action',
      sortable: false,
      headerName: messages.actions,
      renderCell: params => (
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Tooltip title={messages.delete}>
            <IconButton size='medium' onClick={() => handleDeleteClick(params.row.id)}>
              <Icon icon='tabler:trash' />
            </IconButton>
          </Tooltip>
        </Box>
      )
    }
  ]

  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 10
  })
  const [openAddInfo, setOpenAddInfo] = useState(false)

  const handleFileChange = (e, type = 'image1') => {
    setValue(type, e.target.files[0])
    const validation = validateImageFile(e.target.files[0])
    if (!validation.isValid) {
      setValue(type, null)

      return toast.error(validation.error)
    }
    e.target.value = ''
  }

  useEffect(() => {
    axiosGet('student-interface/static-data/about/', locale)
      .then(res => {
        if (res.status) {
          const myData = res?.results
          let info;
          try {
            info = JSON.parse(myData?.info_en)
          } catch (error) {
            info = []
          }
          setData({
            title_ar: myData?.title_ar,
            title_en: myData?.title_en,
            description_ar: myData?.description_ar,
            description_en: myData?.description_en,
            info: info,
            image1: myData?.image1,
            image2: myData?.image2
          })
          setValue('title_ar', myData?.title_ar)
          setValue('title_en', myData?.title_en)
          setValue('description_ar', myData?.description_ar)
          setValue('description_en', myData?.description_en)
          setValue('image1', myData?.image1)
        setValue('image2', myData?.image2)
          setValue('info', info)
        }
      })
      .finally(() => {
        setLoading(false)
      })
  }, [locale, setValue])

  const theme = useTheme()
  const [disabled, setDisabled] = useState(false)

  const [progress, setProgress] = useState(0)
  const [loadingButton2, setLoadingButton2] = useState(false)
  const [progress2, setProgress2] = useState(0)
  const [loadingButton22, setLoadingButton22] = useState(false)

  const onSubmit = async formData => {
    if (JSON.stringify(data) === JSON.stringify(formData)) {
      return toast.error(locale === 'ar' ? 'لا يوجد تعديلات' : 'No changes')
    }
    setLoadingButton(true)

    const sendData = {
      ...formData,
      info_en: JSON.stringify(formData.info)
    }

    if (typeof getValues('image1') === 'string') {
      delete sendData.image1
    } else {
      setLoadingButton2(true)

      const res = await uploadImage(getValues('image1'), setProgress, locale)
      if (res.status) {
        sendData.image1 = res.data
        setValue('image1', res.data)
      }
    }

    if (typeof getValues('image2') === 'string') {
      delete sendData.image2
    } else {
      setLoadingButton22(true)
      const res2 = await uploadImage(getValues('image2'), setProgress2, locale)
      if (res2.status) {
        sendData.image2 = res2.data
        setValue('image2', res2.data)
      }
    }

    const res2 = await axiosPatch('student-interface/static-data/about/', locale, sendData)
      .then(res2 => {
        if (res2.status) {
          toast.success(locale === 'ar' ? 'تم الحفظ' : 'Saved')

          const newData = {
            ...formData,
            info: formData.info
          }
          if (sendData.image1) {
            newData.image1 = sendData.image1
          }
          if (sendData.image2) {
            newData.image2 = sendData.image2
          }
          setData(newData)
        }
      })
      .finally(() => {
        setLoadingButton(false)
        setLoadingButton2(false)
        setLoadingButton22(false)
        setProgress(0)
        setProgress2(0)
      })
  }

  console.log(data)

  const handleDeleteClick = id => {
    toast(
      ({ closeToast }) => (
        <Box>
          <p>{locale === 'ar' ? 'هل أنت متأكد أنك تريد حذف هذا العنصر؟' : 'Are you sure you want to delete?'}</p>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 1 }}>
            <Button
              variant='contained'
              color='error'
              size='small'
              onClick={() => {
                setValue(
                  'info',
                  getValues('info').filter(ele => ele.id !== id)
                )
                toast.success(locale === 'ar' ? 'تم الحذف' : 'Deleted')
                trigger('info')
                closeToast()
              }}
            >
              {locale === 'ar' ? 'نعم' : 'Yes'}
            </Button>
            <Button variant='outlined' size='small' onClick={closeToast}>
              {locale === 'ar' ? 'لا' : 'No'}
            </Button>
          </Box>
        </Box>
      ),
      {
        position: locale !== 'ar' ? 'bottom-left' : 'bottom-right',
        autoClose: true,
        closeOnClick: false,
        type: 'info',
        draggable: false
      }
    )
  }

  return (
    <>
      <AddServices
        dataOld={getValues('info')}
        updateData={setValue}
        open={openAddInfo}
        handleClose={() => setOpenAddInfo(false)}
        setRefresh={() => {}}
        type='about'
      />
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
              {locale === 'ar' ? 'عننا' : 'About'}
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
            <h2>{locale === 'ar' ? 'الصورة الأولى' : 'First Image'}</h2>
            <UploadSingleImg
              handleFileChange={handleFileChange}
              selectedFile={watch('image1')}
              loadingButton={loadingButton2}
              progress={progress}
            />
            <h2>{locale === 'ar' ? 'الصورة الثانية' : 'Second Image'}</h2>
            <UploadSingleImg
              handleFileChange={handleFileChange}
              selectedFile={watch('image2')}
              loadingButton={loadingButton2}
              progress={progress}
              selectedImage='image2'
            />
            <div className=' grid  || grid-cols-1 || md:grid-cols-2 ||  gap-5 || mt-5'>
              <Controller
                name='title_ar'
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
                  <div className='mb-4'>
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
            </div>
            <div className='mb-4 w-full'>
              <div className='flex || flex-wrap || justify-between || items-center  mb-3 || gap-2'>
                <Typography variant='h5' sx={{ color: 'primary.main', fontWeight: 'bold', textAlign: 'center' }}>
                  {locale === 'ar' ? 'عننا' : 'About'}
                </Typography>
                <Button variant='contained' color='primary' onClick={() => setOpenAddInfo(true)}>
                  {locale === 'ar' ? 'إضافة' : 'Add'}
                </Button>
              </div>
              {console.log(getValues('info'))}
              <TableEdit
                InvitationsColumns={InvitationsColumns}
                data={getValues('info').map((ele, i) => {
                  const fData = { ...ele }
                  fData.index = i

                  return fData
                })}
                getRowId={row => row.id}
                loading={loading}
                locale={locale}
                noRow={locale === 'ar' ? 'لا يوجد' : 'Not Found'}
                paginationModel={paginationModel}
                setPaginationModel={setPaginationModel}
              />
            </div>
            <div
              onMouseEnter={e => {
                const sortedData = sortObjectByKeys(data)
                const sortedValues = sortObjectByKeys(getValues())
                console.log(sortedData, 'sortedData')
                console.log(sortedValues, 'sortedValues')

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
