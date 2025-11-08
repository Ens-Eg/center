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
  Typography
} from '@mui/material'
import { styled } from '@mui/material/styles'
import { useCallback, useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useIntl } from 'react-intl'
import CustomTextField from 'src/@core/components/mui/text-field'
import * as yup from 'yup'
import { axiosPatch, axiosPost } from './axiosCall'
import { toast } from 'react-toastify'

import { useTheme } from '@emotion/react'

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

export default function AddSalesperson({ open, setOpen, setRefresh, id, type }) {
  const { locale, messages } = useIntl()
  const [loadingBtn, setLoadingBtn] = useState(false)

  const schema = yup.object().shape({
    name: yup
      .string()
      .required(messages.required)
      .min(3, locale === 'ar' ? 'يجب ان يكون الاسم اكثر من 3 احرف' : 'Name must be more than 3 characters')
  })

  const defaultValues = {
    name: ''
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
      setValueWithTrigger('name', open.name)

      if (type === 'page') {
        setValueWithTrigger('grade', {
          id: open.year_stage_info.id,
          label: open.year_stage_info.name
        })
      }
    }
  }, [open, setValueWithTrigger, type])
  const [loadingClose, setLoadingClose] = useState(false)

  const close = () => {
    setOpen(false)
    setLoadingClose(true)
    setTimeout(() => {
      setLoadingClose(false)
      reset()
    }, 500)
  }

  const onSubmit = data => {
    setLoadingBtn(true)
    const formData = new FormData()
    formData.append('name', data.name)

    axiosPost('structure/safes/', locale, formData)
      .then(res => {
        if (res.status) {
          toast.success(locale === 'ar' ? 'تم اضافة الخزنة بنجاح' : 'Salesperson added successfully')
          close()
          setRefresh("")
        }
      })
      .finally(() => {
        setLoadingBtn(false)
      })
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
      <form noValidate autoComplete='off' className='relative ' onSubmit={handleSubmit(onSubmit)}>
        {loadingClose && (
          <div
            className='absolute z-10 inset-0 flex items-center justify-center rounded-md'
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
              ? 'اضافة  خزنة'
              : 'Add Salesperson'}
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Grid sx={{ mb: 8 }}>
            <CustomCloseButton onClick={close}>
              <Icon icon='tabler:x' fontSize='1.25rem' />
            </CustomCloseButton>
          </Grid>
          <Box className='flex flex-col items-center'>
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
