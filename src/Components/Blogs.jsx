import { Button, Card, CardContent, IconButton, Tooltip, Typography } from '@mui/material'
import { Box } from '@mui/system'
import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { axiosDelete, axiosGet } from 'src/Components/axiosCall'
import PagnationTable from 'src/Components/TableEdit/PagnationTable'
import ImageLoad from 'src/Components/ImageLoad'
import { useIntl } from 'react-intl'
import { Icon } from '@iconify/react'
import DeletePopUp from './DeletePopUp'
import AddBlogs from './AddBlogs'

function Blogs({ kind = 'blog' }) {
  const { locale, messages } = useIntl()
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })
  const [loading, setLoading] = useState(true)
  const [openLogo, setOpenLogo] = useState(false)
  const [data, setData] = useState([])
  const [totalRows, setTotalRows] = useState(0)
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    setLoading(true)
    const loadingToast = toast.loading(locale === 'ar' ? 'جاري التحميل...' : 'Loading...')
    axiosGet(
      `student-interface/blogs/?page=${paginationModel.page + 1}&page_limit=${paginationModel.pageSize}&kind=${kind}`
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
  }, [paginationModel.page, paginationModel.pageSize, refresh, kind, locale])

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
      flex: 0.1,
      minWidth: 100,
      field: 'image',
      disableColumnMenu: true,
      headerName: 'Image',
      renderCell: ({ row }) => {
        return (
          <ImageLoad
            className='!w-[60px] h-[60px] object-cover rounded-full'
            src={row?.image}
            notFound={row?.image ? false : true}
            id={row?.id}
            alt={row?.title}
            resize={{ width: 60, height: 60 }}
          />
        )
      }
    },

    {
      flex: 0.9,
      minWidth: 350,
      field: locale === 'ar' ? 'name_ar' : 'name_en',
      disableColumnMenu: true,
      headerName: locale === 'en' ? 'Title' : 'العنوان',
      renderCell: ({ row }) => (
        <Typography variant='subtitle2' className='capitalize' sx={{ fontWeight: 500, color: 'text.secondary' }}>
          {locale === 'ar' ? row?.name_ar : row?.name_en}
        </Typography>
      )
    },
    {
      flex: 0.2,
      minWidth: 150,
      field: 'actions',
      disableColumnMenu: true,
      headerName: locale === 'en' ? 'Actions' : 'العمليات',
      renderCell: ({ row }) => (
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Tooltip title={locale === 'en' ? 'Delete' : 'حذف'}>
            <Tooltip title={messages.delete}>
              <IconButton size='medium' onClick={() => setOpenDelete(row.id)}>
                <Icon icon='tabler:trash' />
              </IconButton>
            </Tooltip>
          </Tooltip>
          <Tooltip title={locale === 'en' ? 'Edit' : 'تعديل'}>
            <Tooltip title={messages.edit}>
              <IconButton size='medium' onClick={() => setOpenLogo(row)}>
                <Icon icon='mdi:pencil' />
              </IconButton>
            </Tooltip>
          </Tooltip>
        </Box>
      )
    }
  ]

  const [openDelete, setOpenDelete] = useState(false)
  const [loadingButton, setLoadingButton] = useState(false)

  const handleDelete = () => {
    setLoadingButton(true)
    axiosDelete(`student-interface/blogs/${openDelete}/`, locale)
      .then(res => {
        if (res.status) {
          setOpenDelete(false)
          setRefresh(prev => prev + 1)
        }
      })
      .finally(() => {
        setLoadingButton(false)
      })
  }

  return (
    <div>
      <DeletePopUp
        open={openDelete}
        handleClose={() => setOpenDelete(false)}
        handleDelete={handleDelete}
        loadingButton={loadingButton}
        setOpen={setOpenDelete}
      />
      <AddBlogs open={openLogo} handleClose={() => setOpenLogo(false)} setRefresh={setRefresh} kind={kind} />

      <Box sx={{ mb: 4 }}>
        <Card className='flex flex-wrap gap-3 px-0' sx={{ mb: 6, width: '100%', py: '10px' }}>
          <CardContent
            className='h-full'
            sx={{
              display: 'flex',
              textAlign: 'center',
              alignItems: 'center',
              justifyContent: 'space-between',
              py: '0 !important',
              flexDirection: { xs: 'column', md: 'row' },
              gap: 2,
              width: '100%'
            }}
          >
            <div className='flex flex-col gap-2 justify-between items-center w-full sm:flex-row'>
              <Typography variant='h5' sx={{ color: 'primary.main', fontWeight: 'bold', textAlign: 'center' }}>
                {locale === 'ar' ? 'المقالات' : kind === 'news' ? 'Articles' : 'Blogs'}
              </Typography>
              <Button variant='contained' color='success' onClick={() => setOpenLogo(true)}>
                {locale === 'ar' ? 'إضافة مقال' : kind === 'news' ? 'Add Article' : 'Add Blog'}
              </Button>
            </div>
          </CardContent>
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

export default Blogs
