import { yupResolver } from '@hookform/resolvers/yup'
import { Icon } from '@iconify/react'
import { LoadingButton } from '@mui/lab'
import {
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  FormGroup,
  Grid,
  IconButton,
  MenuItem,
  Typography
} from '@mui/material'
import { styled } from '@mui/material/styles'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useIntl } from 'react-intl'
import * as yup from 'yup'
import { axiosGet, axiosPatch, axiosPost } from '../axiosCall'
import { toast } from 'react-toastify'
import CustomTextField from 'src/@core/components/mui/text-field'
import Collapse from '@kunukn/react-collapse'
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

export default function AddReport({ open, setOpen, setRefresh }) {
  const { locale, messages } = useIntl()
  const [loadingBtn, setLoadingBtn] = useState(false)
  const [optionsGroup, setOptionsGroup] = useState([])
  const [loadingSearchGroup, setLoadingSearchGroup] = useState(false)
  const [inputValueGroup, setInputValueGroup] = useState('')
  const [student, setStudent] = useState(null)
  const [openStudent, setOpenStudent] = useState(false)

  const fetchDataGroup = useCallback(
    async searchText => {
      try {
        setLoadingSearchGroup(true)
        const response = await axiosGet(`auth/users/?kind=student&kind=teacher&search=${searchText ?? ''}`, locale)
        if (response.status) {
          const formattedOptions = response.results.map(item => ({
            id: item.id,
            label: item.first_name + ' ' + item.second_name,
            email: item.email,
            kind: item.kind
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

  const schema = yup.object().shape({
    amount: yup.number().required(messages.required).nullable(),
    description: yup.string().required(messages.required).nullable(),
    student: yup.boolean(),
    type: yup.string().required(messages.required).nullable()
  })

  const defaultValues = {
    amount: 0,
    description: '',
    student: false,
    type: 'positive'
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

  useEffect(() => {
    if (open && watch('student')) {
      debouncedFetchGroup(inputValueGroup ?? ' ')
    }
  }, [inputValueGroup, debouncedFetchGroup, open, watch('student')])

  const setValueWithTrigger = useCallback(
    (name, value) => {
      setValue(name, value)
      trigger(name)
    },
    [setValue, trigger]
  )

  useEffect(() => {
    if (typeof open !== 'boolean') {
      setValueWithTrigger('name', open.name)
    }
  }, [open, setValueWithTrigger])

  const close = () => {
    setOpen(false)
    setStudent(null)
    setInputValueGroup('')
    setOpenStudent(false)
    setOptionsGroup([])
    setLoadingSearchGroup(false)
    setLoadingBtn(false)

    reset()
  }

  const onSubmit = data => {
    setLoadingBtn(true)

    const sendData = {
      money: data.amount,
      description: data.description,
      kind: data.type,
      user: data.student ? student.id : null
    }

    axiosPost('auth/money-report/', locale, sendData)
      .then(res => {
        if (res.status) {
          toast.success(locale === 'ar' ? 'تم اضافة التقرير بنجاح' : 'Report added successfully')
          close()
          setRefresh(prev => prev + 1)
        }
      })
      .finally(() => {
        setLoadingBtn(false)
      })
  }

  return (
    <Dialog
      sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
      fullWidth
      maxWidth='sm'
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
          <Typography variant='h3' sx={{ mb: 2 }}>
            {locale === 'ar' ? 'اضافة تقرير' : 'Add Report'}
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Grid sx={{ mb: 8 }}>
            <CustomCloseButton onClick={close}>
              <Icon icon='tabler:x' fontSize='1.25rem' />
            </CustomCloseButton>
          </Grid>
          <Controller
            name='amount'
            control={control}
            rules={{ required: true }}
            render={({ field: { value, onChange } }) => (
              <Box sx={{ position: 'relative', width: '100%' }}>
                <CustomTextField
                  fullWidth
                  value={value}
                  id='refer-name'
                  onChange={e => {
                    const value = e.target.value.replace(/[^0-9]/g, '') || 0

                    onChange(+value) // Update value in the form state
                  }}
                  error={Boolean(errors.amount)}
                  {...(errors.amount && { helperText: errors.amount.message })}
                  label={locale === 'ar' ? 'المبلغ' : 'Amount'}
                />
              </Box>
            )}
          />
          <div className='mt-4'></div>
          <Controller
            name='description'
            control={control}
            rules={{ required: true }}
            render={({ field: { value, onChange } }) => (
              <Box sx={{ position: 'relative', width: '100%' }}>
                <CustomTextField
                  fullWidth
                  value={value}
                  id='refer-name'
                  onChange={e => {
                    const value = e.target.value
                    onChange(value) // Update value in the form state
                  }}
                  error={Boolean(errors.description)}
                  {...(errors.description && { helperText: errors.description.message })}
                  label={locale === 'ar' ? 'الوصف' : 'Description'}
                />
              </Box>
            )}
          />
          <div className='mt-4'></div>
          <Controller
            name='type'
            control={control}
            render={({ field: { value, onChange } }) => (
              <CustomTextField
                fullWidth
                select
                value={value}
                id='refer-name'
                onChange={e => {
                  onChange(e.target.value) // Update value in the form state
                }}
                error={Boolean(errors.type)}
                {...(errors.type && { helperText: errors.type.message })}
                label={locale === 'ar' ? 'النوع' : 'Type'}
              >
                <MenuItem value='negative'>{locale === 'ar' ? 'مصروف' : 'Expense'}</MenuItem>
                <MenuItem value='positive'>{locale === 'ar' ? 'دخل' : 'Income'}</MenuItem>
              </CustomTextField>
            )}
          />
          <div className='mt-4'></div>
          <Controller
            name='student'
            control={control}
            rules={{ required: true }}
            render={({ field: { value, onChange } }) => (
              <FormGroup row>
                <FormControlLabel
                  label={locale === 'ar' ? 'اختيار طالب او مدرس' : 'Select student or teacher'}
                  className='select-none'
                  control={
                    <Checkbox
                      checked={value}
                      onChange={() => {
                        setValue('student', !value)
                        trigger('student')
                      }}
                      name='controlled'
                    />
                  }
                />
              </FormGroup>
            )}
          />

          <Collapse transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`} isOpen={Boolean(getValues('student'))}>
            <div className='mt-4'></div>
            <div className='w-full flex flex-col md:flex-row gap-4  '>
              <CustomAutocomplete
                value={student}
                onChange={(_, newValue) => {
                  setStudent(newValue)
                }}
                fullWidth
                open={openStudent}
                onOpen={() => setOpenStudent(true)}
                onClose={() => setOpenStudent(false)}
                options={optionsGroup}
                loading={loadingSearchGroup}
                inputValue={inputValueGroup}
                onInputChange={(_, newInputValue) => {
                  setInputValueGroup(newInputValue)
                }}
                renderOption={(props, option) => (
                  <li {...props}>
                    <div className='flex  gap-2 border border-main-color rounded-lg p-2 w-full flex-col'>
                      <div className='capitalize'>{option.label}</div>
                      <div className=''>{option.email}</div>
                      <div className=''>
                        {option.kind === 'student' ? (
                          <Chip label={locale === 'ar' ? 'طالب' : 'Student'} size='small' />
                        ) : (
                          <Chip label={locale === 'ar' ? 'مدرس' : 'Teacher'} size='small' />
                        )}
                      </div>
                    </div>
                  </li>
                )}
                renderInput={params => (
                  <CustomTextField
                    {...params}
                    fullWidth
                    label={locale === 'ar' ? 'اختيار طالب او مدرس' : 'Select student or teacher'}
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
            </div>
          </Collapse>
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
