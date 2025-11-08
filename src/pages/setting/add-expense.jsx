import { yupResolver } from '@hookform/resolvers/yup'
import { Icon } from '@iconify/react'
import {
  Avatar,
  Button,
  Card,
  CardContent,
  CircularProgress,
  FormControlLabel,
  IconButton,
  MenuItem,
  Paper,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography
} from '@mui/material'
import { Box } from '@mui/system'
import { debounce } from 'lodash'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useIntl } from 'react-intl'
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import CustomTextField from 'src/@core/components/mui/text-field'
import DatePickerWrapper from 'src/@core/styles/libs/react-datepicker'
import { axiosGet, axiosPost } from 'src/Components/axiosCall'
import * as yup from 'yup'
import DatePicker from 'react-datepicker'
import { arSA, enUS } from 'date-fns/locale'
import AddSalesperson from 'src/Components/AddSafeModal'
import toast from 'react-hot-toast'
import { LoadingButton } from '@mui/lab'
import { format } from 'date-fns'
import { useRouter } from 'next/router'

const localeMap = {
  en: enUS,
  ar: arSA
}

function Expense() {
  const { locale, messages } = useIntl()
  const { push } = useRouter()

  const schema = yup.object().shape({
    title: yup.string().required(messages.required),
    safe: yup.object().required(messages.required).nullable(),
    repeated_every: yup.string().required(messages.required),
    items: yup.array().min(1, messages.required),
    start_from: yup.date().required(messages.required),
    end_to: yup
      .date()
      .transform((value, originalValue) => {
        return originalValue === '' ? null : value
      })
      .nullable(),
    payment_terms: yup.string().required(messages.required)
  })

  const defaultValues = {
    title: '',
    safe: '',
    repeated_every: '',
    items: [],
    payment_terms: '',
    notes: '',
    start_from: null,
    end_to: null
  }

  const {
    control,
    setError,
    handleSubmit,
    getValues,
    setValue,
    reset,
    trigger,
    formState: { errors },
    watch
  } = useForm({
    defaultValues,
    mode: 'onChange',
    resolver: yupResolver(schema)
  })

  const [loading, setLoading] = useState(false)
  const [safe, setSafe] = useState([])
  const [inputValueSafe, setInputValueSafe] = useState('')
  const [loadingSearchSafe, setLoadingSearchSafe] = useState(false)
  const [openSafe, setOpenSafe] = useState(false)
  const [loadingBtn, setLoadingBtn] = useState(false)

  const fetchDataSafe = useCallback(
    async searchText => {
      try {
        setLoadingSearchSafe(true)
        const response = await axiosGet(`structure/safes/?search=${searchText}`, locale)
        if (response.status) {
          const formattedOptions = response.results.map(item => ({
            id: item.id,
            label: item.name
          }))
          setSafe(formattedOptions)
        }
      } finally {
        setLoadingSearchSafe(false)
      }
    },
    [locale]
  )

  const debouncedFetchSafe = useMemo(() => debounce(fetchDataSafe, 100), [fetchDataSafe])

  const safeValue = watch('safe')?.label ?? ''

  useEffect(() => {
    debouncedFetchSafe(safeValue)
  }, [debouncedFetchSafe, safeValue])

  const [openAddNewSafe, setOpenAddNewSafe] = useState(false)

  const handleAddNewSafe = () => {
    setOpenAddNewSafe(true)
  }

  const items = watch('items')

  const handleAddRow = () => {
    setValue('items', [...items, { item: '', amount: '' }])
  }

  const handleDeleteRow = index => {
    setLoading(true)
    setValue(
      'items',
      items.filter((_, i) => i !== index)
    )
    setTimeout(() => {
      setLoading(false)
    }, 300)
  }

  const handleChange = (index, field, value) => {
    const newItems = [...items]
    newItems[index][field] = value
    setValue('items', newItems)
  }

  const reloadSafe = () => {
    debouncedFetchSafe(safeValue)
  }

  const onSubmit = data => {
    const payload = {
      ...data,
      safe: data.safe?.id,
      start_from: format(data.start_from, 'yyyy-MM-dd'),
      end_to: data.end_to ? format(data.end_to, 'yyyy-MM-dd') : null,
      items: data.items.map(item => ({
        title: item.item,
        price: item.amount
      }))
    }
    setLoadingBtn(true)
    axiosPost(`structure/fees/`, locale, payload)
      .then(res => {
        if (res.status) {
          reset()
          setDisableEndTo(false)
          setLoading(true)
          setTimeout(() => {
            setLoading(false)
          }, 300)
          toast.success(locale === 'ar' ? 'تم إنشاء المصروف بنجاح' : 'Expense created successfully')
          push(`/${locale}/setting/expense`)
        }
      })
      .finally(() => {
        setLoadingBtn(false)
      })
  }
  const [disableEndTo, setDisableEndTo] = useState(false)

  return (
    <div>
      <AddSalesperson open={openAddNewSafe} setOpen={setOpenAddNewSafe} setRefresh={reloadSafe} />
      <Card className='w-[100%]  mb-5 py-4 '>
        <CardContent
          className='flex flex-col gap-4 justify-between items-center h-full sm:flex-row'
          sx={{
            display: 'flex',
            textAlign: 'center',
            alignItems: 'center',
            justifyContent: 'space-between',
            py: '0 !important'
          }}
        >
          <div className='flex gap-2 justify-center items-center'>
            <Typography variant='h5' sx={{ color: 'primary.main', fontWeight: 'bold' }}>
              {locale === 'ar' ? 'إضافة مصروف' : 'Add Expense'}
            </Typography>
          </div>
        </CardContent>
      </Card>

      <Box sx={{ mb: 4 }}>
        <Card className='flex gap-3 flex-wrap md:px-[36px] px-0' sx={{ mb: 6, width: '100%', py: '3.5rem' }}>
          <form noValidate autoComplete='off' className='w-full' onSubmit={handleSubmit(onSubmit)}>
            <div className='w-full'>
              <Controller
                name='title'
                control={control}
                render={({ field: { value, onChange } }) => (
                  <CustomTextField
                    fullWidth
                    value={value}
                    onChange={onChange}
                    label={locale === 'ar' ? 'العنوان' : 'Title'}
                    error={Boolean(errors.title)}
                    {...(errors.title && { helperText: errors.title.message })}
                  />
                )}
              />
            </div>
            <div className='grid grid-cols-1 gap-4 mt-4 md:grid-cols-2'>
              <div className='w-full'>
                <Controller
                  name='repeated_every'
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <CustomTextField
                      fullWidth
                      value={value}
                      select
                      onChange={onChange}
                      label={locale === 'ar' ? 'تكرار المصروف كل' : 'Repeated Every'}
                    >
                      <MenuItem value='7'>{locale === 'ar' ? 'اسبوعي' : 'Weekly'}</MenuItem>
                      <MenuItem value='30'>{locale === 'ar' ? 'شهري' : 'Monthly'}</MenuItem>
                      <MenuItem value='60'>{locale === 'ar' ? 'شهري' : '2 months'}</MenuItem>
                      <MenuItem value='90'>{locale === 'ar' ? 'شهري' : '3 months'}</MenuItem>
                      <MenuItem value='180'>{locale === 'ar' ? 'شهري' : '6 months'}</MenuItem>
                      <MenuItem value='360'>{locale === 'ar' ? 'شهري' : '12 months'}</MenuItem>
                    </CustomTextField>
                  )}
                />
              </div>
            </div>
            <div className='mt-4 w-full'>
              <div className='flex flex-col gap-4 md:flex-row'>
                <Controller
                  name='start_from'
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
                              label={locale === 'ar' ? 'بدء المصروف من' : 'Start From'}
                              error={Boolean(errors.start_from)}
                              {...(errors.start_from && { helperText: errors.start_from.message })}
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
                <div className='flex gap-2 items-end w-full'>
                  <Controller
                    name='end_to'
                    control={control}
                    rules={{ required: true }}
                    render={({ field: { value, onChange } }) => (
                      <Box sx={{ position: 'relative', width: '100%' }}>
                        <DatePickerWrapper>
                          <DatePicker
                            disabled={disableEndTo}
                            selected={value}
                            onChange={date => onChange(date)}
                            timeInputLabel='Time:'
                            dateFormat={`MM/dd/yyyy`}
                            minDate={watch('start_from')}
                            showMonthDropdown
                            showYearDropdown
                            locale={localeMap[locale]}
                            showTimeInput={false}
                            customInput={
                              <CustomTextField
                                fullWidth
                                id='refer-name'
                                label={locale === 'ar' ? 'نهاية المصروف' : 'End To'}
                                error={Boolean(errors.end_to)}
                                {...(errors.end_to && { helperText: errors.end_to.message })}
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
                  <FormControlLabel
                    className='no-wrap text-nowrap'
                    onChange={e => {
                      setDisableEndTo(e.target.checked)
                      setValue('end_to', '')
                    }}
                    control={<Switch color='primary' />}
                    label={locale === 'ar' ? 'لا ينتهي' : 'Never expires'}
                  />
                </div>
              </div>
            </div>
            <div className='grid grid-cols-1 gap-4 mt-4 md:grid-cols-2'>
              <div className='w-full'>
                <Controller
                  name='payment_terms'
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <CustomTextField
                      fullWidth
                      value={value}
                      select
                      onChange={onChange}
                      label={locale === 'ar' ? 'موعد الدفع' : 'Payment Terms'}
                    >
                      <MenuItem value='due_on_receipt'>
                        {locale === 'ar' ? 'بعد انشاء المصروف' : 'Due on receipt'}
                      </MenuItem>
                      <MenuItem value='due_end_of_month'>
                        {locale === 'ar' ? 'بعد نهاية الشهر' : 'Due end of month'}
                      </MenuItem>
                      <MenuItem value='due_end_of_next_month'>
                        {locale === 'ar' ? 'بعد نهاية الشهر القادم' : 'Due end of next month'}
                      </MenuItem>
                    </CustomTextField>
                  )}
                />
              </div>
            </div>
            <div className='mt-4 w-full'>
              <Controller
                name='safe'
                control={control}
                render={({ field: { value, onChange } }) => {
                  const ADD_NEW_OPTION = { label: locale === 'ar' ? 'إضافة جديد' : 'Add New', isAddNew: true }
                  const optionsWithAddNew = [...safe, ADD_NEW_OPTION]

                  return (
                    <CustomAutocomplete
                      value={value}
                      onChange={(_, newValue) => {
                        if (newValue?.isAddNew) {
                          handleAddNewSafe()
                        } else {
                          onChange(newValue)
                        }
                      }}
                      open={openSafe}
                      onOpen={() => setOpenSafe(true)}
                      onClose={() => setOpenSafe(false)}
                      options={optionsWithAddNew}
                      loading={loadingSearchSafe}
                      inputValue={inputValueSafe}
                      onInputChange={(_, newInputValue) => {
                        if (newInputValue === 'Add New' || newInputValue === 'إضافة جديد') {
                          return
                        }
                        setInputValueSafe(newInputValue)
                        debouncedFetchSafe(newInputValue)
                      }}
                      getOptionLabel={option => option.label || ''}
                      renderOption={(props, option) => {
                        if (option.isAddNew) {
                          return (
                            <li className='hover:!bg-none' {...props}>
                              <div className='flex gap-2 justify-center items-center w-full'>
                                <Button variant='contained' color='primary' size='small'>
                                  <Icon icon='tabler:plus' fontSize='1.8rem' />{' '}
                                  {locale === 'ar' ? 'إضافة خزنة' : 'Add New'}
                                </Button>
                              </div>
                            </li>
                          )
                        }

                        return <li {...props}>{option.label}</li>
                      }}
                      renderInput={params => (
                        <CustomTextField
                          {...params}
                          label={locale === 'ar' ? 'الخزنة' : 'Salesperson'}
                          variant='outlined'
                          InputProps={{
                            ...params.InputProps,
                            endAdornment: (
                              <>
                                {loadingSearchSafe ? <CircularProgress color='inherit' size={20} /> : null}
                                {params.InputProps.endAdornment}
                              </>
                            )
                          }}
                        />
                      )}
                    />
                  )
                }}
              />
            </div>
            <div className='mt-4 w-full'>
              <Controller
                name='notes'
                control={control}
                render={({ field: { value, onChange } }) => (
                  <CustomTextField
                    fullWidth
                    multiline
                    rows={4}
                    value={value}
                    onChange={onChange}
                    label={locale === 'ar' ? 'ملاحظات' : 'Notes'}
                  />
                )}
              />
            </div>
            <div className='mt-10 w-full'>
              <div className='flex justify-end'>
                <Button variant='contained' color='primary' onClick={handleAddRow}>
                  {locale === 'ar' ? 'إضافة سطر جديد' : 'Add New Item'}
                </Button>
              </div>
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Item Details</TableCell>
                      <TableCell>Amount</TableCell>
                      <TableCell align='center'>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  {loading ? (
                    <TableBody>
                      <TableRow>
                        <TableCell colSpan={3} align='center'>
                          <div className='flex justify-center w-full  items-center min-h-[200px]'>
                            <CircularProgress size={30} />
                          </div>
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  ) : (
                    <TableBody>
                      {items.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={3} align='center'>
                            <div className='flex justify-center w-full  items-center min-h-[200px]'>
                              <Typography variant='h6'>{locale === 'ar' ? 'لا يوجد عناصر' : 'No items'}</Typography>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                      {items.map((row, index) => (
                        <TableRow key={index}>
                          <TableCell>
                            <CustomTextField
                              fullWidth
                              defaultValue={row.item}
                              onBlur={e => handleChange(index, 'item', e.target.value)}
                              placeholder='Enter item details'
                            />
                          </TableCell>
                          <TableCell>
                            <CustomTextField
                              fullWidth
                              type='number'
                              defaultValue={row.amount}
                              onBlur={e => handleChange(index, 'amount', e.target.value)}
                              placeholder='Enter amount'
                            />
                          </TableCell>
                          <TableCell align='center'>
                            <IconButton color='error' size='small' onClick={() => handleDeleteRow(index)}>
                              <Icon icon='tabler:trash' fontSize='1.4rem' />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  )}
                </Table>
              </TableContainer>
              <div className='flex justify-end mt-4'>
                <Typography variant='h6'>
                  <span className='font-bold text-main-color'>
                    {locale === 'ar' ? 'إجمالي المبلغ' : 'Total Amount'}
                  </span>{' '}
                  : {+items?.reduce((acc, row) => acc + +row.amount, 0).toFixed(2)}
                </Typography>
              </div>
            </div>
            <div className='flex gap-4 justify-end mt-4'>
              <LoadingButton variant='contained' color='primary' type='submit' loading={loadingBtn}>
                {locale === 'ar' ? 'إنشاء المصروف' : 'Create Expense'}
              </LoadingButton>
            </div>
          </form>
        </Card>
      </Box>
    </div>
  )
}

export default Expense

