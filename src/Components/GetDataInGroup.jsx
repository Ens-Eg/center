import {
  Avatar,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  IconButton,
  Skeleton,
  Tooltip,
  Typography
} from '@mui/material'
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
import ImageLoad from 'src/Components/ImageLoad'
import Link from 'next/link'
import { useRouter } from 'next/router'
import AddGroup from 'src/Components/group/AddGroup'
import { useSelector } from 'react-redux'
import ViewQRCode from './ViewQrCode'

function GetDataInGroup({ show, type }) {
  const { messages, locale } = useIntl()
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState([])
  const [totalRows, setTotalRows] = useState(0)
  const [search, setSearch] = useState('')
  const [startSearch, setStartSearch] = useState('')
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [grade, setGrade] = useState(null)
  const [loadingGrade, setLoadingGrade] = useState(true)
  const { grade: gradeQuery, group: groupQuery } = useRouter().query
  const id = gradeQuery?.split('*')?.[1]
  const groupId = groupQuery?.split('*')?.[1]
  const [qrCode, setQrCode] = useState(null)
  const DesignCode = useSelector(state => state.QrCodeDesign.data)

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
      flex: 0.05,
      minWidth: 80,
      field: 'view',
      disableColumnMenu: true,

      headerName: locale === 'ar' ? 'عرض' : 'View',
      renderCell: ({ row }) => (
        <Typography variant='subtitle2' sx={{ fontWeight: 500, color: 'text.secondary' }}>
          <IconButton
            LinkComponent={Link}
            href={`${
              type === 'group'
                ? '#'
                : ` /${locale}/setting/academic-stage/${encodeURIComponent(
                    grade?.educationalStage?.name.replaceAll(' ', '-')
                  )}*${grade?.educationalStage?.id}/${encodeURIComponent(
                    grade?.yearStage?.name.replaceAll(' ', '-')
                  )}*${grade?.yearStage?.id}/${encodeURIComponent(row.name.replaceAll(' ', '-'))}*${row.id}`
            }`}
            size='small'
          >
            <IconifyIcon icon='tabler:eye' />
          </IconButton>
        </Typography>
      )
    },

    {
      flex: 0.05,
      minWidth: 100,
      field: 'image',
      disableColumnMenu: true,
      headerName: locale === 'ar' ? 'الصورة' : 'Image',
      renderCell: ({ row }) => (
        <Typography variant='subtitle2' sx={{ fontWeight: 500, color: 'text.secondary' }}>
          <ImageLoad
            src={row.image}
            notFound={row.image ? false : true}
            alt={row.name}
            stop={row.image ? false : true}
            className='!w-[50px] !h-[50px] object-cover rounded-md'
          />
        </Typography>
      )
    },
    {
      flex: 0.9,
      minWidth: 300,
      field: 'name',
      disableColumnMenu: true,
      headerName: locale === 'ar' ? 'الاسم' : 'Name',
      renderCell: ({ row }) => (
        <Typography variant='subtitle2' sx={{ fontWeight: 500, color: 'text.secondary' }}>
          {row.name}
        </Typography>
      )
    },
    {
      flex: 0.2,
      minWidth: 150,
      field: 'created_at',
      disableColumnMenu: true,
      headerName: locale === 'ar' ? 'تاريخ الإنشاء' : 'Created at',
      renderCell: ({ row }) => (
        <Typography variant='subtitle2' sx={{ fontWeight: 500, color: 'text.secondary' }}>
          <GetTimeinTable data={row.created_at} />
        </Typography>
      )
    },
    {
      flex: 0.2,
      minWidth: 150,
      field: 'updated_at',
      disableColumnMenu: true,
      headerName: locale === 'ar' ? 'تاريخ التعديل' : 'Updated at',
      renderCell: ({ row }) => (
        <Typography variant='subtitle2' sx={{ fontWeight: 500, color: 'text.secondary' }}>
          <GetTimeinTable data={row.updated_at} />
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

  const columnsSubject = [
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
      flex: 0.05,
      minWidth: 80,
      field: 'view',
      disableColumnMenu: true,

      headerName: locale === 'ar' ? 'عرض' : 'View',
      renderCell: ({ row }) => (
        <Typography variant='subtitle2' sx={{ fontWeight: 500, color: 'text.secondary' }}>
          <IconButton
            LinkComponent={Link}
            href={`${
              type === 'group'
                ? '#'
                : ` /${locale}/setting/academic-stage/${encodeURIComponent(
                    grade?.educationalStage?.name.replaceAll(' ', '-')
                  )}*${grade?.educationalStage?.id}/${encodeURIComponent(
                    grade?.yearStage?.name.replaceAll(' ', '-')
                  )}*${grade?.yearStage?.id}/${encodeURIComponent(row.name.replaceAll(' ', '-'))}*${row.id}`
            }`}
            size='small'
          >
            <IconifyIcon icon='tabler:eye' />
          </IconButton>
        </Typography>
      )
    },
    {
      flex: 0.05,
      minWidth: 100,
      field: 'qr_code',
      disableColumnMenu: true,

      headerName: locale === 'ar' ? 'Qr Code' : 'QR Code',
      renderCell: ({ row }) => (
        <Typography
          variant='subtitle2'
          sx={{ fontWeight: 500, color: 'text.secondary' }}
          className='flex items-center justify-center !w-full'
        >
          <IconButton
            size='small'
            onClick={() => {
              if (DesignCode?.imageSettings?.src) {
                setQrCode(row.id)
              } else {
                toast.error(locale === 'ar' ? 'يجب عليك تصميم الكود' : 'You must design the code')
              }
            }}
          >
            <IconifyIcon icon='tabler:qrcode' />
          </IconButton>
        </Typography>
      )
    },
    {
      flex: 0.05,
      minWidth: 100,
      field: 'image',
      disableColumnMenu: true,
      headerName: locale === 'ar' ? 'الصورة' : 'Image',
      renderCell: ({ row }) => (
        <Typography variant='subtitle2' sx={{ fontWeight: 500, color: 'text.secondary' }}>
          <ImageLoad
            src={row.image}
            notFound={row.image ? false : true}
            alt={row.name}
            stop={row.image ? false : true}
            className='!w-[50px] !h-[50px] object-cover rounded-md'
          />
        </Typography>
      )
    },
    {
      flex: 0.9,
      minWidth: 300,
      field: 'name',
      disableColumnMenu: true,
      headerName: locale === 'ar' ? 'الاسم' : 'Name',
      renderCell: ({ row }) => (
        <Typography variant='subtitle2' sx={{ fontWeight: 500, color: 'text.secondary' }}>
          {row.name}
        </Typography>
      )
    },
    {
      flex: 0.2,
      minWidth: 150,
      field: 'created_at',
      disableColumnMenu: true,
      headerName: locale === 'ar' ? 'تاريخ الإنشاء' : 'Created at',
      renderCell: ({ row }) => (
        <Typography variant='subtitle2' sx={{ fontWeight: 500, color: 'text.secondary' }}>
          <GetTimeinTable data={row.created_at} />
        </Typography>
      )
    },
    {
      flex: 0.2,
      minWidth: 150,
      field: 'updated_at',
      disableColumnMenu: true,
      headerName: locale === 'ar' ? 'تاريخ التعديل' : 'Updated at',
      renderCell: ({ row }) => (
        <Typography variant='subtitle2' sx={{ fontWeight: 500, color: 'text.secondary' }}>
          <GetTimeinTable data={row.updated_at} />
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
  const user = useSelector(state => state.auth.data)
  const kind = user?.kind

  useEffect(() => {
    if (type === 'subject') {
      if (gradeQuery && groupId) {
        setLoadingGrade(true)
        Promise.all([
          axiosGet(`structure/educational-stage/${id}/`, locale),
          axiosGet(`structure/year-stage/${groupId}/`, locale)
        ])
          .then(([res1, res2]) => {
            if (res1.status) {
              console.log(res1)
              setGrade(prev => ({ ...prev, educationalStage: res1.results }))
            }
            if (res2.status) {
              console.log(res2)
              setGrade(prev => ({ ...prev, yearStage: res2.results }))
            }
          })
          .finally(() => {
            setLoadingGrade(false)
          })
      }
    } else {
      setLoadingGrade(false)
    }
  }, [gradeQuery, groupId, id, locale, type])
  useEffect(() => {
    if (id) {
      setLoading(true)
      const loadingToast = toast.loading(locale === 'ar' ? 'جاري التحميل...' : 'Loading...')
      axiosGet(
        `structure/${type}/?year_stage__id=${groupId}&page=${paginationModel.page + 1}&page_limit=${
          paginationModel.pageSize
        }&search=${startSearch}`,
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
    }
  }, [locale, paginationModel.page, paginationModel.pageSize, startSearch, refresh, type])

  const inputRef = useRef(null)
  const [addCategoryOpen, setAddCategoryOpen] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const handleDelete = () => {
    setDeleteLoading(true)
    axiosDelete(`structure/${type}/${deleteOpen}/`, locale)
      .then(res => {
        if (res.status) {
          setDeleteOpen(false)
          setRefresh(prev => prev + 1)
          toast.info(
            locale === 'ar'
              ? `تم حذف ${type === 'group' ? 'الفصل' : 'المادة'} بنجاح`
              : `${type === 'group' ? 'Class' : 'Subject'} deleted successfully`
          )
        }
      })
      .finally(() => {
        setDeleteLoading(false)
      })
  }

  return (
    <div>
      <ViewQRCode
        open={qrCode}
        setOpen={setQrCode}
        close={() => setQrCode(null)}
        name={data?.find(ele => ele.id === qrCode)?.name}
        DesignCode={DesignCode}
      />
      <DeletePopUp
        open={deleteOpen}
        setOpen={setDeleteOpen}
        handleDelete={handleDelete}
        loadingButton={deleteLoading}
      />
      <AddGroup id={groupId} type={type} open={addCategoryOpen} setOpen={setAddCategoryOpen} setRefresh={setRefresh} />
      {show && (
        <div className='mb-1'>
          <Breadcrumbs aria-label='breadcrumb'>
            <Link underline='hover' color='inherit' href={`/${locale}/setting/academic-stage`}>
              {locale === 'ar' ? 'المرحلة الدراسية' : 'Educational Stage'}
            </Link>
            <Link
              underline='hover'
              color='inherit'
              href={`/${locale}/setting/academic-stage/${encodeURIComponent(grade?.educationalStage?.name)}*${
                grade?.educationalStage?.id
              }`}
            >
              {console.log({ grade }, 'grade')}
              {loadingGrade ? (
                <Skeleton variant='text' width={100} height={20} sx={{ fontSize: '1rem' }} />
              ) : (
                grade?.educationalStage?.name
              )}
            </Link>

            <Typography sx={{ color: 'text.primary' }}>
              {loadingGrade ? (
                <Skeleton variant='text' width={100} height={20} sx={{ fontSize: '1rem' }} />
              ) : (
                grade?.yearStage?.name
              )}
            </Typography>
          </Breadcrumbs>
        </div>
      )}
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
              {type === 'group' ? (locale === 'ar' ? 'الفصول' : 'Classes') : locale === 'ar' ? 'المواد' : 'Subjects'}

              {loadingGrade && <Skeleton variant='text' width={100} height={40} sx={{ fontSize: '1rem' }} />}
            </Typography>
            <Avatar skin='light' sx={{ width: 30, height: 30 }}>
              {totalRows}
            </Avatar>
          </div>
          {kind === 'owner' && (
            <Button variant='contained' color='primary' onClick={() => setAddCategoryOpen(true)}>
              {type === 'group'
                ? locale === 'ar'
                  ? 'إضافة فصل'
                  : 'Add Class'
                : locale === 'ar'
                ? 'إضافة مادة'
                : 'Add Subject'}
            </Button>
          )}
        </CardContent>
      </Card>
      <Box sx={{ mb: show ? 10 : 4 }}>
        <Card className='flex gap-3 flex-wrap md:px-[36px] px-0' sx={{ mb: 6, width: '100%', py: '3.5rem' }}>
          <div className='w-full'>
            <form
              onSubmit={e => {
                e.preventDefault()
                setStartSearch(e.target.elements.input.value)
                setPaginationModel({ page: 0, pageSize: 10 })
              }}
              className='px-5 ~~ mb-5  '
            >
              <div className='grid grid-cols-1 gap-5 md:grid-cols-3'>
                <CustomTextField
                  id='input'
                  fullWidth
                  label={locale === 'ar' ? 'البحث' : 'Search'}
                  defaultValue={search}
                  ref={inputRef}
                  onBlur={e => {
                    setSearch(e.target.value)
                    if (e.target.value === '') {
                      setStartSearch('')
                    }
                  }}
                />
                <div className='hidden w-full md:block'></div>
                <div className='hidden w-full md:block'></div>
              </div>
              <div className='flex gap-2 justify-end mt-5 w-full'>
                <LoadingButton loading={loading} variant='contained' type='submit' color='success'>
                  {locale === 'ar' ? 'تصفية' : 'Filter'}
                </LoadingButton>
                {startSearch && (
                  <LoadingButton
                    loading={loading}
                    variant='contained'
                    type='button'
                    color='error'
                    onClick={() => {
                      setSearch('')
                      setStartSearch('')
                      setPaginationModel({ page: 0, pageSize: 10 })
                      inputRef.current.value = ''
                    }}
                  >
                    {locale === 'ar' ? 'إعادة تعيين' : 'Clear Filter'}
                  </LoadingButton>
                )}
              </div>
            </form>

            <PagnationTable
              Invitationscolumns={type === 'group' ? columns : columnsSubject}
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

export default GetDataInGroup
