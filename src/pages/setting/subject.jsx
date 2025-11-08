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
import Link from 'next/link'
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import { debounce } from 'lodash'
import AddGroup from 'src/Components/group/AddGroup'
import ViewQRCode from 'src/Components/ViewQrCode'
import { useSelector } from 'react-redux'

function Grade() {
  const { messages, locale } = useIntl()
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState([])
  const [totalRows, setTotalRows] = useState(0)
  const [search, setSearch] = useState('')
  const [startSearch, setStartSearch] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [academicStage, setAcademicStage] = useState(null)
  const [grade, setGrade] = useState(null)
  const [qrCode, setQrCode] = useState(null)
  const DesignCode = useSelector(state => state.QrCodeDesign.data)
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
      flex: 0.05,
      minWidth: 80,
      field: 'view',
      disableColumnMenu: true,

      headerName: locale === 'ar' ? 'عرض' : 'View',
      renderCell: ({ row }) => (
        <Typography variant='subtitle2' sx={{ fontWeight: 500, color: 'text.secondary' }}>
          <IconButton
            LinkComponent={Link}
            href={`/${locale}/setting/academic-stage/${encodeURIComponent(
              row.year_stage_info.educational_stage_info.name.replaceAll(' ', '-')
            )}*${row.year_stage_info.educational_stage_info.id}/${encodeURIComponent(
              row.year_stage_info.name.replaceAll(' ', '-')
            )}*${row.year_stage_info.id}/${encodeURIComponent(row.name.replaceAll(' ', '-'))}*${row.id}`}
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
              setQrCode(row.id)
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
      minWidth: 200,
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
      flex: 0.3,
      minWidth: 200,
      field: 'year_stage_info.educational_stage_info.name',
      disableColumnMenu: true,
      headerName: locale === 'ar' ? 'المرحلة الدراسية' : 'Educational Stage',
      renderCell: ({ row }) => (
        <Chip
          label={row.year_stage_info.educational_stage_info.name}
          className='!cursor-pointer hover:scale-110 hover:shadow-xl  duration-200'
          component={Link}
          href={`/${locale}/setting/academic-stage/${encodeURIComponent(
            row.year_stage_info.educational_stage_info.name.replaceAll(' ', '-')
          )}*${row.year_stage_info.educational_stage_info.id}`}
          size='small'
          color={
            row.index % 5 === 0
              ? 'primary'
              : row.index % 5 === 1
              ? 'error'
              : row.index % 5 === 2
              ? 'success'
              : row.index % 5 === 3
              ? 'secondary'
              : 'warning'
          }
          variant='outlined'
        />
      )
    },
    {
      flex: 0.3,
      minWidth: 200,
      field: 'year_stage_info.name',
      disableColumnMenu: true,
      headerName: locale === 'ar' ? 'الصف' : 'Grade',
      renderCell: ({ row }) => (
        <Chip
          label={row.year_stage_info.name}
          className='!cursor-pointer hover:scale-110 hover:shadow-xl  duration-200'
          component={Link}
          href={`/${locale}/setting/academic-stage/${encodeURIComponent(
            row.year_stage_info.educational_stage_info.name.replaceAll(' ', '-')
          )}*${row.year_stage_info.educational_stage_info.id}/${encodeURIComponent(
            row.year_stage_info.name.replaceAll(' ', '-')
          )}*${row.year_stage_info.id}`}
          size='small'
          color={
            row.index % 5 === 0
              ? 'primary'
              : row.index % 5 === 1
              ? 'error'
              : row.index % 5 === 2
              ? 'success'
              : row.index % 5 === 3
              ? 'secondary'
              : 'warning'
          }
          variant='outlined'
        />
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

  useEffect(() => {
    setLoading(true)
    const loadingToast = toast.loading(locale === 'ar' ? 'جاري التحميل...' : 'Loading...')
    axiosGet(
      `structure/subject/?page=${paginationModel.page + 1}&page_limit=${paginationModel.pageSize}&search=${search}${
        academicStage ? `&year_stage__educational_stage__id=${academicStage.id}` : ''
      }${grade ? `&year_stage__id=${grade.id}` : ''}`,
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
    axiosDelete(`structure/subject/${deleteOpen}/`, locale)
      .then(res => {
        if (res.status) {
          setDeleteOpen(false)
          setRefresh(prev => prev + 1)
          toast.info(locale === 'ar' ? 'تم حذف المادة بنجاح' : 'Subject deleted successfully')
        }
      })
      .finally(() => {
        setDeleteLoading(false)
      })
  }

  const [open, setOpen] = useState(false)
  const [options, setOptions] = useState([])
  const [inputValue, setInputValue] = useState('')
  const [loadingSearch, setLoadingSearch] = useState(false)

  // Grade
  const [openGrade, setOpenGrade] = useState(false)
  const [optionsGrade, setOptionsGrade] = useState([])
  const [inputValueGrade, setInputValueGrade] = useState('')
  const [loadingSearchGrade, setLoadingSearchGrade] = useState(false)

  const fetchData = useCallback(
    async searchText => {
      try {
        setLoadingSearch(true)
        const response = await axiosGet(`structure/educational-stage/?search=${searchText}`, locale)
        if (response.status) {
          const formattedOptions = response.results.map(item => ({
            id: item.id,
            label: item.name
          }))
          setOptions(formattedOptions)
        }
      } finally {
        setLoadingSearch(false)
      }
    },
    [locale]
  )

  const fetchDataGrade = useCallback(
    async searchText => {
      try {
        setLoadingSearchGrade(true)

        const response = await axiosGet(`structure/year-stage/?search=${searchText}`, locale)
        if (response.status) {
          const formattedOptions = response.results.map(item => ({
            id: item.id,
            label: item.name
          }))
          setOptionsGrade(formattedOptions)
        }
      } finally {
        setLoadingSearchGrade(false)
      }
    },
    [locale]
  )

  // تثبيت الدالة المؤجلة بحيث لا يتم إعادة إنشائها في كل مرة يتغير فيها المكون
  const debouncedFetch = useMemo(() => debounce(fetchData, 500), [fetchData])
  const debouncedFetchGrade = useMemo(() => debounce(fetchDataGrade, 500), [fetchDataGrade])

  useEffect(() => {
    debouncedFetch(inputValue)
  }, [inputValue, debouncedFetch])

  useEffect(() => {
    debouncedFetchGrade(inputValueGrade)
  }, [inputValueGrade, debouncedFetchGrade])

  return (
    <div>
      <DeletePopUp
        open={deleteOpen}
        setOpen={setDeleteOpen}
        handleDelete={handleDelete}
        loadingButton={deleteLoading}
      />

      <AddGroup
        type={'subject'}
        kind='page'
        open={addCategoryOpen}
        setOpen={setAddCategoryOpen}
        setRefresh={setRefresh}
      />

      <ViewQRCode
        open={qrCode}
        setOpen={setQrCode}
        close={() => setQrCode(null)}
        name={data?.find(ele => ele.id === qrCode)?.name}
        DesignCode={DesignCode}
      />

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
              {locale === 'ar' ? 'المواد' : 'Subjects'}
            </Typography>
            <Avatar skin='light' sx={{ width: 30, height: 30 }}>
              {totalRows}
            </Avatar>
          </div>
          {kind === 'owner' && (
            <Button variant='contained' color='primary' onClick={() => setAddCategoryOpen(true)}>
              {locale === 'ar' ? 'إضافة مادة' : 'Add Subject'}
            </Button>
          )}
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
                <div className='w-full '>
                  <CustomTextField
                    id='input'
                    label={locale === 'ar' ? 'البحث' : 'Search'}
                    defaultValue={search}
                    fullWidth
                    ref={inputRef}
                    onBlur={e => {
                      setSearch(e.target.value)
                      if (e.target.value === '') {
                        setStartSearch('')
                      }
                    }}
                  />
                </div>
                <div className='w-full '>
                  <CustomAutocomplete
                    value={academicStage}
                    onChange={(_, newValue) => {
                      setAcademicStage(newValue)
                    }}
                    open={open}
                    onOpen={() => setOpen(true)}
                    onClose={() => setOpen(false)}
                    options={options}
                    loading={loadingSearch}
                    inputValue={inputValue}
                    onInputChange={(_, newInputValue) => {
                      setInputValue(newInputValue)
                    }}
                    renderInput={params => (
                      <CustomTextField
                        {...params}
                        label={locale === 'ar' ? 'المرحلة الدراسية' : 'Educational Stage'}
                        variant='outlined'
                        InputProps={{
                          ...params.InputProps,
                          endAdornment: (
                            <>
                              {loadingSearch ? <CircularProgress color='inherit' size={20} /> : null}
                              {params.InputProps.endAdornment}
                            </>
                          )
                        }}
                      />
                    )}
                  />
                </div>
                <div className='w-full '>
                  <CustomAutocomplete
                    value={grade}
                    onChange={(_, newValue) => {
                      setGrade(newValue)
                    }}
                    open={openGrade}
                    onOpen={() => setOpenGrade(true)}
                    onClose={() => setOpenGrade(false)}
                    options={optionsGrade}
                    loading={loadingSearchGrade}
                    inputValue={inputValueGrade}
                    onInputChange={(_, newInputValue) => {
                      setInputValueGrade(newInputValue)
                    }}
                    renderInput={params => (
                      <CustomTextField
                        {...params}
                        label={locale === 'ar' ? 'الصف' : 'Grade'}
                        variant='outlined'
                        InputProps={{
                          ...params.InputProps,
                          endAdornment: (
                            <>
                              {loadingSearchGrade ? <CircularProgress color='inherit' size={20} /> : null}
                              {params.InputProps.endAdornment}
                            </>
                          )
                        }}
                      />
                    )}
                  />
                </div>
              </div>

              <div className='flex gap-2 justify-end mt-5'>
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
                      setAcademicStage(null)
                      setGrade(null)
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

export default Grade
