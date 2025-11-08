import { Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Typography } from '@mui/material'
import { useEffect, useState } from 'react'
import { useIntl } from 'react-intl'
import { axiosGet } from './axiosCall'
import PagnationTable from './TableEdit/PagnationTable'
import GetTimeinTable from './GetTimeinTable'
import ImageLoad from './ImageLoad'
import IconifyIcon from 'src/@core/components/icon'

function ViewUserDetails({ open, setOpen, lessonId }) {
  const { locale } = useIntl()
  const [users, setUsers] = useState([])
  const [totalRows, setTotalRows] = useState(0)
  const [loadingUsers, setLoadingUsers] = useState(true)

  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 10
  })

  useEffect(() => {
    if (!open) return
    console.log(open)
    setLoadingUsers(true)
    axiosGet(
      `structure/create-sheet/?lesson__id=${lessonId}&user__id=${open.id}&page=${paginationModel.page + 1}&page_limit=${
        paginationModel.pageSize
      }`,
      locale
    )
      .then(res => {
        if (res.status) {
          setUsers(res.results)
          setTotalRows(res.count)
        }
      })
      .finally(() => {
        setLoadingUsers(false)
      })
  }, [open, lessonId, locale, paginationModel])
  useEffect(() => {
    if (!open) return
    axiosGet(`structure/answer-sheet/?sheet__id=16`, locale)
      .then(res => {
        if (res.status) {
        }
      })

  }, [open, lessonId, locale, paginationModel])

  const columns = [
    {
      flex: 0.05,
      minWidth: 60,
      field: 'index',
      disableColumnMenu: true,

      headerName: '#',
      renderCell: ({ row }) => (
        <Typography variant='subtitle2' sx={{ fontWeight: 500, color: 'text.secondary' }}>
          {`${row.index + 1}`}
        </Typography>
      )
    },
    {
      flex: 0.02,
      minWidth: 120,
      field: 'id',
      disableColumnMenu: true,
      headerName: locale === 'ar' ? 'التفاصيل' : 'Details',
      renderCell: ({ row }) => (
        <Typography
          variant='subtitle2'
          sx={{
            fontWeight: 500,
            width: '100%',
            color: 'text.secondary',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <IconButton size='small' onClick={() => {}}>
            <IconifyIcon icon='tabler:eye' />
          </IconButton>
        </Typography>
      )
    },
    {
      flex: 0.3,
      minWidth: 150,
      field: 'true',
      disableColumnMenu: true,
      headerName: locale === 'ar' ? 'الاجابة الصحيحة' : 'Correct Answer',
      renderCell: ({ row }) => (
        <Typography variant='subtitle2' sx={{ fontWeight: 500, color: 'text.secondary' }}>
          {row.true}
        </Typography>
      )
    },
    {
      flex: 0.3,
      minWidth: 150,
      field: 'false',
      disableColumnMenu: true,
      headerName: locale === 'ar' ? 'الاجابة الخطأ' : 'Incorrect Answer',
      renderCell: ({ row }) => (
        <Typography variant='subtitle2' sx={{ fontWeight: 500, color: 'text.secondary' }}>
          {row.false}
        </Typography>
      )
    },
    {
      flex: 0.3,
      minWidth: 150,
      field: 'late',
      disableColumnMenu: true,
      headerName: locale === 'ar' ? 'الاجابة المتأخرة' : 'Late Answer',
      renderCell: ({ row }) => (
        <Typography variant='subtitle2' sx={{ fontWeight: 500, color: 'text.secondary' }}>
          {row.late}
        </Typography>
      )
    },
    {
      flex: 0.2,
      minWidth: 150,
      field: 'date',
      disableColumnMenu: true,
      headerName: locale === 'ar' ? 'تاريخ الاختبار' : 'Date of exam',
      renderCell: ({ row }) => (
        <Typography variant='subtitle2' sx={{ fontWeight: 500, color: 'text.secondary' }}>
          <GetTimeinTable data={row.date} />
        </Typography>
      )
    }
  ]

  return (
    <Dialog
      sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
      fullWidth
      maxWidth='xl'
      scroll='body'
      open={Boolean(open)}
      onClose={() => setOpen(false)}
    >
      <DialogTitle>
        <Typography variant='h3'>
          {locale === 'ar' ? 'تفاصيل الاختبارات / التمارين' : 'Exams / Practices Details'}
        </Typography>
      </DialogTitle>
      <DialogContent>
        <div className='min-h-[70vh] w-full'>
          <div className='flex justify-center py-5'>
            <div className='flex items-center gap-2'>
              <ImageLoad
                src={open?.image}
                notFound={open?.image ? false : true}
                alt={open?.name}
                stop={open?.image ? false : true}
                className='!w-[50px] !h-[50px] object-cover rounded-md'
              />
              <div className=''>
                <Typography
                  variant='subtitle2'
                  className='capitalize'
                  sx={{ fontWeight: 500, color: 'text.secondary' }}
                >
                  {open?.first_name} {open?.second_name}
                </Typography>
                <Typography variant='subtitle2' sx={{ fontWeight: 500, color: 'text.secondary' }}>
                  {open?.email}
                </Typography>
                <Typography variant='subtitle2' sx={{ fontWeight: 500, color: 'text.secondary' }}>
                  #{open?.id}
                </Typography>
              </div>
            </div>
          </div>
          <PagnationTable
            Invitationscolumns={columns}
            data={users?.map((ele, i) => {
              const fData = { ...ele }
              fData.index = i + paginationModel.page * paginationModel.pageSize

              return fData
            })}
            totalRows={totalRows}
            getRowId={row => row.id}
            loading={loadingUsers}
            locale={locale}
            noRow={locale === 'ar' ? 'لا يوجد' : 'Not Found'}
            paginationModel={paginationModel}
            setPaginationModel={setPaginationModel}
          />
        </div>
      </DialogContent>
      <DialogActions
        sx={{
          justifyContent: 'end',
          mt: 4,
          px: theme => [`${theme.spacing(5)} !important`, `${theme.spacing(15)} !important`],
          pb: theme => [`${theme.spacing(8)} !important`, `${theme.spacing(12.5)} !important`]
        }}
      >
        <Button variant='tonal' color='secondary' onClick={() => setOpen(false)}>
          {locale === 'ar' ? 'الغاء' : 'Cancel'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default ViewUserDetails
