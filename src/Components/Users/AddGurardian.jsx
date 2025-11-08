import { yupResolver } from '@hookform/resolvers/yup'
import { Icon } from '@iconify/react'
import { LoadingButton } from '@mui/lab'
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
  Tooltip,
  Typography
} from '@mui/material'
import { styled, useTheme } from '@mui/material/styles'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useIntl } from 'react-intl'
import CustomTextField from 'src/@core/components/mui/text-field'
import * as yup from 'yup'
import { axiosPost, axiosGet, axiosDelete } from '../axiosCall'
import { toast } from 'react-toastify'
import { debounce } from 'lodash'
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import TableEdit from '../TableEdit/TableEdit'
import PhoneInput, { isPossiblePhoneNumber } from 'react-phone-number-input'
import Collapse from '@kunukn/react-collapse'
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

export default function AddGuardian({ open, setOpen, setRefresh }) {
  const { locale, messages } = useIntl()
  const [loadingBtn, setLoadingBtn] = useState(false)
  const phoneRef = useRef(null)
  const phoneRef2 = useRef(null)
  const [active, setActive] = useState(false)
  const [active2, setActive2] = useState(false)

  //   Subject
  const [group, setGroup] = useState(null)
  const [kinship, setKinship] = useState('')

  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 10
  })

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
      flex: 0.4,
      minWidth: 120,
      field: 'class',
      headerName: locale === 'ar' ? 'الطالب' : 'Student',
      renderCell: params => {
        const { row } = params

        return (
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Box sx={{ display: 'flex', alignItems: 'flex-start', flexDirection: 'column' }}>
              <div className='flex || items-center || gap-2'>
                <div className=''>
                  <ImageLoad
                    src={row.image}
                    notFound={row.image ? false : true}
                    alt={row.name}
                    stop={row.image ? false : true}
                    className='!w-[50px] !h-[50px] object-cover rounded-full'
                  />
                </div>
                <div className=''>
                  <div className='capitalize'>{row.group.label}</div>
                  <div className=''>{row.group.email}</div>
                </div>
              </div>
            </Box>
          </Box>
        )
      }
    },
    {
      flex: 0.4,
      minWidth: 120,
      field: 'kinship',
      headerName: locale === 'ar' ? 'صلة القرابة' : 'Kinship',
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
                <div className='flex || items-center || gap-1'>{row.group.label}</div>
              </Typography>
            </Box>
          </Box>
        )
      }
    },

    {
      flex: 0.1,
      minWidth: 50,
      field: 'action',
      sortable: false,
      headerName: messages.actions,
      renderCell: params => (
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Tooltip title={locale === 'ar' ? 'حذف' : 'Delete'}>
            <IconButton
              size='medium'
              onClick={e => {
                toast.info(locale === 'ar' ? 'هل أنت متأكد ؟' : 'Are you sure you want to delete this item?', {
                  position: 'bottom-right',
                  autoClose: 4000,
                  hideProgressBar: false,
                  closeOnClick: true,
                  pauseOnHover: true,
                  draggable: true,
                  progress: undefined,
                  theme: 'colored',
                  icon: <Icon icon='tabler:trash' />,
                  iconColor: 'red',
                  iconSize: 20,
                  iconPosition: 'left',
                  onClick: () => {
                    if (params.row.id) {
                      const loadingToast = toast.loading(
                        locale === 'ar' ? 'جاري حذف التكليف...' : 'Deleting teacher assignment...'
                      )
                      axiosDelete(`structure/responsibility/${params.row.id}/`, locale)
                        .then(res => {
                          if (res.status) {
                            toast.success(
                              locale === 'ar' ? 'تم حذف التكليف بنجاح' : 'Teacher assignment deleted successfully'
                            )
                            setResponsibilityFor(responsibility_for.filter(item => item.id !== params.row.id))
                            setRefresh(prev => prev + 1)
                          }
                        })
                        .finally(() => {
                          toast.dismiss(loadingToast)
                        })
                    } else {
                      setResponsibilityFor(responsibility_for.filter(item => item.id !== params.row.id))
                    }
                  }
                })
              }}
            >
              <Icon icon='tabler:trash' />
            </IconButton>
          </Tooltip>
        </Box>
      )
    }
  ]

  const editColumns = InvitationsColumns

  //   group
  const [openGroup, setOpenGroup] = useState(false)
  const [inputValueGroup, setInputValueGroup] = useState('')
  const [optionsGroup, setOptionsGroup] = useState([])
  const [loadingSearchGroup, setLoadingSearchGroup] = useState(false)
  const [responsibility_for, setResponsibilityFor] = useState([])

  const fetchDataGroup = useCallback(
    async (searchText, newInputValue) => {

      try {
        setLoadingSearchGroup(true)

        const response = await axiosGet(
          `auth/users/?page=1&page_limit=${15}&search=${searchText ?? ''}&kind=student`,
          locale
        )
        if (response.status) {
          const formattedOptions = response.results.map(item => ({
            id: item.id,
            label: item.first_name + ' ' + item.second_name,
            email: item.email,
            image: item.image
          }))

          setOptionsGroup(formattedOptions)
        }
      } finally {
        setLoadingSearchGroup(false)
      }
    },
    [locale]
  )

  const debouncedFetchGroup = useMemo(() => debounce(fetchDataGroup, 500), [fetchDataGroup])
  useEffect(() => {
    if (open) {
      debouncedFetchGroup(inputValueGroup ?? ' ')
    }
  }, [inputValueGroup, debouncedFetchGroup, open])

  const schema = yup.object().shape({
    first_name: yup
      .string()
      .required(messages.required)
      .min(3, locale === 'ar' ? 'يجب ان يكون الاسم اكثر من 3 احرف' : 'Name must be more than 3 characters'),
    second_name: yup
      .string()
      .required(messages.required)
      .min(3, locale === 'ar' ? 'يجب ان يكون الاسم اكثر من 3 احرف' : 'Name must be more than 3 characters'),
    email: yup
      .string()
      .required(messages.required)
      .email(locale === 'ar' ? 'يجب ان يكون الايميل صالح' : 'Email must be valid'),
    phone: yup
      .string()
      .required(messages.required)
      .test(
        'is-possible-phone-number',
        locale === 'ar' ? 'يجب ان يكون رقم الهاتف صالح' : 'Please enter a valid phone number',
        value => {
          if (value) {
            return isPossiblePhoneNumber(value)
          }

          return true
        }
      ),
    whatsapp_phone: yup
      .string()
      .required(messages.required)
      .test(
        'is-possible-phone-number',
        locale === 'ar' ? 'يجب ان يكون رقم الهاتف صالح' : 'Please enter a valid phone number',
        value => {
          if (value) {
            return isPossiblePhoneNumber(value)
          }

          return true
        }
      )
  })

  const defaultValues = {
    first_name: '',
    second_name: '',
    email: '',
    phone: '',
    whatsapp_phone: '',
    kind: 'guardian'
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
      setValueWithTrigger('first_name', open.first_name)
      setValueWithTrigger('second_name', open.second_name)
      setValueWithTrigger('email', open.email)
      setValueWithTrigger('phone', open.phone)
      setValueWithTrigger('whatsapp_phone', open.whatsapp_phone)
      if (open.guardian_info) {
        setResponsibilityFor(
          open.guardian_info.map(item => ({
            group: {
              label: item.child_info.first_name + ' ' + item.child_info.second_name,
              id: item.child_info.id,
              email: item.child_info.email,
              image: item.child_info.image
            },
            kinship: item.kinship,
            id: item.id
          }))
        )
      }
    }
  }, [open, setValueWithTrigger])

  const close = () => {
    setOpen(false)
    setResponsibilityFor([])
    setGroup(null)
    setInputValueGroup('')
    setOptionsGroup([])
    setKinship('')

    reset()
  }

  const onSubmit = data => {
    // setLoadingBtn(true)

    const sendData = {
      first_name: data.first_name,
      second_name: data.second_name,
      email: data.email,
      phone: data.phone,
      whatsapp_phone: data.whatsapp_phone,
      kind: data.kind,
      guardian: responsibility_for.map(item => ({
        child_id: item.group.id,
        kinship: item.kinship,
        id: item.id
      }))
    }

    if (typeof open !== 'boolean') {
      const sendDataEdit = sendData.guardian
        .filter(item => !item.id)
        .map(item => ({
          user: open.id,
          child_id: item.child_id,
          kinship: item.kinship
        }))
      axiosPost(`structure/responsibility/`, locale, sendDataEdit)
        .then(res => {
          if (res.status) {
            toast.success(locale === 'ar' ? 'تم تعديل الفصول بنجاح' : 'Classes updated successfully')
            close()
            setRefresh(prev => prev + 1)
          }
        })
        .finally(() => {
          setLoadingBtn(false)
        })
    } else {
      axiosPost('auth/register/', locale, sendData)
        .then(res => {
          if (res.status) {
            toast.success(locale === 'ar' ? 'تم اضافة الطالب بنجاح' : 'Student added successfully')
            close()
            setRefresh(prev => prev + 1)
          }
        })
        .finally(() => {
          setLoadingBtn(false)
        })
    }
  }

  const theme = useTheme()

  const addGuardian = () => {
    if (!group || !kinship) {
      toast.error(locale === 'ar' ? 'يجب ان يكون هناك طالب و صلة القرابة' : 'There must be a student and kinship')

      return
    }
    const findIndex = responsibility_for.findIndex(item => item.group.id === group.id && item.kinship === kinship)
    if (findIndex !== -1) {
      toast.error(locale === 'ar' ? 'هذا الطالب موجود بالفعل' : 'This student already exists')

      return
    }
    setResponsibilityFor([...responsibility_for, { group: group, kinship: kinship }])
    toast.success(locale === 'ar' ? 'تم اضافه الطالب بنجاح' : 'Student added successfully')
    setGroup(null)
    setInputValueGroup('')
    setKinship('')
  }

  return (
    <Dialog
      sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
      fullWidth
      maxWidth='lg'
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
          <Typography variant='h3' className='capitalize' sx={{ mb: 2 }}>
            {typeof open !== 'boolean'
              ? open.type === 'view'
                ? locale === 'ar'
                  ? 'عرض الطلاب' + ' ' + open.first_name
                  : 'View Students' + ' ' + open.first_name
                : locale === 'ar'
                ? 'تعديل' + ' ' + open.first_name
                : 'Edit' + ' ' + open.first_name
              : locale === 'ar'
              ? 'اضافة طالب'
              : 'Add Student'}
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Grid sx={{ mb: 8 }}>
            <CustomCloseButton onClick={close}>
              <Icon icon='tabler:x' fontSize='1.25rem' />
            </CustomCloseButton>
          </Grid>
          <Box className='flex flex-col items-center'>
            {open.type !== 'view' && (
              <>
                <div className='flex flex-col md:flex-row gap-4 w-full'>
                  <Controller
                    name='first_name'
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
                          error={Boolean(errors.first_name)}
                          {...(errors.first_name && { helperText: errors.first_name.message })}
                          label={locale === 'ar' ? 'الاسم الاول' : 'First Name'}
                        />
                      </Box>
                    )}
                  />
                  <Controller
                    name='second_name'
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
                          error={Boolean(errors.second_name)}
                          {...(errors.second_name && { helperText: errors.second_name.message })}
                          label={locale === 'ar' ? 'الاسم الثاني' : 'Second Name'}
                        />
                      </Box>
                    )}
                  />
                </div>

                <div className='mt-4'></div>
                <div className='flex flex-col md:flex-row gap-4 w-full'>
                  <Controller
                    name='phone'
                    control={control}
                    rules={{ required: true }}
                    render={({ field: { value, onChange } }) => (
                      <div
                        onFocus={e => {
                          phoneRef.current.focus()
                          setActive(true)
                        }}
                        onBlur={() => {
                          setActive(false)
                        }}
                        className='w-full'
                      >
                        <label className='w-full PhoneLabel'>{messages.phoneNumber}</label>
                        <div style={{ display: 'flex' }} className='w-full'>
                          <PhoneInput
                            style={{
                              border: value === undefined && '1px solid #00cfe8'
                            }}
                            ref={phoneRef}
                            defaultCountry={'EG'}
                            className={`phoneNumber ${Boolean(errors?.phone) ? 'error' : ''} ${active ? 'main' : ''} ${
                              value === undefined ? 'error' : ''
                            } `}
                            placeholder='123-456-7890'
                            value={value}
                            onChange={onChange}
                          />
                        </div>
                        <Collapse
                          transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`}
                          isOpen={Boolean(errors?.phone)}
                        >
                          <h2 className='helperText homeHelper'>{errors?.phone?.message}</h2>
                        </Collapse>
                      </div>
                    )}
                  />
                  <Controller
                    name='whatsapp_phone'
                    control={control}
                    rules={{ required: true }}
                    render={({ field: { value, onChange } }) => (
                      <div
                        onFocus={e => {
                          phoneRef2.current.focus()
                          setActive2(true)
                        }}
                        onBlur={() => {
                          setActive2(false)
                        }}
                        className='w-full'
                      >
                        <label className='w-full PhoneLabel'>
                          {locale === 'ar' ? 'رقم الواتساب' : 'Whatsapp Number'}
                        </label>
                        <div style={{ display: 'flex' }} className='w-full'>
                          <PhoneInput
                            style={{
                              border: value === undefined && '1px solid #00cfe8'
                            }}
                            ref={phoneRef2}
                            defaultCountry={'EG'}
                            className={`phoneNumber ${Boolean(errors?.whatsapp_phone) ? 'error' : ''} ${
                              active2 ? 'main' : ''
                            } ${value === undefined ? 'error' : ''} `}
                            placeholder='123-456-7890'
                            value={value}
                            onChange={onChange}
                          />
                        </div>
                        <Collapse
                          transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`}
                          isOpen={Boolean(errors?.whatsapp_phone)}
                        >
                          <h2 className='helperText homeHelper'>{errors?.whatsapp_phone?.message}</h2>
                        </Collapse>
                      </div>
                    )}
                  />
                </div>
                <div className='mt-4'></div>
                <Controller
                  name='email'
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
                        error={Boolean(errors.email)}
                        {...(errors.email && { helperText: errors.email.message })}
                        label={locale === 'ar' ? 'الايميل' : 'Email'}
                      />
                    </Box>
                  )}
                />
              </>
            )}

            <div style={{ backgroundColor: theme.palette.background.default }} className='w-full rounded-lg p-4 mt-4'>
              {locale === 'ar' ? (
                <div className='text-center text-lg font-bold mb-4'>
                  {open.type === 'view' ? 'عرض الطلاب' : 'اضافة طالب'}
                </div>
              ) : (
                <div className='text-center text-lg font-bold mb-4'>
                  {open.type === 'view' ? 'View Students' : 'Add Student'}
                </div>
              )}
              <div className='w-full flex flex-col md:flex-row gap-4  '>
                <CustomAutocomplete
                  value={group}
                  onChange={(_, newValue) => {
                    setGroup(newValue)
                  }}
                  fullWidth
                  open={openGroup}
                  onOpen={() => setOpenGroup(true)}
                  onClose={() => setOpenGroup(false)}
                  options={optionsGroup}
                  loading={loadingSearchGroup}
                  inputValue={inputValueGroup}
                  onInputChange={(_, newInputValue) => {
                    setInputValueGroup(newInputValue)
                  }}
                  renderOption={(props, option) => (
                    <li {...props}>
                      <div className='flex  gap-2 items-center  border border-main-color border-dashed rounded-lg w-full p-2 '>
                        <div className=''>
                          <ImageLoad
                            src={option.image}
                            notFound={option.image ? false : true}
                            alt={option.label}
                            stop={option.image ? false : true}
                            className='!w-[30px] !h-[30px] object-cover rounded-full'
                          />
                        </div>
                        <div className='flex flex-col gap-2'>
                          <div className='flex items-center gap-2'>
                            {locale === 'ar' ? 'الاسم' : 'Name'} : {option.label}
                          </div>
                          <div className='flex items-center gap-2'>
                            {locale === 'ar' ? 'الايميل' : 'Email'} : {option.email}
                          </div>
                        </div>
                      </div>
                    </li>
                  )}
                  renderInput={params => (
                    <CustomTextField
                      {...params}
                      fullWidth
                      label={locale === 'ar' ? 'الطالب' : 'Student'}
                      error={Boolean(errors.group)}
                      {...(errors.group && { helperText: errors.group.message })}
                      variant='outlined'
                      InputProps={{
                        ...params.InputProps,
                        endAdornment: (
                          <>
                            {loadingSearchGroup ? <CircularProgress color='inherit' size={20} /> : null}
                            {params.InputProps.endAdornment}
                          </>
                        )
                      }}
                    />
                  )}
                />
                <div className='w-full'>
                  <CustomTextField
                    fullWidth
                    value={kinship}
                    onChange={e => {
                      setKinship(e.target.value) // Update value in the form state
                    }}
                    label={locale === 'ar' ? 'صلة القرابة' : 'Kinship'}
                  />
                </div>
                <div className='flex justify-center items-end'>
                  <Button onClick={addGuardian} variant='contained' color='primary' className='w-full md:w-fit '>
                    {locale === 'ar' ? 'اضافة' : 'Add'}
                  </Button>
                </div>
              </div>

              <div className='mt-4'>
                <TableEdit
                  InvitationsColumns={editColumns}
                  data={responsibility_for.map((ele, i) => {
                    const fData = { ...ele }
                    fData.index = i

                    return fData
                  })}
                  getRowId={row => row.index}
                  locale={locale}
                  noRow={locale === 'ar' ? 'لا يوجد' : 'Not Found'}
                  paginationModel={paginationModel}
                  setPaginationModel={setPaginationModel}
                />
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
