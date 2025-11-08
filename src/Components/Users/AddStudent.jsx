import { yupResolver } from '@hookform/resolvers/yup'
import { Icon } from '@iconify/react'
import { LoadingButton } from '@mui/lab'
import {
  Box,
  Button,
  Chip,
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
import DatePicker from 'react-datepicker'
import DatePickerWrapper from 'src/@core/styles/libs/react-datepicker'
import { format } from 'date-fns'

import CustomTextField from 'src/@core/components/mui/text-field'
import * as yup from 'yup'
import { axiosPost, axiosGet, axiosDelete } from '../axiosCall'
import { toast } from 'react-toastify'
import { debounce } from 'lodash'
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import TableEdit from '../TableEdit/TableEdit'
import PhoneInput, { isPossiblePhoneNumber } from 'react-phone-number-input'
import Collapse from '@kunukn/react-collapse'
import country from 'src/_share/country.json'
import state from 'src/_share/state.json'
import city from 'src/_share/city.json'
import { arSA, enUS } from 'date-fns/locale'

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

export default function AddStudent({ open, setOpen, setRefresh }) {
  const { locale, messages } = useIntl()
  const [loadingBtn, setLoadingBtn] = useState(false)
  const phoneRef = useRef(null)
  const [active, setActive] = useState(false)

  //   Subject
  const [group, setGroup] = useState(null)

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
      headerName: locale === 'ar' ? 'الفصول' : 'Classes',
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
                            setResponsibilityFor(responsibility_for.filter((item, i) => i !== params.row.index))
                            setRefresh(prev => prev + 1)
                          }
                        })
                        .finally(() => {
                          toast.dismiss(loadingToast)
                        })
                    } else {
                      setResponsibilityFor(responsibility_for.filter((item, i) => i !== params.row.index))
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

  const getCountry = () => {
    return country
  }

  const getState = countryId => {
    return state.filter(el => el.country_id === countryId)
  }

  const getCity = stateId => {
    return city.filter(el => el.state_id === stateId)
  }

  const fetchDataGroup = useCallback(
    async (searchText, newInputValue) => {

      try {
        setLoadingSearchGroup(true)

        const response = await axiosGet(
          `structure/group/?search=${searchText ?? ''}${
            newInputValue ? `&year_stage__id=${newInputValue?.year_stage_info?.id}` : ''
          }`,
          locale
        )
        if (response.status) {
          const formattedOptions = response.results.map(item => ({
            id: item.id,
            label: item.name,
            year_stage_info: item.year_stage_info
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
    age: yup
      .date()
      .required(messages.required)
      .min(1, locale === 'ar' ? 'يجب ان يكون العمر اكثر من 1 سنه' : 'Age must be more than 1 year'),
    state: yup.object().required(messages.required),
    country: yup.object().required(messages.required),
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
      )
  })

  const schemaEdit = yup.object().shape({})

  const defaultValues = {
    first_name: '',
    second_name: '',
    email: '',
    phone: '',
    age: '',
    city: null,
    state: null,
    country: null,
    kind: 'student'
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
    resolver: yupResolver(typeof open === 'boolean' ? schema : schemaEdit),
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
      setValueWithTrigger('age', open.age)
      if (open.responsibility) {
        setResponsibilityFor(
          open.responsibility.map(item => ({
            group: { label: item.group_info.name, id: item.group_info.id },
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

    reset()
  }
  console.log(errors)

  const onSubmit = data => {
    setLoadingBtn(true)

    const sendData = {
      first_name: data.first_name,
      second_name: data.second_name,
      email: data.email,
      phone: data.phone,
      age: data.age ? format(data.age, 'yyyy-MM-dd') : null,
      kind: data.kind,
      address: JSON.stringify({
        country: data.country,
        state: data.state,
        city: data.city
      }),
      responsibility_for: responsibility_for.map(item => ({
        group: item.group.id,
        subject: null,
        id: item.id
      }))
    }
    console.log(sendData)
    if (typeof open !== 'boolean') {
      const sendDataEdit = sendData.responsibility_for
        .filter(item => !item.id)
        .map(item => ({
          user: open.id,
          group: item.group,
          subject: null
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

  const addStudent = () => {
    if (!group) {
      toast.error(locale === 'ar' ? 'يجب ان يكون هناك فصل' : 'There must be a class')

      return
    }
    const findIndex = responsibility_for.findIndex(item => item.group.id === group.id)
    if (findIndex !== -1) {
      toast.error(locale === 'ar' ? 'هذا الفصل موجود بالفعل' : 'This class already exists')

      return
    }
    setResponsibilityFor([...responsibility_for, { group: group }])
    toast.success(locale === 'ar' ? 'تم اضافه الفصل بنجاح' : 'Class added successfully')
    setGroup(null)
    setInputValueGroup('')
  }


  const localeMap = {
    en: enUS,
    ar: arSA
  }
  console.log(errors)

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
                  ? 'عرض تكليفات' + ' ' + open.first_name
                  : 'View Assignments' + ' ' + open.first_name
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
                </div>
                <div className='mt-4'></div>
                <div className='flex flex-col md:flex-row gap-4 w-full'>
                  <Controller
                    name='age'
                    control={control}
                    rules={{ required: true }}
                    render={({ field: { value, onChange } }) => (
                      <Box sx={{ position: 'relative', width: '100%' }}>
                        <DatePickerWrapper>
                          <DatePicker
                            selected={value}
                            onChange={date => onChange(date)}
                            timeInputLabel='Time:'
                            dateFormat={`MM/dd/yyyy`}
                            showMonthDropdown
                            showYearDropdown
                            locale={localeMap[locale]} 
                            showTimeInput={false}
                            customInput={
                              <CustomTextField
                                fullWidth
                                id='refer-name'
                                label={locale === 'ar' ? 'تاريخ الميلاد' : 'Date of Birth'}
                                error={Boolean(errors.age)}
                                {...(errors.age && { helperText: errors.age.message })}
                                InputProps={{
                                  endAdornment: <Icon icon='tabler:calendar' fontSize='1.8rem' />
                                }}
                              />
                            }
                          />
                        </DatePickerWrapper>
                      </Box>
                    )}
                  />

                  <Grid item xs={12} sm={6} className='w-full'>
                    <Controller
                      name='country'
                      control={control}
                      rules={{ required: true }}
                      render={({ field: { value, onChange } }) => (
                        <div className='mb-4'>
                          <CustomAutocomplete
                            value={value}
                            options={getCountry()}
                            onChange={(e, Data) => {
                              const selectedCountry = getCountry().find(country => country.id === Data?.id)
                              if (selectedCountry) {
                                setValue('country', {
                                  ...selectedCountry
                                })
                              } else {
                                setValue('country', null)
                              }
                              setValue('state', null)
                              setValue('city', null)
                              trigger('country')
                              trigger('state')
                              trigger('city')
                            }}
                            fullWidth
                            id='autocomplete-controlled'
                            getOptionLabel={option => (locale === 'ar' ? option.name_ar : option.name || '')}
                            renderOption={(props, option) => (
                              <Box component='li' {...props}>
                                {locale === 'ar' ? option.name_ar : option.name}
                              </Box>
                            )}
                            renderInput={(params, option) => {
                              return (
                                <CustomTextField
                                  error={Boolean(errors.country)}
                                  {...params}
                                  label={locale === 'ar' ? 'الدولة' : 'Country'}
                                  placeholder={locale === 'ar' ? 'اختر الدولة' : 'Select a country'}
                                />
                              )
                            }}
                          />
                          <Collapse
                            transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`}
                            isOpen={Boolean(errors?.country)}
                          >
                            <h2 className='helperText'>{errors?.country?.message}</h2>
                          </Collapse>
                        </div>
                      )}
                    />
                  </Grid>
                </div>
                <div className='mt-4'></div>
                <div className='flex flex-col md:flex-row gap-4 w-full'>
                  <Grid item xs={12} sm={6} className='w-full'>
                    <Controller
                      name='state'
                      control={control}
                      rules={{ required: true }}
                      render={({ field: { value, onChange } }) => (
                        <div className='mb-4'>
                          <CustomAutocomplete
                            value={value}
                            options={getState(getValues()?.country?.id)}
                            onChange={(e, Data) => {
                              const selectedState = getState(getValues()?.country?.id).find(
                                state => state.id === Data?.id
                              )
                              if (selectedState) {
                                setValue('state', { ...selectedState })
                              } else {
                                setValue('state', null)
                              }
                              setValue('city', null)
                              trigger('city')
                              trigger('state')
                            }}
                            id='autocomplete-controlled'
                            getOptionLabel={option => (locale === 'ar' ? option.name_ar : option.name || '')}
                            renderOption={(props, option) => (
                              <Box component='li' {...props}>
                                {locale === 'ar' ? option.name_ar : option.name}
                              </Box>
                            )}
                            renderInput={(params, option) => {
                              return (
                                <CustomTextField
                                  error={Boolean(errors.state)}
                                  {...params}
                                  label={locale === 'ar' ? 'المنطقة' : 'State'}
                                  placeholder={locale === 'ar' ? 'اختر المنطقة' : 'Select a state'}
                                />
                              )
                            }}
                          />
                          <Collapse
                            transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`}
                            isOpen={Boolean(errors?.state)}
                          >
                            <h2 className='helperText'>{errors?.state?.message}</h2>
                          </Collapse>
                        </div>
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} className='w-full'>
                    <Controller
                      name='city'
                      control={control}
                      rules={{ required: true }}
                      render={({ field: { value, onChange } }) => (
                        <div className='mb-4'>
                          <CustomAutocomplete
                            value={value}
                            options={getCity(getValues()?.state?.id)}
                            onChange={(e, Data) => {
                              const selectedCity = getCity(getValues()?.state?.id).find(City => City.id === Data?.id)
                              if (selectedCity) {
                                setValue('city', { ...selectedCity })
                              } else {
                                setValue('city', null)
                              }
                              trigger('city')
                            }}
                            id='autocomplete-controlled'
                            getOptionLabel={option => (locale === 'ar' ? option.name_ar : option.name || '')}
                            renderOption={(props, option) => (
                              <Box component='li' {...props}>
                                {locale === 'ar' ? option.name_ar : option.name}
                              </Box>
                            )}
                            renderInput={(params, option) => {
                              return (
                                <CustomTextField
                                  error={Boolean(errors.city)}
                                  {...params}
                                  label={locale === 'ar' ? 'المدينة' : 'City'}
                                  placeholder={locale === 'ar' ? 'اختر المدينة' : 'Select a city'}
                                />
                              )
                            }}
                          />
                          <Collapse
                            transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`}
                            isOpen={Boolean(errors?.city)}
                          >
                            <h2 className='helperText'>{errors?.city?.message}</h2>
                          </Collapse>
                        </div>
                      )}
                    />
                  </Grid>
                </div>
              </>
            )}

            <div style={{ backgroundColor: theme.palette.background.default }} className='w-full rounded-lg p-4 mt-4'>
              {locale === 'ar' ? (
                <div className='text-center text-lg font-bold mb-4'>
                  {open.type === 'view' ? 'عرض تكليفات' : 'اضافة تكليف المعلم'}
                </div>
              ) : (
                <div className='text-center text-lg font-bold mb-4'>
                  {open.type === 'view' ? 'View Classes' : 'Add Student Class'}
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
                      <div className='flex items-center gap-2'>
                        {option.label} <span>{'=>'}</span> <Chip label={option.year_stage_info.name} size='small' />
                      </div>
                    </li>
                  )}
                  renderInput={params => (
                    <CustomTextField
                      {...params}
                      fullWidth
                      label={locale === 'ar' ? 'الفصول' : 'Classes'}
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
                <div className='flex justify-center items-end'>
                  <Button onClick={addStudent} variant='contained' color='primary' className='w-full md:w-fit '>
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
          <Button variant='tonal' color='secondary' type='button' onClick={close}>
            {locale === 'ar' ? 'الغاء' : 'Cancel'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
