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
import { useForm } from 'react-hook-form'
import { useIntl } from 'react-intl'
import * as yup from 'yup'
import { axiosGet, axiosPatch } from './axiosCall'
import { toast } from 'react-toastify'
import { useEffect, useState } from 'react'
import { LoadingButton } from '@mui/lab'
import { sortObjectByKeys } from './_Shared'
import TableEdit from './TableEdit/TableEdit'
import { Box } from '@mui/system'
import ImageLoad from './ImageLoad'
import AddTeams from './AddTeams'

export default function TeamSection() {
  const { locale, messages } = useIntl()

  const schema = yup.object().shape({
    info: yup.array(),
  })

  const defaultValues = {
    info: []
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


  useEffect(() => {
    axiosGet('student-interface/static-data/team/', locale)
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
            info: info
          })
          setValue('info', info)
        }
      })
      .finally(() => {
        setLoading(false)
      })
  }, [locale, setValue])

  const theme = useTheme()
  const [disabled, setDisabled] = useState(false)



  const onSubmit = async formData => {
    if (JSON.stringify(data) === JSON.stringify(formData)) {
      return toast.error(locale === 'ar' ? 'لا يوجد تعديلات' : 'No changes')
    }
    setLoadingButton(true)

    const sendData = {
      info_en: JSON.stringify(formData.info)
    }

    const res2 = await axiosPatch('student-interface/static-data/team/', locale, sendData)
      .then(res2 => {
        if (res2.status) {
          toast.success(locale === 'ar' ? 'تم الحفظ' : 'Saved')

          const newData = {
            ...formData,
            info: formData.info
          }
          setData(newData)
        }
      })
      .finally(() => {
        setLoadingButton(false)
      })
  }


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
      <AddTeams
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
              {locale === 'ar' ? 'فريقنا' : 'Our Team'}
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
            <div className='mb-4 w-full'>
              <div className='flex || flex-wrap || justify-between || items-center  mb-3 || gap-2'>
                <Typography variant='h5' sx={{ color: 'primary.main', fontWeight: 'bold', textAlign: 'center' }}>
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
