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
  Typography
} from '@mui/material'
import { styled } from '@mui/material/styles'
import { useCallback, useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useIntl } from 'react-intl'
import CustomTextField from 'src/@core/components/mui/text-field'
import * as yup from 'yup'
import { axiosPatch, axiosPost } from '../axiosCall'
import { toast } from 'react-toastify'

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

export default function EditSalary({ open, setOpen, setRefresh }) {
  const { locale, messages } = useIntl()
  const [loadingBtn, setLoadingBtn] = useState(false)

  const schema = yup.object().shape({
    salary: yup.number().required(messages.required).nullable()
  })

  const defaultValues = {
    salary: 0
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
      setValueWithTrigger('salary', open.cost)
    }
  }, [open, setValueWithTrigger])

  const close = () => {
    setOpen(false)
    reset()
  }

  const onSubmit = data => {
    setLoadingBtn(true)

    const sendData = {
      cost: data.salary,
      kind: 'negative'
    }

    axiosPatch(`auth/cost-management/${open.id}/`, locale, sendData)
      .then(res => {
        if (res.status) {
          toast.success(locale === 'ar' ? 'تم تعديل الراتب بنجاح' : 'Salary updated successfully')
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
            {locale === 'ar' ? 'تعديل الراتب' : 'Edit Salary'}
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
              <div className='flex flex-col md:flex-row gap-4 w-full'>
                <Controller
                  name='salary'
                  control={control}
                  rules={{ required: true }}
                  render={({ field: { value, onChange } }) => (
                    <Box sx={{ position: 'relative', width: '100%' }}>
                      <CustomTextField
                        fullWidth
                        value={value}
                        type='text'
                        id='refer-name'
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position='end'>{locale === 'ar' ? 'ج.م' : 'EGP'}</InputAdornment>
                          )
                        }}
                        onChange={e => {
                          const value = e.target.value.replace(/[^0-9]/g, '') || 0

                          onChange(+value) // Update value in the form state
                        }}
                        error={Boolean(errors.salary)}
                        {...(errors.salary && { helperText: errors.salary.message })}
                        label={locale === 'ar' ? 'الراتب' : 'Salary'}
                      />
                    </Box>
                  )}
                />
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
