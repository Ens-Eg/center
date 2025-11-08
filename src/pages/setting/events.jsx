import { Avatar, Button, Card, CardContent, IconButton, Tooltip, Typography } from '@mui/material'
import { Box } from '@mui/system'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'react-toastify'
import { axiosDelete, axiosGet } from 'src/Components/axiosCall'
import CustomTextField from 'src/@core/components/mui/text-field'
import { useIntl } from 'react-intl'
import { LoadingButton } from '@mui/lab'
import PagnationTable from 'src/Components/TableEdit/PagnationTable'
import GetTimeinTable from 'src/Components/GetTimeinTable'
import IconifyIcon from 'src/Components/icon'
import DeletePopUp from 'src/Components/DeletePopUp'
import AddEducational from 'src/Components/educational-stage/Addeducational'
import ImageLoad from 'src/Components/ImageLoad'
import Link from 'next/link'
import { useSelector } from 'react-redux'
import AddEvent from 'src/Components/educational-stage/AddEvent'

function AcademicStage() {
  const { messages, locale } = useIntl()
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState([])
  const [totalRows, setTotalRows] = useState(0)
  const [search, setSearch] = useState('')
  const [startSearch, setStartSearch] = useState('')
  const [deleteOpen, setDeleteOpen] = useState(false)
  const user = useSelector(state => state.auth.data)
  const kind = user?.kind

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
      flex: 0.5,
      minWidth: 100,
      field: 'large_image',
      disableColumnMenu: true,
      headerName: locale === 'ar' ? 'الصورة الكبيرة' : 'Large Image',
      renderCell: ({ row }) => (
        <Typography variant='subtitle2' sx={{ fontWeight: 500, color: 'text.secondary' }}>
          {console.log(row.large_image)}

          <ImageLoad
            src={row.large_image}
            alt={row.name}
            resize={{ width: 50, height: 50 }}
            className='!w-[50px] !h-[50px] object-cover rounded-md'
          />
        </Typography>
      )
    },
    {
      flex: 0.5,
      minWidth: 100,
      field: 'small_image',
      disableColumnMenu: true,
      headerName: locale === 'ar' ? 'الصورة الصغيرة' : 'Small Image',
      renderCell: ({ row }) => (
        <Typography variant='subtitle2' sx={{ fontWeight: 500, color: 'text.secondary' }}>
          {console.log(row.small_image)}

          <ImageLoad
            src={row.small_image}
            alt={row.name}
            resize={{ width: 50, height: 50 }}
            className='!w-[50px] !h-[50px] object-cover rounded-md'
          />
        </Typography>
      )
    },


    {
      flex: 0.2,
      minWidth: 120,
      field: 'action',
      sortable: false,
      headerName: messages.actions,
      renderCell: params => (
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Tooltip title={messages.edit}>
            <IconButton
              size='small'
              onClick={e => {
                setAddCategoryOpen(params.row)
              }}
            >
              <IconifyIcon icon='tabler:edit' />
            </IconButton>
          </Tooltip>
          <Tooltip title={messages.delete}>
            <IconButton
              size='small'
              onClick={e => {
                setDeleteOpen(params.row.id)
              }}
            >
              <IconifyIcon icon='tabler:trash' />
            </IconButton>
          </Tooltip>
        </Box>
      )
    }
  ]

  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    setLoading(true)
    const loadingToast = toast.loading(locale === 'ar' ? 'جاري التحميل...' : 'Loading...')
    axiosGet(
      `structure/event/?page=${paginationModel.page + 1}&page_limit=${paginationModel.pageSize}&search=${startSearch}`,
      locale
    )
      .then(res => {
        if (res.status) {
          setData(res.results)
          setTotalRows(res.count)
        }
      })
      .finally(() => {
        setLoading(false)
        toast.dismiss(loadingToast)
      })
  }, [locale, paginationModel.page, paginationModel.pageSize, startSearch, refresh])

  const inputRef = useRef(null)
  const [addCategoryOpen, setAddCategoryOpen] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const handleDelete = () => {
    setDeleteLoading(true)
    axiosDelete(`structure/event/${deleteOpen}/`, locale)
      .then(res => {
        if (res.status) {
          setDeleteOpen(false)
          setRefresh(prev => prev + 1)
          toast.info(locale === 'ar' ? 'تم حذف الحدث بنجاح' : 'Event deleted successfully')
        }
      })
      .finally(() => {
        setDeleteLoading(false)
      })
  }

  return (
    <div>
      <DeletePopUp
        open={deleteOpen}
        setOpen={setDeleteOpen}
        handleDelete={handleDelete}
        loadingButton={deleteLoading}
      />
      <AddEvent open={addCategoryOpen} setOpen={setAddCategoryOpen} setRefresh={setRefresh} />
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
              {locale === 'ar' ? 'الحدث' : 'Events'}
            </Typography>
            <Avatar skin='light' sx={{ width: 30, height: 30 }}>
              {totalRows}
            </Avatar>
          </div>
          {kind === 'owner' && (
            <Button variant='contained' color='primary' onClick={() => setAddCategoryOpen(true)}>
              {locale === 'ar' ? 'إضافة حدث' : 'Add Event'}
            </Button>
          )}
        </CardContent>
      </Card>
      <Box sx={{ mb: 4 }}>
        <Card className='flex gap-3 flex-wrap md:px-[36px] px-0' sx={{ mb: 6, width: '100%', py: '3.5rem' }}>
          <div className='w-full'>
            <PagnationTable
              Invitationscolumns={columns}
              data={data?.map((ele, i) => {
                const fData = { ...ele }
                fData.index = i + paginationModel.page * paginationModel.pageSize

                return fData
              })}
              totalRows={totalRows}
              getRowId={row => row.id}
              loading={loading}
              locale={locale}
              noRow={locale === 'ar' ? 'لا يوجد' : 'Not Found'}
              paginationModel={paginationModel}
              setPaginationModel={setPaginationModel}
            />
          </div>
        </Card>
      </Box>
    </div>
  )
}

export default AcademicStage
