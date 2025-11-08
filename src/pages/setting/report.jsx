import {
  Avatar,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  IconButton,
  Skeleton,
  Tooltip,
  Typography
} from '@mui/material'
import { Box, useTheme } from '@mui/system'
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
import AddReport from 'src/Components/AddReport/AddReport'
import { debounce } from 'lodash'
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import ApexAreaChart from 'src/Components/ApexAreaChart'
import ChartjsBarChart from 'src/Components/ChartjsBarChart'
import CardStatisticsStatistics from 'src/Components/CardStatisticsStatistics'
import { format } from 'date-fns'

function Report() {
  const { messages, locale } = useIntl()
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState([])
  const [totalRows, setTotalRows] = useState(0)
  const [search, setSearch] = useState('')
  const [startSearch, setStartSearch] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const [optionsGroup, setOptionsGroup] = useState([])
  const [loadingSearchGroup, setLoadingSearchGroup] = useState(false)
  const [inputValueGroup, setInputValueGroup] = useState('')
  const [student, setStudent] = useState(null)
  const [openStudent, setOpenStudent] = useState(false)

  const fetchDataGroup = useCallback(
    async searchText => {
      try {
        setLoadingSearchGroup(true)

        const response = await axiosGet(
          `auth/users/?kind=student&kind=teacher&search=${searchText ?? ''}&page=${
            paginationModel.page + 1
          }&page_limit=${paginationModel.pageSize}`,
          locale
        )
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
      minWidth: 150,
      field: 'money',
      disableColumnMenu: true,

      headerName: locale === 'ar' ? 'المبلغ' : 'Money',
      renderCell: ({ row }) => (
        <Typography
          className={`${row.kind === 'positive' ? '!text-green-500' : '!text-red-500'}`}
          variant='subtitle2'
          sx={{ fontWeight: 500, color: 'text.secondary' }}
        >
          {row.money} {locale === 'ar' ? 'ج.م' : 'EGP'}
        </Typography>
      )
    },

    {
      flex: 0.4,
      minWidth: 200,
      field: 'description',
      disableColumnMenu: true,
      headerName: locale === 'ar' ? 'الوصف' : 'Description',
      renderCell: ({ row }) => (
        <Typography variant='subtitle2' sx={{ fontWeight: 500, color: 'text.secondary' }}>
          {row.description}
        </Typography>
      )
    },
    {
      flex: 0.9,
      minWidth: 300,
      field: 'user_info.first_name',
      disableColumnMenu: true,
      headerName: locale === 'ar' ? 'المستخدم' : 'User',
      renderCell: ({ row }) =>
        row.user_info ? (
          <div className='flex gap-2 items-center'>
            <div className=''>
              <ImageLoad
                src={row.user_info.image}
                notFound={row.user_info.image ? false : true}
                alt={row.user_info.name}
                stop={row.user_info.image ? false : true}
                className='!w-[50px] !h-[50px] object-cover rounded-full'
              />
            </div>
            <div className=''>
              <div className='capitalize'>
                {row.user_info.first_name} {row.user_info.second_name}
              </div>
              <div className=''>{row.user_info.email}</div>
              <div className='mt-2'></div>
              <Chip
                color={row.user_info.kind !== 'student' ? 'success' : 'error'}
                label={
                  row.user_info.kind === 'student'
                    ? locale === 'ar'
                      ? 'طالب'
                      : 'Student'
                    : locale === 'ar'
                    ? 'مدرس'
                    : 'Teacher'
                }
                size='small'
              />
            </div>
          </div>
        ) : (
          <Chip label={locale === 'ar' ? 'لا يوجد' : 'Not Found'} size='small' />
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
      minWidth: 80,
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
  useEffect(() => {
    setLoading(true)
    const loadingToast = toast.loading(locale === 'ar' ? 'جاري التحميل...' : 'Loading...')
    axiosGet(
      `auth/money-report/?page=${paginationModel.page + 1}&page_limit=${paginationModel.pageSize}&search=${search}${
        student ? `&user__id=${student.id}` : ''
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

  useEffect(() => {
    debouncedFetchGroup(inputValueGroup ?? ' ')
  }, [inputValueGroup, debouncedFetchGroup])

  const handleDelete = () => {
    setDeleteLoading(true)
    axiosDelete(`auth/money-report/${deleteOpen}/`, locale)
      .then(res => {
        if (res.status) {
          setDeleteOpen(false)
          setRefresh(prev => prev + 1)
          toast.info(locale === 'ar' ? 'تم حذف التقرير بنجاح' : 'Report deleted successfully')
        }
      })
      .finally(() => {
        setDeleteLoading(false)
      })
  }
  const [totalData, setTotalData] = useState([])
  const [totalLoading, setTotalLoading] = useState(true)
  useEffect(() => {
    setTotalLoading(true)
    axiosGet(`auth/money-report/get-total/`, locale)
      .then(res => {
        if (res.status) {
          setTotalData(res.results)
        }
      })
      .finally(() => {
        setTotalLoading(false)
      })
  }, [])

  const [profit, setProfit] = useState({})
  const [profitLoading, setProfitLoading] = useState(true)

  const [startDate, setStartDate] = useState({
    start: null,
    end: null
  })
  useEffect(() => {
    if ((startDate.start && startDate.end) || (!startDate.start && !startDate.end)) {
      setProfitLoading(true)
      axiosGet(
        `auth/money-report/get-annual-monthly/${
          startDate.start && startDate.end
            ? `?start_from=${format(startDate.start, 'yyyy-MM-dd')}&end_to=${format(startDate.end, 'yyyy-MM-dd')}`
            : ''
        }`,
        locale
      )
        .then(res => {
          if (res.status) {
            setProfit(res.results)
          }
        })
        .finally(() => {
          setProfitLoading(false)
        })
    }
  }, [startDate])

  const [daily, setDaily] = useState({})
  const [dailyLoading, setDailyLoading] = useState(true)

  const [dailyDate, setDailyDate] = useState({
    start: null,
    end: null
  })

  console.log(daily)
  useEffect(() => {
    if ((dailyDate.start && dailyDate.end) || (!dailyDate.start && !dailyDate.end)) {
      setDailyLoading(true)
      axiosGet(
        `auth/money-report/get-daily-report/${
          dailyDate.start && dailyDate.end
            ? `?start_from=${format(dailyDate.start, 'yyyy-MM-dd')}&end_to=${format(dailyDate.end, 'yyyy-MM-dd')}`
            : ''
        }`,
        locale
      )
        .then(res => {
          if (res.status) {
            setDaily(res.results)
          }
        })
        .finally(() => {
          setDailyLoading(false)
        })
    }
  }, [dailyDate])

  const theme = useTheme()

  return (
    <div>
      <DeletePopUp
        open={deleteOpen}
        setOpen={setDeleteOpen}
        handleDelete={handleDelete}
        loadingButton={deleteLoading}
      />
      <AddReport open={addCategoryOpen} setOpen={setAddCategoryOpen} setRefresh={setRefresh} />
      <Box sx={{ mb: 4 }}>
        <div className='mb-3 relative'>
          {totalLoading && (
            <div
              className='absolute top-0 left-0 w-full h-full z-10 rounded-lg overflow-hidden'
              style={{ backgroundColor: theme.palette.background.default }}
            >
              <Skeleton variant='rectangular' height={'100%'} className='' />
            </div>
          )}
          <CardStatisticsStatistics data={totalData} />
        </div>
        <div className='flex flex-col md:flex-row gap-3 w-full'>
          <div className='w-full md:w-1/2 relative'>
            {dailyLoading && (
              <div
                className='absolute top-0 left-0 w-full h-full z-10 rounded-lg overflow-hidden'
                style={{ backgroundColor: theme.palette.background.default }}
              >
                <Skeleton variant='rectangular' height={'100%'} className='' />
              </div>
            )}
            <ApexAreaChart data={daily} setDailyDate={setDailyDate} dailyDate={dailyDate} />
          </div>
          <div className='w-full md:w-1/2 relative'>
            {profitLoading && (
              <div
                className='absolute top-0 left-0 w-full h-full z-10 rounded-lg overflow-hidden'
                style={{ backgroundColor: theme.palette.background.default }}
              >
                <Skeleton variant='rectangular' height={'100%'} className='' />
              </div>
            )}
            <ChartjsBarChart data={profit} setStartDate={setStartDate} startDate={startDate} />
          </div>
        </div>
      </Box>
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
              {locale === 'ar' ? 'التقارير' : 'Reports'}
            </Typography>
            <Avatar skin='light' sx={{ width: 30, height: 30 }}>
              {totalRows}
            </Avatar>
          </div>
          <Button variant='contained' color='primary' onClick={() => setAddCategoryOpen(true)}>
            {locale === 'ar' ? 'إضافة تقرير' : 'Add Report'}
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
              className='px-5 ~~ mb-5 || flex ~~ flex-col  items-center lg:items-end w-full || lg:flex-row || gap-5'
            >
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
                    label={locale === 'ar' ? 'المستخدم' : 'User'}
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

              <div className='flex gap-2'>
                <LoadingButton loading={loading} variant='contained' type='submit' color='primary'>
                  {locale === 'ar' ? 'بحث' : 'Search'}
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
                      setStudent(null)
                      setInputValueGroup('')
                    }}
                  >
                    {locale === 'ar' ? 'إعادة تعين' : 'Reset'}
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

export default Report
