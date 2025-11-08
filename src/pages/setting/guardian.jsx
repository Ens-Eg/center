import {
  Avatar,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  IconButton,
  Tooltip,
  Typography
} from '@mui/material'
import { Box } from '@mui/system'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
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
import { debounce } from 'lodash'
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import AddGuardian from 'src/Components/Users/AddGurardian'
import * as cookie from 'cookie'
import { decryptData } from 'src/Components/encryption'

function Guardian() {
  const { messages, locale } = useIntl()
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState([])
  const [totalRows, setTotalRows] = useState(0)
  const [search, setSearch] = useState('')
  const [startSearch, setStartSearch] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  //   Subject
  const [openSubject, setOpenSubject] = useState(false)
  const [inputValue, setInputValue] = useState('')
  const [options, setOptions] = useState([])
  const [loadingSearch, setLoadingSearch] = useState(false)
  const [subject, setSubject] = useState(null)
  const [group, setGroup] = useState(null)

  const fetchData = useCallback(
    async searchText => {
      try {
        setLoadingSearch(true)

        const response = await axiosGet(`structure/subject/?search=${searchText ?? ''}`, locale)
        if (response.status) {
          const formattedOptions = response.results.map(item => ({
            id: item.id,
            label: item.name,
            year_stage_info: item.year_stage_info
          }))

          setOptions(formattedOptions)
        }
      } finally {
        setLoadingSearch(false)
      }
    },
    [locale]
  )

  const debouncedFetch = useMemo(() => debounce(fetchData, 500), [fetchData])

  //   group
  const [openGroup, setOpenGroup] = useState(false)
  const [inputValueGroup, setInputValueGroup] = useState('')
  const [optionsGroup, setOptionsGroup] = useState([])
  const [loadingSearchGroup, setLoadingSearchGroup] = useState(false)

  const fetchDataGroup = useCallback(
    async (searchText, newInputValue) => {
      try {
        setLoadingSearchGroup(true)

        const response = await axiosGet(
          `structure/group/?search=${searchText ?? ''}${
            newInputValue ? `&year_stage__id=${newInputValue?.year_stage_info?.id}` : ''
          }`,
          locale
        )
        if (response.status) {
          const formattedOptions = response.results.map(item => ({
            id: item.id,
            label: item.name,
            year_stage_info: item.year_stage_info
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
  useEffect(() => {
    if (open) {
      debouncedFetch(inputValue ?? ' ')
      debouncedFetchGroup(inputValueGroup)
    }
  }, [inputValue, debouncedFetch, open])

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
      field: 'responsibility_for',
      disableColumnMenu: true,

      headerName: locale === 'ar' ? 'التكليف' : 'Assigned',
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
          <IconButton
            size='small'
            onClick={() => {
              setAddCategoryOpen({ ...row, type: 'view' })
            }}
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
      flex: 0.5,
      minWidth: 300,
      field: 'name.first_name',
      disableColumnMenu: true,
      headerName: locale === 'ar' ? 'الاسم' : 'Name',
      renderCell: ({ row }) => (
        <div className=''>
          <div className=''>
            <Typography variant='subtitle2' className='capitalize' sx={{ fontWeight: 500, color: 'text.secondary' }}>
              {row.first_name} {row.second_name}
            </Typography>
            <Typography variant='subtitle2' sx={{ fontWeight: 500, color: 'text.secondary' }}>
              {row.email}
            </Typography>
            <Typography variant='subtitle2' sx={{ fontWeight: 500, color: 'text.secondary' }}>
              #{row.id}
            </Typography>
          </div>
        </div>
      )
    },
    {
      flex: 0.02,
      minWidth: 200,
      field: 'phone',
      disableColumnMenu: true,
      headerName: locale === 'ar' ? 'الهاتف' : 'Phone',
      renderCell: ({ row }) => (
        <Typography variant='subtitle2' sx={{ fontWeight: 500, color: 'text.secondary' }}>
          {row.phone}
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
      minWidth: 120,
      field: 'action',
      sortable: false,
      headerName: messages.actions,
      renderCell: params => (
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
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
  const [id, setId] = useState(null)

  useEffect(() => {
    setLoading(true)
    const loadingToast = toast.loading(locale === 'ar' ? 'جاري التحميل...' : 'Loading...')
    axiosGet(
      `auth/users/?page=${paginationModel.page + 1}&page_limit=${
        paginationModel.pageSize
      }&search=${search}&kind=guardian${id ? `&id=${id}` : ''}${subject ? `&students__subject__id=${subject.id}` : ''}${
        group ? `&students__group__id=${group.id}` : ''
      }`,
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
    axiosDelete(`auth/users/${deleteOpen}/`, locale)
      .then(res => {
        if (res.status) {
          setDeleteOpen(false)
          setRefresh(prev => prev + 1)
          toast.info(locale === 'ar' ? 'تم حذف الطالب بنجاح' : 'Student deleted successfully')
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
      <AddGuardian open={addCategoryOpen} setOpen={setAddCategoryOpen} setRefresh={setRefresh} />
      <Card className='w-[100%]  mb-5 py-4 '>
        <CardContent
          className='h-full flex flex-col sm:flex-row justify-between items-center gap-4'
          sx={{
            display: 'flex',
            textAlign: 'center',
            alignItems: 'center',
            justifyContent: 'space-between',
            py: '0 !important'
          }}
        >
          <div className='flex gap-2 justify-center items-center '>
            <Typography variant='h5' sx={{ color: 'primary.main', fontWeight: 'bold' }}>
              {locale === 'ar' ? 'ولياء الأمر' : 'Guardians'}
            </Typography>
            <Avatar skin='light' sx={{ width: 30, height: 30 }}>
              {totalRows}
            </Avatar>
          </div>
          <Button variant='contained' color='primary' onClick={() => setAddCategoryOpen(true)}>
            {locale === 'ar' ? 'إضافة ولي أمر' : 'Add Guardian'}
          </Button>
        </CardContent>
      </Card>
      <Box sx={{ mb: 4 }}>
        <Card className='flex gap-3 flex-wrap md:px-[36px] px-0' sx={{ mb: 6, width: '100%', py: '3.5rem' }}>
          <div className='w-full'>
            <form
              onSubmit={e => {
                e.preventDefault()
                setStartSearch(prev => prev + 1)
                setPaginationModel({ page: 0, pageSize: 10 })
              }}
              className='px-5 ~~ mb-5 || '
            >
              <div className='grid grid-cols-1 md:grid-cols-3 gap-5'>
                <CustomTextField
                  id='input'
                  className='w-full'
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
                <CustomTextField
                  id='input'
                  className='w-full'
                  fullWidth
                  label={locale === 'ar' ? 'الرقم التعريفي' : 'User id'}
                  defaultValue={id}
                  ref={inputRef}
                  onBlur={e => {
                    setId(e.target.value)
                    if (e.target.value === '') {
                      setId(null)
                    }
                  }}
                />
                <div className='w-full hidden md:block'></div>
              </div>

              <div className='flex gap-2 justify-end'>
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
                      setSubject(null)
                      setGroup(null)
                      setId(null)
                    }}
                  >
                    {locale === 'ar' ? 'إعادة تعيين' : 'Clear Filter'}
                  </LoadingButton>
                )}
              </div>
            </form>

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

export default Guardian

export async function getServerSideProps(context) {
  const reqCookies = context.req.headers.cookie
  const cookies = reqCookies ? cookie.parse(reqCookies) : {}
  const decoded = decryptData(cookies.sub)
  const kind = decoded.data.kind

  if (kind !== 'owner') {
    return {
      notFound: true
    }
  } else {
    return {
      props: {
        int: []
      }
    }
  }
}
