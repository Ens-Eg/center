import { yupResolver } from '@hookform/resolvers/yup'
import { Icon } from '@iconify/react'
import { LoadingButton } from '@mui/lab'
import { IoIosImages } from 'react-icons/io'
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  Typography
} from '@mui/material'
import { styled, useTheme } from '@mui/material/styles'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useIntl } from 'react-intl'
import CustomTextField from 'src/@core/components/mui/text-field'
import * as yup from 'yup'
import { axiosGet, axiosPatch, axiosPost } from '../axiosCall'
import { toast } from 'react-toastify'
import Collapse from '@kunukn/react-collapse'
import { IoClose } from 'react-icons/io5'
import ImageLoad from '../ImageLoad'
import { debounce } from 'lodash'
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'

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

export default function AddGroup({ open, setOpen, setRefresh, id, type, kind }) {
  const { locale, messages } = useIntl()
  const [loadingBtn, setLoadingBtn] = useState(false)
  const [image, setImage] = useState(false)

  const schema = yup.object().shape({
    name: yup
      .string()
      .required(messages.required)
      .min(3, locale === 'ar' ? 'يجب ان يكون الاسم اكثر من 3 احرف' : 'Name must be more than 3 characters'),
    description: yup.string()
  })

  const schemaPage = yup.object().shape({
    name: yup
      .string()
      .required(messages.required)
      .min(3, locale === 'ar' ? 'يجب ان يكون الاسم اكثر من 3 احرف' : 'Name must be more than 3 characters'),
    grade: yup.object().nullable().required(messages.required)
  })

  const defaultValues = {
    name: '',
    description: ''
  }

  const defaultValuesPage = {
    name: '',
    description: '',
    grade: null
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
    resolver: yupResolver(kind === 'page' ? schemaPage : schema),
    defaultValues: kind === 'page' ? defaultValuesPage : defaultValues,
    mode: 'onChange'
  })

  const setValueWithTrigger = useCallback(
    (name, value) => {
      setValue(name, value)
      trigger(name)
    },
    [setValue, trigger]
  )

  // Grade
  const [openGrade, setOpenGrade] = useState(false)
  const [optionsGrade, setOptionsGrade] = useState([])
  const [inputValueGrade, setInputValueGrade] = useState('')
  const [loadingSearchGrade, setLoadingSearchGrade] = useState(false)

  const fetchDataGrade = useCallback(
    async searchText => {
      try {
        setLoadingSearchGrade(true)
        const response = await axiosGet(`structure/year-stage/?search=${searchText}`, locale)
        if (response.status) {
          const formattedOptions = response.results.map(item => ({
            id: item.id,
            label: item.name
          }))
          setOptionsGrade(formattedOptions)
        }
      } finally {
        setLoadingSearchGrade(false)
      }
    },
    [locale]
  )

  // تثبيت الدالة المؤجلة بحيث لا يتم إعادة إنشائها في كل مرة يتغير فيها المكون
  const debouncedFetchGrade = useMemo(() => debounce(fetchDataGrade, 500), [fetchDataGrade])

  useEffect(() => {
    if (kind === 'page' && open) {
      debouncedFetchGrade(inputValueGrade)
    }
  }, [inputValueGrade, debouncedFetchGrade, kind, open])

  useEffect(() => {
    if (typeof open !== 'boolean') {
      setValueWithTrigger('name', open.name)
      setValueWithTrigger('description', open.description ?? '')
      if (open.image) {
        setImage(open.image)
      }
      if (kind === 'page') {
        setValueWithTrigger('grade', {
          id: open.year_stage_info.id,
          label: open.year_stage_info.name
        })
      }
    }
  }, [open, setValueWithTrigger])
  const [loadingClose, setLoadingClose] = useState(false)

  const close = () => {
    setOpen(false)
    setLoadingClose(true)
    setTimeout(() => {
      setLoadingClose(false)
      setImage(false)
      reset()
      setInputValueGrade('')
      setOptionsGrade([])
      setLoadingSearchGrade(false)
      setOpenGrade(false)
    }, 500)
  }

  const onSubmit = data => {
    setLoadingBtn(true)
    const formData = new FormData()
    formData.append('name', data.name)
    if (!image) {
      toast.error(locale === 'ar' ? 'من فضلك اختر صورة' : 'Please select an image')
      setLoadingBtn(false)

      return
    }
    if (kind !== 'page') {
      formData.append('year_stage', id)
    } else {
      formData.append('year_stage', data.grade.id)
    }
    formData.append('description', data.description)
    if (image && typeof image !== 'string') {
      formData.append('image', image)
    }
    if (typeof open !== 'boolean') {
      axiosPatch(`structure/${type}/${open.id}/`, locale, formData)
        .then(res => {
          if (res.status) {
            toast.success(
              locale === 'ar'
                ? `تم تعديل ${type === 'group' ? 'الفصل' : 'المادة'} بنجاح`
                : `${type === 'group' ? 'Class' : 'Subject'} updated successfully`
            )
            close()
            setRefresh(prev => prev + 1)
          }
        })
        .finally(() => {
          setLoadingBtn(false)
        })
    } else {
      axiosPost(`structure/${type}/`, locale, formData)
        .then(res => {
          if (res.status) {
            toast.success(
              locale === 'ar'
                ? `تم اضافة ${type === 'group' ? 'الفصل' : 'المادة'} بنجاح`
                : `${type === 'group' ? 'Class' : 'Subject'} added successfully`
            )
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
  const theme = useTheme()

  return (
    <Dialog
      sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
      fullWidth
      maxWidth='sm'
      scroll='body'
      open={Boolean(open)}
      onClose={close}
    >
      <form noValidate autoComplete='off' className='relative' onSubmit={handleSubmit(onSubmit)}>
        {loadingClose && (
          <div
            className='flex absolute inset-0 z-10 justify-center items-center rounded-md'
            style={{ backgroundColor: theme.palette.background.paper }}
          >
            <CircularProgress size={50} variant='indeterminate' />
          </div>
        )}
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
                ? 'تعديل' + ' ' + open.name
                : 'Edit' + ' ' + open.name
              : locale === 'ar'
              ? 'اضافة ' + (type === 'group' ? 'فصل' : 'مادة')
              : 'Add ' + (type === 'group' ? 'Class' : 'Subject')}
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

                    <h2>{messages.selectImage}</h2>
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
            <Controller
              name='name'
              control={control}
              rules={{ required: true }}
              render={({ field: { value, onChange } }) => (
                <Box sx={{ position: 'relative', width: '100%' }}>
                  <CustomTextField
                    fullWidth
                    value={value}
                    id='refer-name'
                    onChange={e => {
                      onChange(e.target.value) // Update value in the form state
                    }}
                    error={Boolean(errors.name)}
                    {...(errors.name && { helperText: errors.name.message })}
                    label={locale === 'ar' ? 'الاسم' : 'Name'}
                  />
                </Box>
              )}
            />
            {kind === 'page' && (
              <>
                <Controller
                  name='grade'
                  control={control}
                  rules={{ required: true }}
                  render={({ field: { value, onChange } }) => (
                    <CustomAutocomplete
                      value={value}
                      onChange={(_, newValue) => {
                        onChange(newValue)
                      }}
                      fullWidth
                      className='!mt-4'
                      open={openGrade}
                      onOpen={() => setOpenGrade(true)}
                      onClose={() => setOpenGrade(false)}
                      options={optionsGrade}
                      loading={loadingSearchGrade}
                      inputValue={inputValueGrade}
                      onInputChange={(_, newInputValue) => {
                        setInputValueGrade(newInputValue)
                      }}
                      renderInput={params => (
                        <CustomTextField
                          {...params}
                          fullWidth
                          label={locale === 'ar' ? 'الفصل' : 'Grade'}
                          error={Boolean(errors.grade)}
                          {...(errors.grade && { helperText: errors.grade.message })}
                          variant='outlined'
                          InputProps={{
                            ...params.InputProps,
                            endAdornment: (
                              <>
                                {loadingSearchGrade ? <CircularProgress color='inherit' size={20} /> : null}
                                {params.InputProps.endAdornment}
                              </>
                            )
                          }}
                        />
                      )}
                    />
                  )}
                />
              </>
            )}
            <div className='mt-4' />
            <Controller
              name='description'
              control={control}
              rules={{ required: true }}
              render={({ field: { value, onChange } }) => (
                <Box sx={{ position: 'relative', width: '100%' }}>
                  <CustomTextField
                    fullWidth
                    value={value}
                    multiline
                    rows={4}
                    id='refer-description'
                    onChange={e => {
                      onChange(e.target.value) // Update value in the form state
                    }}
                    error={Boolean(errors.description)}
                    {...(errors.description && { helperText: errors.description.message })}
                    label={locale === 'ar' ? 'الوصف' : 'Description'}
                  />
                </Box>
              )}
            />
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
