import { LoadingButton } from '@mui/lab'
import {
  Avatar,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Skeleton,
  Tooltip,
  Typography
} from '@mui/material'
import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useIntl } from 'react-intl'
import AddQuestion from 'src/Components/AddQuestion'
import Answer from 'src/Components/Answer'
import { axiosGet, axiosPatch } from 'src/Components/axiosCall'
import ImageLoad from 'src/Components/ImageLoad'
import ShowEditor from 'src/Components/ShowEditor'
import VideoView from 'src/Components/Viedo'
import { Player } from 'video-react'
import { UnmountClosed } from 'react-collapse'
import PagnationTable from 'src/Components/TableEdit/PagnationTable'
import IconifyIcon from 'src/@core/components/icon'
import GetTimeinTable from 'src/Components/GetTimeinTable'
import CustomTextField from 'src/@core/components/mui/text-field'
import ViewUserDetails from 'src/Components/ViewUserDetails'
import { isArabic } from 'src/Components/_Shared'
import { toast } from 'react-toastify'

function Lessons() {
  const {
    query: { lessons },
    push
  } = useRouter()
  const { locale } = useIntl()
  const [addQuestionOpen, setAddQuestionOpen] = useState(false)
  const lessonId = lessons.split('*')[1]
  const [loading, setLoading] = useState(true)
  const [lesson, setLesson] = useState(null)
  const [questions, setQuestions] = useState([])
  const educationalStage = lesson?.subject_info?.year_stage_info?.educational_stage_info
  const yearStage = lesson?.subject_info?.year_stage_info
  const subject = lesson?.subject_info
  const [view, setView] = useState('view')
  const [search, setSearch] = useState('')
  const [id, setId] = useState('')
  const [openUserDetails, setOpenUserDetails] = useState(false)
  const inputRef = useRef(null)
  const [startSearch, setStartSearch] = useState(false)
  const [totalQuestions, setTotalQuestions] = useState(0)

  useEffect(() => {
    if (lessonId) {
      axiosGet(`structure/lessons/${lessonId}/`, locale).then(res => {
        if (res.status) {
          setLesson(res.results)
          setLoading(false)
        } else {
          push(`/${locale}/404`)
        }
      })
    }
  }, [lessonId, locale, push])

  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })
  const [loadingUsers, setLoadingUsers] = useState(true)
  const [users, setUsers] = useState([])
  const [totalRows, setTotalRows] = useState(0)
  useEffect(() => {
    if (lessonId && view === 'exam') {
      setLoadingUsers(true)
      axiosGet(
        `structure/lessons/${lessonId}/get_users/?page=${paginationModel.page + 1}&page_limit=${
          paginationModel.pageSize
        }${search ? `&search=${search}` : ''}${id ? `&id=${id}` : ''}`,
        locale
      ).then(res => {
        if (res.status) {
          setUsers(res.results)
          setLoadingUsers(false)
          setTotalRows(res.count)
        } else {
          push(`/${locale}/404`)
        }
      })
    }
  }, [lessonId, locale, push, paginationModel, startSearch, view])

  const [loadingQuestions, setLoadingQuestions] = useState(true)
  const [loadingMoreQuestions, setLoadingMoreQuestions] = useState(false)
  const [nextPage, setNextPage] = useState(null)

  const [page, setPage] = useState(1)

  useEffect(() => {
    if (lessonId) {
      setLoadingMoreQuestions(true)
      axiosGet(`structure/questions/?lesson__id=${lessonId}&page=${page}&page_limit=${10}`, locale).then(res => {
        if (res.status) {
          setQuestions(prev => [...prev, ...res.results])
          setLoadingQuestions(false)
          setLoadingMoreQuestions(false)
          setNextPage(res.next)
          setTotalQuestions(res.count)
        }
      })
    }
  }, [page, lessonId, locale])

  const [loadingMoreAnswers, setLoadingMoreAnswers] = useState(false)
  const [nextPageAnswers, setNextPageAnswers] = useState(null)

  const [pageAnswers, setPageAnswers] = useState(1)
  const [answers, setAnswers] = useState([])
  const [totalAnswers, setTotalAnswers] = useState(0)
  const [loadingAnswers, setLoadingAnswers] = useState(true)

  const getAnswers = useCallback(
    first => {
      setLoadingAnswers(true)
      axiosGet(
        `structure/answer-sheet/?question__lesson__id=${lessonId}&correct=pending&page=${pageAnswers}&page_limit=${12}`,
        locale
      )
        .then(res => {
          if (res.status) {
            if (first) {
              setAnswers(res.results)
            } else {
              setAnswers(prev => [...prev, ...res.results])
            }
            setNextPageAnswers(res.next)
            setTotalAnswers(res.count)
            setLesson(prev => ({
              ...prev,
              more_num_details: {
                ...prev.more_num_details,
                num_of_pending_answers: res.count
              }
            }))
          }
        })
        .finally(() => {
          setLoadingAnswers(false)
          setLoadingMoreAnswers(false)
        })
    },
    [lessonId, locale, pageAnswers]
  )

  useEffect(() => {
    if (lessonId) {
      if (lessonId && view === 'correct') {
        getAnswers()
      }
    }
  }, [pageAnswers, lessonId, locale, getAnswers, view, pageAnswers])

  const poster = lesson?.poster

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
      headerName: locale === 'ar' ? 'كل الاختبارات' : 'All Exams',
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
              setOpenUserDetails(row)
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
      flex: 0.2,
      minWidth: 150,
      field: 'result_last_practice.percent',
      disableColumnMenu: true,
      headerName: locale === 'ar' ? 'الدرجة' : 'Score',
      renderCell: ({ row }) => (
        <Typography variant='subtitle2' sx={{ fontWeight: 500, color: 'text.secondary' }}>
          {row.result_last_practice?.percent?.toFixed(2)}%
        </Typography>
      )
    },
    {
      flex: 0.2,
      minWidth: 150,
      field: 'result_last_practice.date',
      disableColumnMenu: true,
      headerName: locale === 'ar' ? 'تاريخ الاختبار' : 'Date of exam',
      renderCell: ({ row }) => (
        <Typography variant='subtitle2' sx={{ fontWeight: 500, color: 'text.secondary' }}>
          <GetTimeinTable data={row.result_last_practice.date} />
        </Typography>
      )
    }
  ]

  const [loadingSwitch, setLoadingSwitch] = useState(false)

  const [correctOpen, setCorrectOpen] = useState(false)
  const [loadingCorrect, setLoadingCorrect] = useState(false)

  return (
    <div>
      <Dialog
        sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
        fullWidth
        maxWidth='sm'
        scroll='body'
        open={Boolean(correctOpen)}
        onClose={() => setCorrectOpen(false)}
      >
        <DialogTitle>
          <Typography variant='h3'>{locale === 'ar' ? 'هل انت متاكد' : 'Are you sure ?'}</Typography>
        </DialogTitle>
        <DialogContent>
          <div className='flex gap-2 justify-center'>
            <LoadingButton
              loading={loadingCorrect}
              variant='contained'
              color='primary'
              onClick={() => {
                setLoadingCorrect(true)
                const loadToast = toast.loading(locale === 'ar' ? 'جاري التصحيح' : 'Correcting...')
                axiosPatch(`structure/answer-sheet/${correctOpen.id}/`, locale, {
                  correct: correctOpen.correct
                })
                  .then(res => {
                    if (res.status) {
                      toast.update(loadToast, {
                        render: locale === 'ar' ? 'تم التصحيح' : 'Corrected',
                        isLoading: false,
                        type: 'success'
                      })
                      setCorrectOpen(false)
                      setAnswers(prev =>
                        prev.map(ans => (ans.id === correctOpen.id ? { ...ans, correct: correctOpen.correct } : ans))
                      )
                      setLesson(prev => ({
                        ...prev,
                        more_num_details: {
                          ...prev.more_num_details,
                          num_of_pending_answers: prev.more_num_details.num_of_pending_answers - 1
                        }
                      }))
                    }
                  })
                  .finally(() => {
                    setLoadingCorrect(false)
                    toast.dismiss(loadToast)
                  })
              }}
            >
              {locale === 'ar' ? 'ارسال' : 'Submit'}
            </LoadingButton>
            <LoadingButton variant='contained' color='error' onClick={() => setCorrectOpen(false)}>
              {locale === 'ar' ? 'إلغاء' : 'Cancel'}
            </LoadingButton>
          </div>
        </DialogContent>
      </Dialog>
      <AddQuestion open={addQuestionOpen} setOpen={setAddQuestionOpen} />
      <div className='mb-1'>
        <Breadcrumbs aria-label='breadcrumb'>
          <Link underline='hover' color='inherit' href={`/${locale}/setting/academic-stage`}>
            {locale === 'ar' ? 'المرحلة الدراسية' : 'Educational Stage'}
          </Link>
          <Link
            underline='hover'
            color='inherit'
            href={`/${locale}/setting/academic-stage/${encodeURIComponent(educationalStage?.name)}*${
              educationalStage?.id
            }`}
          >
            {loading ? (
              <Skeleton variant='text' width={100} height={20} sx={{ fontSize: '1rem' }} />
            ) : (
              educationalStage?.name
            )}
          </Link>
          <Link
            underline='hover'
            color='inherit'
            href={`/${locale}/setting/academic-stage/${encodeURIComponent(educationalStage?.name)}*${
              educationalStage?.id
            }/${encodeURIComponent(yearStage?.name)}*${yearStage?.id}`}
          >
            {loading ? <Skeleton variant='text' width={100} height={20} sx={{ fontSize: '1rem' }} /> : yearStage?.name}
          </Link>
          <Link
            underline='hover'
            color='inherit'
            href={`/${locale}/setting/academic-stage/${encodeURIComponent(educationalStage?.name)}*${
              educationalStage?.id
            }/${encodeURIComponent(yearStage?.name)}*${yearStage?.id}/${encodeURIComponent(subject?.name)}*${
              subject?.id
            }`}
          >
            {loading ? <Skeleton variant='text' width={100} height={20} sx={{ fontSize: '1rem' }} /> : subject?.name}
          </Link>

          <Typography sx={{ color: 'text.primary' }}>
            {loading ? <Skeleton variant='text' width={100} height={20} sx={{ fontSize: '1rem' }} /> : lesson?.title}
          </Typography>
        </Breadcrumbs>
        {loading ? (
          <div className='flex flex-col gap-5'>
            <Skeleton variant='rectangular' width='100%' height='400px' sx={{ borderRadius: '10px' }} />
            <Skeleton variant='rectangular' width='100%' height='400px' sx={{ borderRadius: '10px' }} />
            <Skeleton variant='rectangular' width='100%' height='400px' sx={{ borderRadius: '10px' }} />
          </div>
        ) : (
          <>
            <Card className='w-[100%]  py-4 '>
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
                    {lesson?.title}

                    {loading && <Skeleton variant='text' width={100} height={40} sx={{ fontSize: '1rem' }} />}
                  </Typography>
                  <Avatar skin='light' sx={{ width: 30, height: 30 }}>
                    {view === 'exam' ? totalRows : ''}
                    {view === 'view' ? totalQuestions : ''}
                    {view === 'correct' ? totalAnswers : ''}
                  </Avatar>
                </div>
                <Button variant='contained' color='primary' onClick={() => setAddQuestionOpen(lesson?.id)}>
                  {locale === 'ar' ? 'إضافة سؤال' : 'Add Question'}
                </Button>
              </CardContent>
            </Card>
            <div className='py-5 flex gap-2 w-fit mx-auto flex-wrap'>
              <Button
                variant={view === 'view' ? 'contained' : 'outlined'}
                color='primary'
                onClick={() => {
                  if (view !== 'view') {
                    setLoadingSwitch(true)
                    setView('')
                    setTimeout(() => {
                      setView('view')
                      setLoadingSwitch(false)
                    }, 1000)
                  }
                }}
              >
                {locale === 'ar' ? 'عرض الدرس' : 'View Lesson'}
              </Button>
              <Button
                variant={view === 'exam' ? 'contained' : 'outlined'}
                color='primary'
                onClick={() => {
                  if (view !== 'exam') {
                    setLoadingSwitch(true)
                    setLoadingUsers(true)
                    setView('')

                    setTimeout(() => {
                      setView('exam')
                      setLoadingSwitch(false)
                    }, 1000)
                  }
                }}
              >
                {locale === 'ar' ? 'الاختبارات / التمارين' : 'Exams/Practices'} (
                {lesson?.more_num_details?.num_of_users ?? 0})
              </Button>
              <Button
                variant={view === 'correct' ? 'contained' : 'outlined'}
                color='primary'
                onClick={() => {
                  if (view !== 'correct') {
                    setLoadingAnswers(true)
                    setPageAnswers(1)
                    setLoadingSwitch(true)
                    setView('')
                    setAnswers([])
                    setNextPageAnswers(null)
                    setTimeout(() => {
                      setView('correct')
                      setLoadingSwitch(false)
                    }, 1000)
                  }
                }}
              >
                {locale === 'ar' ? 'تصحيح الاسئلة' : 'Questions correction '} (
                {lesson?.more_num_details?.num_of_pending_answers ?? 0})
              </Button>
            </div>
            {loadingSwitch && (
              <div className='flex justify-center items-center mt-5'>
                <CircularProgress />
              </div>
            )}
            <UnmountClosed isOpened={view === 'view'}>
              <Card
                sx={{
                  py: '0 !important'
                }}
                className='w-[100%]   mb-5 py-4 '
              >
                <CardContent>
                  <div className='min-h-[400px]'>
                    {loading ? (
                      <Skeleton variant='rectangular' width='100%' height='400px' sx={{ borderRadius: '10px' }} />
                    ) : poster ? (
                      <div className='' style={{ direction: 'ltr' }}>
                        <Player src={lesson?.content_file} poster={poster} />
                      </div>
                    ) : (
                      <ImageLoad
                        src={lesson?.content_file}
                        notFound={lesson?.content_file ? false : true}
                        alt={lesson?.title}
                        stop={lesson?.content_file ? false : true}
                        className='!w-[100%] !h-[400px] object-cover rounded-md'
                      />
                    )}
                  </div>
                </CardContent>
              </Card>
              {lesson?.description && (
                <Card
                  sx={{
                    py: '0 !important'
                  }}
                  className='w-[100%]  mb-5 py-4 '
                >
                  <CardContent>
                    <div className='mb-4'>
                      <Typography variant='h5' sx={{ color: 'primary.main', fontWeight: 'bold' }}>
                        {locale === 'ar' ? 'الوصف' : 'Description'}
                      </Typography>
                    </div>
                    <ShowEditor initialTemplateName={lesson?.description} />
                  </CardContent>
                </Card>
              )}
              {lesson?.created_files?.length > 0 && (
                <Card
                  sx={{
                    py: '0 !important'
                  }}
                  className='w-[100%]  mb-5 py-4 '
                >
                  <CardContent>
                    <div className=''>
                      <Typography variant='h5' sx={{ color: 'primary.main', fontWeight: 'bold' }}>
                        {locale === 'ar' ? 'الملفات' : 'Files'}
                      </Typography>
                    </div>
                    <div className='flex flex-wrap gap-2 mt-4'>
                      {lesson?.files?.map(file => (
                        <div key={file.id}>
                          <Button component={Link} href={file.file} target='_blank' variant='outlined'>
                            {file.file.split('/uploads/')[1].length > 30
                              ? file.file.split('/uploads/')[1].slice(0, 30) +
                                '.' +
                                file.file.split('/uploads/')[1].split('.')[1]
                              : file.file.split('/uploads/')[1]}
                          </Button>
                        </div>
                      ))}
                    </div>
                    {lesson?.created_files?.length === 0 && (
                      <Typography variant='body1' sx={{ color: 'text.secondary' }}>
                        {locale === 'ar' ? 'لا يوجد ملفات' : 'No files'}
                      </Typography>
                    )}
                  </CardContent>
                </Card>
              )}
              {lesson?.links && JSON.parse(lesson?.links).length > 0 && (
                <Card className='my-5'>
                  <CardContent>
                    <Typography variant='h5' sx={{ color: 'primary.main', fontWeight: 'bold' }}>
                      {locale === 'ar' ? 'الفيديوهات' : 'Videos'}
                    </Typography>
                    <div className='mt-4 '>
                      <VideoView videoPlayers={JSON.parse(lesson?.links)} type={'single'} />
                    </div>
                  </CardContent>
                </Card>
              )}
              {lesson?.notes && lesson?.notes !== 'undefined' && (
                <Card>
                  <CardContent>
                    <Typography variant='h5' sx={{ color: 'primary.main', fontWeight: 'bold' }}>
                      {locale === 'ar' ? 'الملاحظات' : 'Notes'}
                    </Typography>
                    <div className='mt-4'></div>

                    {lesson?.notes}
                  </CardContent>
                </Card>
              )}
              {loadingQuestions ? (
                <div className='my-5'>
                  <Skeleton variant='rectangular' width='100%' height='400px' sx={{ borderRadius: '10px' }} />
                </div>
              ) : (
                questions?.length > 0 && (
                  <Card className='my-5'>
                    <CardContent>
                      <Typography variant='h5' sx={{ color: 'primary.main', fontWeight: 'bold' }}>
                        {locale === 'ar' ? 'الأسئلة' : 'Questions'}
                      </Typography>
                      <div className='mt-4'></div>

                      {questions?.map((qu, i) => (
                        <Answer i={i} qu={qu} key={i} setQuestions={setQuestions} />
                      ))}
                      {nextPage && (
                        <div className='flex justify-center items-center mt-5'>
                          <LoadingButton
                            loading={loadingMoreQuestions}
                            variant='contained'
                            color='primary'
                            onClick={() => setPage(page + 1)}
                          >
                            {locale === 'ar' ? 'تحميل المزيد' : 'Load More'}
                          </LoadingButton>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )
              )}
            </UnmountClosed>
            <UnmountClosed isOpened={view === 'exam'}>
              <ViewUserDetails open={openUserDetails} setOpen={setOpenUserDetails} lessonId={lessonId} />
              <Card
                sx={{
                  py: '20px !important'
                }}
                className='w-[100%]   mb-5 py-4 '
              >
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
                          setPaginationModel({ page: 0, pageSize: 10 })
                          inputRef.current.value = ''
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
              </Card>
            </UnmountClosed>
            <UnmountClosed isOpened={view === 'correct'}>
              <ViewUserDetails open={openUserDetails} setOpen={setOpenUserDetails} lessonId={lessonId} />
              <Card
                sx={{
                  py: '20px !important'
                }}
                className='w-[100%]   mb-5 py-4 '
              >
                {loadingAnswers && (
                  <div className='flex justify-center items-center mt-5 '>
                    <CircularProgress />
                  </div>
                )}

                {answers.length === 0 && !loadingAnswers ? (
                  <div className='flex justify-center items-center '>
                    <Typography variant='body1' sx={{ color: 'text.secondary' }}>
                      {locale === 'ar' ? 'لا يوجد اجابات' : 'No answers'}
                    </Typography>
                  </div>
                ) : (
                  <div className='columns-1 md:columns-2  lg:columns-3 gap-4 p-4 '>
                    {answers.map((ans, index) => (
                      <div
                        key={ans.id}
                        className='break-inside-avoid   p-4 rounded shadow border border-main-color border-dashed mb-4 relative'
                      >
                        <div className='flex justify-end items-center gap-1 mb-2 sticky top-0 '>
                          <div className=' flex-1 text-2xl text-main-color'>{index + 1}-</div>
                          {ans.correct === 'pending' && (
                            <>
                              <div className='w-[30px] h-[30px] bg-green-500 rounded-full'>
                                <Tooltip title={locale === 'ar' ? 'تصحيح' : 'Correct'}>
                                  <IconButton
                                    size='small'
                                    onClick={() => setCorrectOpen({ id: ans.id, correct: 'true' })}
                                  >
                                    <IconifyIcon icon='tabler:check' color='white' />
                                  </IconButton>
                                </Tooltip>
                              </div>
                              <div className='w-[30px] h-[30px] bg-red-500 rounded-full'>
                                <Tooltip title={locale === 'ar' ? 'غير صحيح' : 'Incorrect'}>
                                  <IconButton
                                    size='small'
                                    onClick={() => setCorrectOpen({ id: ans.id, correct: 'false' })}
                                  >
                                    <IconifyIcon icon='mdi:close' color='white' />
                                  </IconButton>
                                </Tooltip>
                              </div>
                            </>
                          )}
                        </div>
                        <div className=' bg-main-color rounded-md mb-2 text-white text-center p-2'>
                          {ans.question.text ? (
                            <div className='text-center'>{ans.question.text}</div>
                          ) : (
                            <ImageLoad src={ans.question.file} alt='answer' className='w-[100px] h-[100px]' />
                          )}
                        </div>

                        <div className='relative py-1'>
                          {ans.correct !== 'pending' && (
                            <div
                              className={`absolute inset-0 z-10 py-1 ${
                                ans.correct === 'true' ? 'bg-green-500' : 'bg-red-500'
                              } text-white text-center flex justify-center items-center`}
                            >
                              {locale === 'ar' ? 'تم تصيحيح الاجابة' : 'This Answer has been Corrected'}
                            </div>
                          )}
                          {ans.question.des && (
                            <div className=' bg-main-color rounded-md mb-2 text-white text-center p-2 flex flex-col gap-2 '>
                              <span className='text-center'>{locale === 'ar' ? 'الوصف' : 'Description'}</span>
                              <div className='text-center'>{ans.question.des}</div>
                            </div>
                          )}
                          <div className='flex-1 '>
                            {ans?.file_answers ? (
                              <ImageLoad
                                src={ans.file_answers}
                                alt='answer'
                                className='h-[300px] object-contain p-2 bg-white w-full'
                              />
                            ) : (
                              <div style={{ direction: isArabic(ans.text_answers, locale) ? 'rtl' : 'ltr' }}>
                                {ans.text_answers}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {nextPageAnswers && (
                  <div className='flex justify-center items-center mt-5'>
                    <LoadingButton
                      loading={loadingMoreAnswers}
                      variant='contained'
                      color='primary'
                      onClick={() => {
                        setLoadingMoreAnswers(true)
                        setPageAnswers(prev => prev + 1)
                      }}
                    >
                      {locale === 'ar' ? 'تحميل المزيد' : 'Load More'}
                    </LoadingButton>
                  </div>
                )}
              </Card>
            </UnmountClosed>
          </>
        )}
      </div>
    </div>
  )
}

export default Lessons
