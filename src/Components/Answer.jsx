import { useIntl } from 'react-intl'
import { Button } from '@mui/material'
import { MdDeleteOutline } from 'react-icons/md'
import { useRouter } from 'next/router'
import AudioPlay from './AudioPlay/AudioPlay'
import ImageLoad from './ImageLoad'
import { toast } from 'react-toastify'
import { axiosDelete } from './axiosCall'
import { Icon } from '@iconify/react'

function Answer({ qu, i, setQuestions }) {
  const { messages } = useIntl()
  const { locale } = useRouter()

  return (
    <div className='mt-5 ||  || px-5 || py-5 || control-answer relative overflow-hidden rounded-md' key={qu.id}>
      {qu.is_deleted && (
        <div className='absolute inset-0 bg-black/70 flex items-center  justify-center z-40'>
          <h2 className='text-white text-2xl font-bold'>{locale === 'ar' ? 'تم حذف السؤال' : 'Question deleted'}</h2>
        </div>
      )}
      <div className='flex || items-center || gap-3 || flex-wrap ||  absolute || w-fit || end-[10px] || top-[10px]'>
        <Button
          type='button'
          variant='contained'
          color='error'
          onClick={e => {
            toast.info(locale === 'ar' ? 'هل أنت متأكد ؟' : 'Are you sure you want to delete this item?', {
              position: 'bottom-right',
              autoClose: 4000,
              hideProgressBar: false,
              closeOnClick: true,
              pauseOnHover: true,
              draggable: true,
              progress: undefined,
              theme: 'colored',
              icon: <Icon icon='tabler:trash' />,
              iconColor: 'red',
              iconSize: 20,
              iconPosition: 'left',
              onClick: () => {
                if (qu.id) {
                  const loadingToast = toast.loading(
                    locale === 'ar' ? 'جاري حذف التكليف...' : 'Deleting teacher assignment...'
                  )
                  axiosDelete(`structure/questions/${qu.id}/`, locale)
                    .then(res => {
                      if (res.status) {
                        toast.success(
                          locale === 'ar' ? 'تم حذف التكليف بنجاح' : 'Teacher assignment deleted successfully'
                        )
                        setQuestions(prev =>
                          prev.map(item => (item.id === qu.id ? { ...item, is_deleted: true } : item))
                        )
                      }
                    })
                    .finally(() => {
                      toast.dismiss(loadingToast)
                    })
                } else {
                  setQuestions(prev => prev.map(item => (item.id === qu.id ? { ...item, is_deleted: true } : item)))
                }
              }
            })
          }}
          className='!min-w-[0] !py-0 !px-0 !w-[35px] !h-[35px] || !rounded-full editButton duration-300'
        >
          <MdDeleteOutline className='text-xl' />
        </Button>
      </div>
      {(qu.type === 'multiply' || qu.type === 'single' || qu.type === 'matching' || qu.type === 'boolean') && (
        <>
          <div className='flex || flex-wrap || gap-3 || mb-7  || pt-10  '>
            <h2 className=' text-main-color mb-2 font-bold flex items-center gap-2 text-lg'>{i + 1}-</h2>
            {qu.file && (
              <div className='flex-1 || || flex || items-center || justify-center || flex-col || md:flex-row'>
                {(qu.file.includes('.jpg') ||
                  qu.file.includes('.jpeg') ||
                  qu.file.includes('.png') ||
                  qu.file.includes('.gif')) && (
                  <div className='h-[200px] || w-[200px]'>
                    <div className='h-full'>
                      <ImageLoad className='w-[100%] || h-[100%]  ||  object-contain' src={qu.file} alt={'Image'} />
                    </div>
                  </div>
                )}
                {(qu.file.includes('.mp3') ||
                  qu.file.includes('.wav') ||
                  qu.file.includes('.ogg') ||
                  qu.file.includes('.aac')) && (
                  <div
                    className='rounded-t-md || flex-1 || overflow-hidden || relative'
                    style={{ direction: 'ltr !important' }}
                  >
                    <AudioPlay src={qu.file} muted={true} />
                  </div>
                )}
              </div>
            )}{' '}
            {qu.text && <div className='flex-1 text-xl'>{qu.text}</div>}
          </div>
          <h2></h2>
          <h2 className=' text-mainColor mb-2 font-bold flex items-center gap-2 text-lg'>
            <span className='text-main-color capitalize'>{messages.type}:</span>
            {qu.type === 'single'
              ? messages.Single
              : qu.type === 'multiply'
              ? messages.Multiple
              : qu.type === 'matching'
              ? messages.Matching
              : qu.type === 'boolean'
              ? messages.Boolean
              : ''}
          </h2>
          <div className=''>
            <h2 className='text-mainColor || mt-2 mb-2 font-bold flex items-center gap-2 text-lg'>
              <span className='text-main-color capitalize'>{messages.time}:</span>
              <span className=''>
                {qu.time.split(':')[0]}:{qu.time.split(':')[1]}:{qu.time.split(':')[2]}
              </span>
            </h2>
            {qu.des && (
              <h2 className='text-mainColor || mt-2 mb-2 font-bold flex items-center gap-2 text-lg'>
                <span className='text-main-color capitalize'>{messages.Description}:</span>
                <span>{qu.des}</span>
              </h2>
            )}

            <h2 className='text-mainColor text-main-color capitalize text-lg font-bold mb-2'>{messages.Answers}:</h2>
            {qu.answer.map((an, i) => (
              <div
                className={`${
                  qu.type !== 'matching' && an.correct ? 'bg-main-color || text-white' : ''
                } || py-2 || px-4 || mb-2 || flex || flex-col || md:flex-row  || gap-3 border-main-color border-2 rounded-lg`}
                key={an.id}
              >
                <div className='absolute'></div>
                {(qu.type === 'multiple' || qu.type === 'matching') && <span>{i + 1}-</span>}
                {an.file && (
                  <div className='flex || items-center || justify-center ||  flex-1 '>
                    {an.file && (
                      <>
                        {(an.file.includes('.jpg') ||
                          an.file.includes('.jpeg') ||
                          an.file.includes('.png') ||
                          an.file.includes('.gif')) && (
                          <div className='h-[200px] || w-[200px]'>
                            <div className='h-full'>
                              <ImageLoad
                                src={an.file}
                                className='w-[100%] || h-[100%]  ||  object-contain'
                                alt={'Image'}
                              />
                            </div>
                          </div>
                        )}
                        {(an.file.includes('.mp3') ||
                          an.file.includes('.wav') ||
                          an.file.includes('.ogg') ||
                          an.file.includes('.aac')) && (
                          <div
                            className='rounded-t-md || w-full || overflow-hidden || relative'
                            style={{ direction: 'ltr' }}
                          >
                            <AudioPlay src={an.file} muted={true} />
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
                {an.text && (
                  <div className='flex-1 flex || capitalize || items-center || justify-center '>{an.text}</div>
                )}

                {qu.type === 'matching' && (
                  <div
                    className={`px-5 || rotate-90 md:rotate-0 || my-5 md:my-0 || flex || items-center || justify-center`}
                  >
                    <div className={`${locale === 'ar' ? 'md:rotate-180' : ''}`}>{`==>`}</div>
                  </div>
                )}

                {an.to_file && (
                  <div className='flex || items-center || justify-center flex-1'>
                    {an.to_file && (
                      <>
                        {(an.to_file.includes('.jpg') ||
                          an.to_file.includes('.jpeg') ||
                          an.to_file.includes('.png') ||
                          an.to_file.includes('.gif')) && (
                          <div className='h-[200px] || w-[200px]'>
                            <div className='h-full'>
                              <ImageLoad
                                src={an.to_file}
                                className='w-[100%] || h-[100%]  ||  object-contain'
                                alt={'Image'}
                              />
                            </div>
                          </div>
                        )}
                        {(an.to_file.includes('.mp3') ||
                          an.to_file.includes('.wav') ||
                          an.to_file.includes('.ogg') ||
                          an.to_file.includes('.aac')) && (
                          <div
                            className='rounded-t-md || w-full || overflow-hidden || relative'
                            style={{ direction: 'ltr' }}
                          >
                            <AudioPlay src={an.to_file} muted={true} />
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
                {an.to && <div className='flex-1 flex capitalize || items-center || justify-center'>{an.to}</div>}
              </div>
            ))}
          </div>
        </>
      )}
      {qu.type === 'sorting' && (
        <>
          <div className='flex || flex-wrap || gap-3 || mb-7  || pt-10  '>
            <h2 className='text-main-color text-xl || mb-2'>{i + 1}-</h2>
            {qu.file && (
              <div className='flex-1 || || flex || items-center || justify-center || flex-col || md:flex-row'>
                {(qu.file.includes('.jpg') ||
                  qu.file.includes('.jpeg') ||
                  qu.file.includes('.png') ||
                  qu.file.includes('.gif')) && (
                  <div className='h-[200px] || w-[200px]'>
                    <div className='h-full'>
                      <ImageLoad src={qu.file} className='w-[100%] || h-[100%]  ||  object-contain' alt={'Image'} />
                    </div>
                  </div>
                )}
                {(qu.file.includes('.mp3') ||
                  qu.file.includes('.wav') ||
                  qu.file.includes('.ogg') ||
                  qu.file.includes('.aac')) && (
                  <div
                    className='rounded-t-md || flex-1 || overflow-hidden || relative'
                    style={{ direction: 'ltr !important' }}
                  >
                    <AudioPlay src={qu.file} muted={true} />
                  </div>
                )}
              </div>
            )}
            {qu.text && <div className='flex-1 text-xl'>{qu.text}</div>}
          </div>
          <h2></h2>
          <div className='mt-3'>
            <h2 className=' text-mainColor mb-2 font-bold flex items-center gap-2 text-lg'>
              <span className='text-main-color capitalize'>{messages.type}:</span>
              {messages.Sorting}
            </h2>

            <h2 className='text-mainColor || mt-2 mb-2 font-bold flex items-center gap-2 text-lg'>
              <span className='text-main-color capitalize'>{messages.time}:</span>
              <span className=''>
                {qu.time.split(':')[0]}:{qu.time.split(':')[1]}:{qu.time.split(':')[2]}
              </span>
            </h2>
            {qu.des && (
              <h2 className=' text-mainColor mb-2 font-bold flex items-center gap-2 text-lg'>
                <span className='text-main-color capitalize'>{messages.Description}:</span>
                <div className=''>{qu.des}</div>
              </h2>
            )}

            <div className='text-main-color  mb-2 font-bold flex items-center gap-2 text-lg'>
              <span className='text-main-color capitalize'>{messages.Answers}:</span>
            </div>
            {qu.answer.map((an, i) => (
              <div
                className={`${
                  qu.type !== 'matching' && an.correct ? '' : ''
                } || py-2 || px-4 || mb-2 || flex || flex-col || md:flex-row  || gap-3 border-main-color border-2 rounded-lg`}
                key={an.id}
              >
                <div className='absolute'></div>
                {(qu.type === 'multiple' || qu.type === 'matching') && <span>{i + 1}-</span>}
                {an.to && <div className='w-fit flex capitalize || items-center || justify-center'>{an.to}</div>}
                {an.file && (
                  <div className='flex || items-center || justify-center ||  flex-1 '>
                    {an.file && (
                      <>
                        {(an.file.includes('.jpg') ||
                          an.file.includes('.jpeg') ||
                          an.file.includes('.png') ||
                          an.file.includes('.gif')) && (
                          <div className='h-[200px] || w-[200px]'>
                            <div className='h-full'>
                              <ImageLoad
                                src={an.file}
                                className='w-[100%] || h-[100%]  ||  object-contain'
                                alt={'Image'}
                              />
                            </div>
                          </div>
                        )}
                        {(an.file.includes('.mp3') ||
                          an.file.includes('.wav') ||
                          an.file.includes('.ogg') ||
                          an.file.includes('.aac')) && (
                          <div
                            className='rounded-t-md || w-full || overflow-hidden || relative'
                            style={{ direction: 'ltr' }}
                          >
                            <AudioPlay src={an.file} muted={true} />
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
                {an.text && (
                  <div className='flex-1 flex || capitalize || items-center || justify-center '>{an.text}</div>
                )}

                {qu.type === 'matching' && (
                  <div
                    className={`px-5 || rotate-90 md:rotate-0 || my-5 md:my-0 || flex || items-center || justify-center`}
                  >
                    <div className={`${locale === 'ar' ? 'md:rotate-180' : ''}`}>{/* {svg.arrowMatch} */}</div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
      {qu.type === 'drawing' && (
        <>
          <div className='flex || flex-wrap || gap-3 || mb-7  || pt-10  '>
            <h2 className='text-main-color text-xl || mb-2'>{i + 1}-</h2>
            {qu.file && (
              <div className='flex-1 || || flex || items-center || justify-center || flex-col || md:flex-row'>
                {(qu.file.includes('.jpg') ||
                  qu.file.includes('.jpeg') ||
                  qu.file.includes('.png') ||
                  qu.file.includes('.gif')) && (
                  <div className='h-[200px] || w-[200px]'>
                    <div className='h-full'>
                      <ImageLoad src={qu.file} className='w-[100%] || h-[100%]  ||  object-contain' alt={'Image'} />
                    </div>
                  </div>
                )}
                {(qu.file.includes('.mp3') ||
                  qu.file.includes('.wav') ||
                  qu.file.includes('.ogg') ||
                  qu.file.includes('.aac')) && (
                  <div
                    className='rounded-t-md || flex-1 || overflow-hidden || relative'
                    style={{ direction: 'ltr !important' }}
                  >
                    <AudioPlay src={qu.file} muted={true} />
                  </div>
                )}
              </div>
            )}
            {qu.text && <div className='flex-1 text-xl '>{qu.text}</div>}
          </div>
          <h2></h2>
          <div className='mt-3'>
            <h2 className='text-mainColor mb-2 font-bold flex items-center gap-2 text-lg'>
              <span className='text-main-color capitalize'>{messages.type}:</span>
              {messages.Drawing}
            </h2>

            <h2 className='text-mainColor || mt-2 mb-2 font-bold flex items-center gap-2 text-lg'>
              <span className='text-main-color capitalize'>{messages.time}:</span>
              <span className=''>
                {qu.time.split(':')[0]}:{qu.time.split(':')[1]}:{qu.time.split(':')[2]}
              </span>
            </h2>
            {qu.des && (
              <h2 className='text-mainColor || mt-2 mb-2 font-bold flex items-center gap-2 text-lg'>
                <span className='text-main-color capitalize'>{messages.Description}:</span>
                <div className=''>{qu.des}</div>
              </h2>
            )}
          </div>
        </>
      )}
      {qu.type === 'article' && (
        <>
          <div className='flex || flex-wrap || gap-3 || mb-7  || pt-10  '>
            <h2 className='text-main-color text-xl || mb-2'>{i + 1}-</h2>
            {qu.file && (
              <div className='flex-1 || || flex || items-center || justify-center || flex-col || md:flex-row'>
                {(qu.file.includes('.jpg') ||
                  qu.file.includes('.jpeg') ||
                  qu.file.includes('.png') ||
                  qu.file.includes('.gif')) && (
                  <div className='h-[200px] || w-[200px]'>
                    <div className='h-full'>
                      <ImageLoad src={qu.file} className='w-[100%] || h-[100%]  ||  object-contain' alt={'Image'} />
                    </div>
                  </div>
                )}
                {(qu.file.includes('.mp3') ||
                  qu.file.includes('.wav') ||
                  qu.file.includes('.ogg') ||
                  qu.file.includes('.aac')) && (
                  <div
                    className='rounded-t-md || flex-1 || overflow-hidden || relative'
                    style={{ direction: 'ltr !important' }}
                  >
                    <AudioPlay src={qu.file} muted={true} />
                  </div>
                )}
              </div>
            )}
            {qu.text && <div className='flex-1 text-xl'>{qu.text}</div>}
          </div>
          <h2></h2>
          <div className='mt-3'>
            <h2 className='text-mainColor text-lg mb-2 font-bold flex items-center gap-2 '>
              <span className='text-main-color capitalize'>{messages.type}</span>:{messages.Article}
            </h2>

            <h2 className='text-mainColor || mt-2 mb-2 font-bold flex items-center gap-2  text-lg'>
              <span className='text-main-color capitalize'>{messages.time}:</span>
              <span className=''>
                {qu.time.split(':')[0]}:{qu.time.split(':')[1]}:{qu.time.split(':')[2]}
              </span>
            </h2>
            {qu.des && (
              <h2 className='text-mainColor || mt-2 mb-2 font-bold flex items-center gap-2  text-lg'>
                <span className='text-main-color capitalize'>{messages.Description}:</span>
                <div className=''>{qu.des}</div>
              </h2>
            )}
          </div>
        </>
      )}
      {qu.type === 'complete' && (
        <>
          <div className='flex || flex-wrap || gap-3 || mb-7   '>
            <h2 className=' mb-2'>{i + 1}-</h2>
            {qu.file && (
              <div className='flex-1 || || flex || items-center || justify-center || flex-col || md:flex-row'>
                {(qu.file.includes('.jpg') ||
                  qu.file.includes('.jpeg') ||
                  qu.file.includes('.png') ||
                  qu.file.includes('.gif')) && (
                  <div className='h-[200px] || w-[200px]'>
                    <div className='h-full'>
                      <ImageLoad src={qu.file} className='w-[100%] || h-[100%]  ||  object-contain' alt={'Image'} />
                    </div>
                  </div>
                )}
                {(qu.file.includes('.mp3') ||
                  qu.file.includes('.wav') ||
                  qu.file.includes('.ogg') ||
                  qu.file.includes('.aac')) && (
                  <div
                    className='rounded-t-md || flex-1 || overflow-hidden || relative'
                    style={{ direction: 'ltr !important' }}
                  >
                    <AudioPlay src={qu.file} muted={true} />
                  </div>
                )}
              </div>
            )}
            {qu.text && <div className='flex-1'>{qu.text}</div>}
          </div>
          <h2></h2>
          <div className='mt-3'>
            <h2 className='text-mainColor mb-2'>{messages.Answers}:</h2>
            {qu.answer.map((an, i) => (
              <div
                className={`${
                  an.correct ? 'bg-mainColor || text-white' : 'bg-white'
                } || py-2 || px-4 || mb-2 || flex || flex-col || md:flex-row  || gap-3`}
                key={an.id}
              >
                <div className='absolute'></div>
                {(qu.type === 'multiple' || qu.type === 'matching') && <span>{i + 1}-</span>}

                {an.text && <div dangerouslySetInnerHTML={{ __html: an.text }} />}
              </div>
            ))}
            <h2 className='text-mainColor || mt-5 mb-2'>
              {messages.Importance}:{' '}
              <span className=''>
                {qu.importance === 'Essential'
                  ? messages.Essential
                  : qu.importance === 'Important'
                  ? messages.Important
                  : qu.importance === 'Normal'
                  ? messages.Normal
                  : messages.Unimportant}
              </span>
            </h2>
            <h2 className='text-mainColor || mt-2 mb-2'>
              {messages.Level}:{' '}
              <span className=''>
                {qu.level === 'Easy'
                  ? messages.Easy
                  : qu.level === 'Difficult'
                  ? messages.Difficult
                  : qu.level === 'Normal'
                  ? messages.Normal
                  : messages.VeryDifficult}
              </span>
            </h2>
            <h2 className='text-mainColor || mt-2 mb-2'>
              {messages.questionObjective}:{' '}
              <span className=''>
                {qu.level === 'general'
                  ? messages.general
                  : qu.level === 'innovation'
                  ? messages.innovation
                  : qu.level === 'evaluation'
                  ? messages.evaluation
                  : qu.level === 'analysis'
                  ? messages.analysis
                  : qu.level === 'application'
                  ? messages.application
                  : qu.level === 'understanding'
                  ? messages.understanding
                  : messages.recall}
              </span>
            </h2>
            <h2 className='text-mainColor || mt-2 mb-2'>
              {messages.time}:{' '}
              <span className=''>
                {qu.time
                  .split(':')[0]
                  .split('')
                  .map((ele, i) => {
                    if (ele === '0' && i === 0) {
                      return null
                    } else {
                      return ele
                    }
                  })}
                {messages.Hour} :{' '}
                {qu.time
                  .split(':')[1]
                  .split('')
                  .map((ele, i) => {
                    if (ele === '0' && i === 0) {
                      return null
                    } else {
                      return ele
                    }
                  })}
                {messages.Minute} :{' '}
                {qu.time
                  .split(':')[2]
                  .split('')
                  .map((ele, i) => {
                    if (ele === '0' && i === 0) {
                      return null
                    } else {
                      return ele
                    }
                  })}
                {messages.Second}
              </span>
            </h2>
            {qu.des && (
              <>
                <h2 className='text-mainColor || mt-2 mb-2'>{messages.Description}:</h2>
                <div className='text-[16px] || mt-5 || desc ' style={{ direction: 'ltr' }}>
                  <div
                    dangerouslySetInnerHTML={{
                      __html: qu.des
                    }}
                  ></div>
                </div>
              </>
            )}
          </div>
        </>
      )}
    </div>
  )
}

export default Answer
