import { yupResolver } from '@hookform/resolvers/yup'
import { Icon } from '@iconify/react'
import { LoadingButton } from '@mui/lab'
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Tooltip,
  Typography
} from '@mui/material'
import { styled, useTheme } from '@mui/material/styles'
import { useCallback, useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useIntl } from 'react-intl'
import CustomTextField from 'src/@core/components/mui/text-field'
import * as yup from 'yup'
import { axiosDelete, axiosPatch } from '../axiosCall'
import { toast } from 'react-toastify'
import TableEdit from '../TableEdit/TableEdit'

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

export default function EditExpenses({ open, setOpen, setRefresh }) {
  const { locale, messages } = useIntl()
  const [loadingBtn, setLoadingBtn] = useState(false)
  const [additionalExpenses, setAdditionalExpenses] = useState([])
  const [value_expenses, setValue_expenses] = useState(0)
  const [additional_expenses, setAdditional_expenses] = useState('')
  const theme = useTheme()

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
      field: 'additional_expenses',
      headerName: locale === 'ar' ? 'المصاريف الإضافية' : 'Additional Expenses',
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
                {row.additional_expenses}
              </Typography>
            </Box>
          </Box>
        )
      }
    },
    {
      flex: 0.4,
      minWidth: 120,
      field: 'value',
      headerName: locale === 'ar' ? 'قيمة المصاريف' : 'Expenses Value',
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
                {row.value} {locale === 'ar' ? 'ج.م' : 'EGP'}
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
                      axiosDelete(`auth/cost-management/${params.row.id}/`, locale)
                        .then(res => {
                          if (res.status) {
                            toast.success(locale === 'ar' ? 'تم حذف المصاريف بنجاح' : 'Expenses deleted successfully')
                            setAdditionalExpenses(additionalExpenses.filter((item, i) => i !== params.row.index))
                            setRefresh(prev => prev + 1)
                          }
                        })
                        .finally(() => {
                          toast.dismiss(loadingToast)
                        })
                    } else {
                      setAdditionalExpenses(additionalExpenses.filter((item, i) => i !== params.row.index))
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

  const schema = yup.object().shape({
    payment_time: yup.string().required(messages.required).nullable(),
    payment_way: yup.string().required(messages.required).nullable(),
    cost: yup.number().required(messages.required).nullable(),
    note: yup.string()
  })

  const defaultValues = {
    payment_time: 'monthly',
    payment_way: 'cash',
    cost: 0,
    note: ''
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
      setValueWithTrigger('payment_way', open.payment_way ?? 'cash')
      setValueWithTrigger('payment_time', open.payment_time ?? 'monthly')
      setValueWithTrigger('note', open.note ?? '')
      const findCostWithDescriptionNull = open.cost_management_info?.find(item => item.description === null)
      setValueWithTrigger('cost', findCostWithDescriptionNull ? findCostWithDescriptionNull.cost : 0)

      const filteredCostManagementInfo = open.cost_management_info
        ?.filter(item => item.description !== null)
        .map(item => ({
          additional_expenses: item.description,
          value: item.cost,
          id: item.id
        }))
      setAdditionalExpenses(filteredCostManagementInfo)
    }
  }, [open, setValueWithTrigger])

  const close = () => {
    setOpen(false)
    setAdditionalExpenses([])
    setAdditional_expenses('')
    setValue_expenses(0)
    reset()
  }

  const onSubmit = data => {
    setLoadingBtn(true)

    const sendData = {
      payment_way: data.payment_way,
      payment_time: data.payment_time,
      note: data.note,
      cost_management: [
        {
          description: null,
          cost: data.cost,
          kind: 'positive'
        },
        ...additionalExpenses
          .filter(item => !item.id)
          .map(item => {
            return {
              description: item.additional_expenses,
              cost: item.value,
              kind: 'positive'
            }
          })
      ]
    }

    console.log(sendData)

    axiosPatch(`auth/users/${open.id}/`, locale, sendData)
      .then(res => {
        if (res.status) {
          toast.success(locale === 'ar' ? 'تم تعديل المصاريف بنجاح' : 'Expenses updated successfully')
          close()
          setRefresh(prev => prev + 1)
        }
      })
      .finally(() => {
        setLoadingBtn(false)
      })
  }

  const addAdditionalExpenses = () => {
    if (additional_expenses && value_expenses) {
      setAdditionalExpenses([
        ...additionalExpenses,
        {
          additional_expenses: additional_expenses,
          value: value_expenses?.[0] === '0' ? value_expenses.slice(1) : value_expenses
        }
      ])
      setAdditional_expenses('')
      setValue_expenses(0)
    } else {
      toast.error(
        locale === 'ar'
          ? 'يجب إدخال المصاريف الإضافية وقيمة المصاريف'
          : 'Please enter additional expenses and expenses value'
      )
    }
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
            {locale === 'ar' ? 'تعديل المصاريف' : 'Edit Expenses'} {locale === 'ar' ? 'المصاريف' : 'Expenses'} (
            {open?.expenses ?? 0} {locale === 'ar' ? 'ج.م' : 'EGP'})
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Grid sx={{ mb: 8 }}>
            <CustomCloseButton onClick={close}>
              <Icon icon='tabler:x' fontSize='1.25rem' />
            </CustomCloseButton>
          </Grid>
          <Box className='flex flex-col items-center'>
            <>
              <Controller
                name='cost'
                control={control}
                rules={{ required: true }}
                render={({ field: { value, onChange } }) => (
                  <Box sx={{ position: 'relative', width: '100%' }}>
                    <CustomTextField
                      fullWidth
                      value={+value}
                      type='text'
                      id='refer-name'
                      InputProps={{
                        endAdornment: <InputAdornment position='end'>{locale === 'ar' ? 'ج.م' : 'EGP'}</InputAdornment>
                      }}
                      onChange={e => {
                        const value = e.target.value.replace(/[^0-9]/g, '') || 0

                        onChange(+value) // Update value in the form state
                      }}
                      error={Boolean(errors.cost)}
                      {...(errors.cost && { helperText: errors.cost.message })}
                      label={locale === 'ar' ? 'المصاريف' : 'Expenses'}
                    />
                  </Box>
                )}
              />
              <div className='mt-4'></div>
              <div className='flex flex-col md:flex-row gap-4 w-full'>
                <Controller
                  name='payment_time'
                  control={control}
                  rules={{ required: true }}
                  render={({ field: { value, onChange } }) => (
                    <Box sx={{ position: 'relative', width: '100%' }}>
                      <CustomTextField
                        fullWidth
                        value={value}
                        type='text'
                        id='refer-name'
                        select
                        onChange={e => {
                          const value = e.target.value
                          onChange(value) // Update value in the form state
                        }}
                        error={Boolean(errors.payment_time)}
                        {...(errors.payment_time && { helperText: errors.payment_time.message })}
                        label={locale === 'ar' ? 'نوع الدفع' : 'Payment Type'}
                      >
                        <MenuItem value='monthly'>{locale === 'ar' ? 'شهري' : 'Monthly'}</MenuItem>
                        <MenuItem value='semester'>{locale === 'ar' ? 'فصل دراسي' : 'Semester'}</MenuItem>
                      </CustomTextField>
                    </Box>
                  )}
                />{' '}
                <Controller
                  name='payment_way'
                  control={control}
                  rules={{ required: true }}
                  render={({ field: { value, onChange } }) => (
                    <Box sx={{ position: 'relative', width: '100%' }}>
                      <CustomTextField
                        fullWidth
                        value={value}
                        type='text'
                        id='refer-name'
                        select
                        onChange={e => {
                          const value = e.target.value
                          onChange(value) // Update value in the form state
                        }}
                        error={Boolean(errors.payment_way)}
                        {...(errors.payment_way && { helperText: errors.payment_way.message })}
                        label={locale === 'ar' ? 'طريقة الدفع' : 'Payment Method'}
                      >
                        <MenuItem value='cash'>{locale === 'ar' ? 'نقدي' : 'Cash'}</MenuItem>
                        <MenuItem value='instapay'>{locale === 'ar' ? 'انستاباي' : 'Instapay'}</MenuItem>
                        <MenuItem value='mobile_wallet'>{locale === 'ar' ? 'محفظة موبايل' : 'Mobile Wallet'}</MenuItem>
                      </CustomTextField>
                    </Box>
                  )}
                />
              </div>
              <div className='mt-4 w-full'>
                <Controller
                  name='note'
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <CustomTextField
                      fullWidth
                      multiline
                      rows={4}
                      value={value}
                      onChange={e => onChange(e.target.value)}
                      label={locale === 'ar' ? 'ملاحظات' : 'Notes'}
                    />
                  )}
                />
              </div>
              <div style={{ backgroundColor: theme.palette.background.default }} className='w-full rounded-lg p-4 mt-4'>
                <div className='text-lg font-bold mb-4 text-center'>
                  {locale === 'ar' ? 'المصاريف الإضافية' : 'Additional Expenses'}
                </div>
                <div className='w-full flex flex-col md:flex-row gap-4  '>
                  <CustomTextField
                    fullWidth
                    value={additional_expenses}
                    onChange={e => setAdditional_expenses(e.target.value)}
                    label={locale === 'ar' ? 'المصاريف الإضافية' : 'Additional Expenses'}
                  />
                  <CustomTextField
                    fullWidth
                    type='number'
                    value={value_expenses}
                    onChange={e => {
                      const value = e.target.value.replace(/[^0-9]/g, '') || 0
                      setValue_expenses(value)
                    }}
                    label={locale === 'ar' ? 'قيمة المصاريف' : 'Expenses Value'}
                  />
                  <div className='flex justify-center items-end'>
                    <Button
                      onClick={addAdditionalExpenses}
                      variant='contained'
                      color='primary'
                      className='w-full md:w-fit '
                    >
                      {locale === 'ar' ? 'اضافة' : 'Add'}
                    </Button>
                  </div>
                </div>

                <div className='mt-4'>
                  <TableEdit
                    InvitationsColumns={editColumns}
                    data={additionalExpenses.map((ele, i) => {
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
            </>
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
            {typeof open !== 'boolean' ? (locale === 'ar' ? ' حفظ' : 'Save') : locale === 'ar' ? ' اضافة' : 'Add'}
          </LoadingButton>
          <Button variant='tonal' color='secondary' onClick={close}>
            {locale === 'ar' ? 'الغاء' : 'Cancel'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
