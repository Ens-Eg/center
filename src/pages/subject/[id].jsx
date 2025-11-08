import React, { useEffect, useState } from 'react'
import BlankLayout from 'src/@core/layouts/BlankLayout'
import { useRouter } from 'next/router'
import { useIntl } from 'react-intl'
import { axiosGet } from 'src/Components/axiosCall'
import { buildStyles, CircularProgressbar } from 'react-circular-progressbar'
import { CiShare2 } from 'react-icons/ci'
import { IoIosArrowForward } from 'react-icons/io'
import { IoClose } from 'react-icons/io5'
import { getUrlPageName } from 'src/Components/_Shared'
import Link from 'next/link'
import VideoView from 'src/Components/Viedo'
import GetTimeinTable from 'src/Components/GetTimeinTable'
import { WiTime4 } from 'react-icons/wi'
import ShowEditor from 'src/Components/ShowEditor'
import Collapse from '@kunukn/react-collapse'
import { Button, CircularProgress, useMediaQuery } from '@mui/material'

function Sub() {
  const { query, push, replace } = useRouter()
  const { id, lesson } = query
  const { locale } = useIntl()
  const [subject, setSubject] = useState(null)
  const [lessons, setLessons] = useState([])
  const [active, setActive] = useState('overview')
  const lessonId = lesson?.split('*')?.at(-1)
  const idFinal = id?.split('*')?.at(-1)
  const smallScreen = useMediaQuery('(max-width: 1300px)')
  const [content, setContent] = useState(true)
  const [isSmallScreen, setIsSmallScreen] = useState(false)

  useEffect(() => {
    if (smallScreen) {
      setContent(false)
    }
    setIsSmallScreen(smallScreen)
  }, [smallScreen])

  useEffect(() => {
    setActive('overview')
    if (idFinal) {
      try {
        Promise.all([
          axiosGet(`structure/subject/${idFinal}/`, locale),
          axiosGet(`structure/lessons/?subject__id=${idFinal}`, locale)
        ]).then(([subjectRes, lessonsRes]) => {
          if (subjectRes.status && lessonsRes.status) {
            setSubject(subjectRes.results)
            setLessons(lessonsRes.results)
            const firstLesson = lessonsRes.results[0]
            if (!lesson) {
              replace(
                `/${locale}/subject/${getUrlPageName(subjectRes.results.name)}*${idFinal}?lesson=${getUrlPageName(
                  firstLesson.title
                )}*${firstLesson.id}`
              )
            }
          }
        })
      } catch (error) {
        console.log(error)
      }
    }
  }, [locale, lesson, push, idFinal])

  const [lessonData, setLessonData] = useState(null)
  const [loadingLesson, setLoadingLesson] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    if (lessonId) {
      setLoadingLesson(true)
      axiosGet(`structure/lessons/${lessonId}/`, locale).then(res => {
        if (res.status) {
          setLoadingLesson(false)
          if (!res.results?.can_view) {
            setError(true)

            return
          }
          setError(false)
          setLessonData(res.results)

          return
        }

        push(`/${locale}/404`)
      })
    }
  }, [lessonId, locale, push])
  const [view, setView] = useState(false)

  const videoYoutube = lessonData?.links ? JSON.parse(lessonData?.links) : []
  if (lessonData?.content_file) {
    videoYoutube.unshift(lessonData?.content_file)
  }

  return (
    <section
      onClick={e => {
        if (!e.target.closest('.share-btn')) {
          setView(false)
        }
      }}
      className='text-[#333] min-h-screen bg-white'
    >
      <header className='Header bg-[#1e1e28]  text-white '>
        <div className='container flex justify-between items-center py-4'>
          <div className='flex items-center'>
            <h2 className='inline-block text-xl font-bold border-gray-600 border-solid border-e pe-6 me-6'>LOGO</h2>
            <div className='flex gap-2 items-center'>{subject?.name}</div>
          </div>
          <div className='flex gap-5 items-center'>
            <button onClick={() => setView(!view)} className='flex relative gap-2 items-center share-btn'>
              <div
                style={{
                  boxShadow: '0 0 0 1px #d1d2e0, 0 2px 4px rgba(6, 17, 118, 0.08), 0 4px 12px rgba(6, 17, 118, 0.08)'
                }}
                className={`absolute  z-30 top-[calc(100%+10px)] left-0 text-nowrap w-fit px-4 py-2 flex items-center justify-center duration-300 bg-white rounded-md ${
                  view ? 'opacity-100 visible' : 'opacity-0 invisible'
                }`}
              >
                <p className='text-[#333]'>1 of 15 complete.</p>
              </div>

              <div className='!w-10 h-10'>
                <CircularProgressbar
                  value={50}
                  strokeWidth={5}
                  text={`${50}%`}
                  styles={buildStyles({
                    textSize: '25px',
                    pathColor: '#c0c4fc',
                    textColor: '#c0c4fc',
                    trailColor: '#595c73'
                  })}
                />
              </div>
              <h2>{locale === 'ar' ? 'تقدمك' : 'Your Progress'}</h2>
            </button>
            <div className='flex gap-2 items-center p-2 rounded-full border-2 border-gray-600'>
              <button
                onClick={() => push(`/${locale}/study`)}
                title={locale === 'ar' ? 'الرجوع' : 'Back'}
                className='p-1 text-xl rounded-full border-2 border-gray-600 duration-300 hover:bg-gray-600 hover:text-white'
              >
                <IoIosArrowForward />
              </button>
            </div>
          </div>
        </div>
      </header>
      <section className='flex'>
        <div className={`${content ? 'w-[calc(100%-30rem)]' : 'w-full'} `}>
          {error ? (
            <div className='flex justify-center items-center h-full'>
              <p className='text-gray-500'>
                {locale === 'ar'
                  ? 'يجب اجتياز الاختبارات المطلوبة لفتح الدرس'
                  : 'You must pass the required quizzes to pass the lesson'}
              </p>
            </div>
          ) : (
            <>
              {loadingLesson ? (
                <div className='flex justify-center items-center h-full'>
                  <CircularProgress />
                </div>
              ) : (
                <VideoView type='video' videoPlayers={videoYoutube} poster={lessonData?.poster} />
              )}
              <div
                style={{
                  boxShadow: `inset 0 -1px 0 0 #d1d2e0`
                }}
                className='flex mx-4'
              >
                <button
                  onClick={() => setActive('overview')}
                  className={`capitalize || py-2 || px-4 border-b-2 border-transparent || text-xl text-[#595c73] || ${
                    active === 'overview' ? 'text-[#2a2b3f] !border-[#2a2b3f]' : ''
                  }`}
                >
                  {locale === 'ar' ? 'ملخص المادة' : 'Overview'}
                </button>
                <button
                  onClick={() => setActive('files')}
                  className={`capitalize || py-2 || px-4 border-b-2 border-transparent || text-xl text-[#595c73] || ${
                    active === 'files' ? 'text-[#2a2b3f] !border-[#2a2b3f]' : ''
                  }`}
                >
                  {locale === 'ar' ? 'ملفات المادة' : 'Files'}
                </button>
                <button
                  onClick={() => setActive('quiz')}
                  className={`capitalize || py-2 || px-4 border-b-2 border-transparent || text-xl text-[#595c73] || ${
                    active === 'quiz' ? 'text-[#2a2b3f] !border-[#2a2b3f]' : ''
                  }`}
                >
                  {locale === 'ar' ? 'اختبار المادة' : 'Quiz'}
                </button>
              </div>
              <Collapse transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`} isOpen={active === 'overview'}>
                <div
                  className='py-5 mx-4'
                  style={{
                    boxShadow: `inset 0 -1px 0 0 #d1d2e0`
                  }}
                >
                  <h2 className='text-2xl font-bold capitalize'>{lessonData?.title}</h2>
                  <div className='flex gap-1 items-center mt-2 text-sm capitalize'>
                    <WiTime4 className='text-xl' />
                    {locale === 'ar' ? 'ترايخ النشر' : 'Published at'} <GetTimeinTable data={lessonData?.created_at} />
                  </div>
                  <div className='flex gap-1 items-center mt-2 text-sm capitalize'>
                    <WiTime4 className='text-xl' />
                    {locale === 'ar' ? 'آخر تحديث' : 'Last Update'} <GetTimeinTable data={lessonData?.updated_at} />
                  </div>
                </div>
                {lessonData?.description && (
                  <div
                    className='flex gap-2 items-center py-5 mx-4'
                    style={{
                      boxShadow: `inset 0 -1px 0 0 #d1d2e0`
                    }}
                  >
                    <div className='w-[30%]'>{locale === 'ar' ? 'الوصف' : 'Description'}</div>
                    <div className='customView || white'>
                      <ShowEditor initialTemplateName={lessonData?.description} />
                    </div>
                  </div>
                )}
              </Collapse>
              <Collapse transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`} isOpen={active === 'files'}>
                <div className='py-5 mx-4'>
                  <h2 className='text-2xl font-bold capitalize'>{locale === 'ar' ? 'ملفات المادة' : 'Files'}</h2>
                  <div className='flex flex-wrap gap-2 mt-4'>
                    {lessonData?.files?.map(file => (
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
                  {lessonData?.files?.length === 0 && (
                    <p className='text-gray-500'>{locale === 'ar' ? 'لا يوجد ملفات' : 'No files'}</p>
                  )}
                </div>
              </Collapse>
              <Collapse transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`} isOpen={active === 'quiz'}>
                <div className='py-5 mx-4'>
                  <h2 className='text-2xl font-bold capitalize'>{locale === 'ar' ? 'اختبار المادة' : 'Quiz'}</h2>
                  {lessonData?.num_of_question === 0 ? (
                    <p className='text-gray-500'>{locale === 'ar' ? 'لا يوجد اختبار' : 'No Quiz'}</p>
                  ) : (
                    <Link
                      href={`/${locale}/exam/${lessonData?.id}`}
                      className='block px-4 py-2 mt-4 text-white rounded-md w-fit bg-main-color'
                    >
                      {lessonData?.type_of_question === 'practice'
                        ? locale === 'ar'
                          ? 'ابدا الممارسة'
                          : 'Start Practice'
                        : locale === 'ar'
                        ? 'ابدا الامتحان'
                        : 'Start Exam'}
                    </Link>
                  )}
                </div>
              </Collapse>
            </>
          )}
        </div>
        {content ? (
          <div
            className={`   border-s  border-[#d1d2e0] flex flex-col ${
              isSmallScreen ? 'w-[100%] fixed inset-0 z-[1000] bg-white h-full' : 'w-[30rem] h-[calc(100vh-83.11px)]'
            }`}
          >
            <div style={{ padding: '0.8rem 0.8rem 0.8rem 1.6rem' }} className='border border-[#d1d2e0] border-s-0'>
              <div className='flex justify-between items-center'>
                <h2 className='font-bold'>{locale === 'ar' ? 'محتوى المادة' : 'Subjects Content'}</h2>
                <button onClick={() => setContent(false)} className='text-xl'>
                  <IoClose />
                </button>
              </div>
            </div>
            <div className='flex-1 h-[calc(100vh-83.11px-49.36px)]  overflow-auto'>
              {lessons.map((lesson, index) => (
                <Link
                  onClick={() => {
                    setError(false)
                    setLoadingLesson(true)
                  }}
                  href={`/${locale}/subject/${getUrlPageName(subject?.name)}*${idFinal}?lesson=${getUrlPageName(
                    lesson.title
                  )}*${lesson.id}`}
                  key={index}
                  className={`p-[1.2rem] block w-full text-start font-semibold border-b border-[#d1d2e0] ${
                    lesson.id == lessonId ? 'bg-[#d0d2df]/50' : 'bg-white'
                  }`}
                >
                  <p className='capitalize'>{lesson.title}</p>
                  <p className='text-sm text-gray-500'>
                    {lesson.num_of_question} {locale === 'ar' ? 'محتوى الاختبار' : 'Quiz Content'}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <div className=''>
            <button
              onClick={() => setContent(true)}
              className={` flex items-center z-50 gap-2 text-xl hover:end-0 duration-300 fixed top-[200px] bg-main-color text-white p-3 shadow-md  rounded-md rounded-e-none ${
                locale === 'ar' ? 'end-[-95px]' : 'end-[-110px]'
              }`}
            >
              <IoIosArrowForward className={`${locale !== 'ar' ? 'rotate-180' : ''}`} />
              <p className='text-sm'>{locale === 'ar' ? 'محتوى المادة' : 'Subject Content'}</p>
            </button>
          </div>
        )}
      </section>
    </section>
  )
}

export default Sub

Sub.getLayout = page => <BlankLayout>{page}</BlankLayout>
