import { Button } from '@mui/material'
import React from 'react'
import { MdOutlineZoomOutMap } from 'react-icons/md'
import AudioPlay from '../AudioPlay/AudioPlay'
import { useIntl } from 'react-intl'
import ImageLoad from '../ImageLoad'

function Single({ data, answer, setAnswer, setOpenImg, timeRef }) {
  const { messages } = useIntl()

  const sendFn = (data, i, ele) => {
    setAnswer([
      {
        findId: data.id,
        value: [{ ind: i, value: ele }],
        time: `${timeRef.current.hours.toString().padStart(2, '0')}:${timeRef.current.minutes
          .toString()
          .padStart(2, '0')}:${timeRef.current.seconds.toString().padStart(2, '0')}`
      }
    ])
  }

  return (
    <div>
      {data && (
        <div className='mt-5'>
          <div className=''>
            {data.des && (
              <p className='mb-5'>
                <span className='text-[#03a9f4] capitalize || font-semibold '>{messages.Description}: </span>
                <span className='custom'>{data.des}</span>
              </p>
            )}
          </div>

          <div className='messageBox || p-4 text-[20px] || font-semibold || text-[#03a9f4]'>
            {data.text ? (
              <div className='text-center'>{data.text}</div>
            ) : data.file &&
              (data.file.includes('.jpg') ||
                data.file.includes('.jpeg') ||
                data.file.includes('.png') ||
                data.file.includes('.gif')) ? (
              <div className=''>
                <Button
                  onClick={() => {
                    setOpenImg(data.file)
                  }}
                  variant='contained'
                >
                  <MdOutlineZoomOutMap className='text-2xl' />
                </Button>
                <div className='flex-1 pe-4 || py-4 || select-none || cursor-pointer '>
                  <ImageLoad
                    src={data.file}
                    className=' rounded-md || mx-auto || !h-[calc(200px-16px*2)]  ||  !object-cover'
                    effect='blur'
                    alt={'answer'}
                  />
                </div>
              </div>
            ) : (
              <div className=''>
                <div className='w-full' style={{ direction: 'ltr' }}>
                  <AudioPlay src={data.file} />
                </div>
              </div>
            )}
          </div>

          <div style={{ color: 'rgba(0,0,0,.6)' }} className='py-4 text-[16px] || font-semibold'>
            {messages.ChooseTheCorrectAnswers}
          </div>
          <div className='mb-10'>
            {data.from_.map((ele, i) => (
              <div className='' key={i}>
                {ele.includes('.jpg') || ele.includes('.jpeg') || ele.includes('.png') || ele.includes('.gif') ? (
                  <div
                    className={`
                      h-[200px] || hover:bg-[#00000008] || border-b || border-s || border-e border-[#2224261a] || ps-4 || ${
                        i === 0 ? '!rounded-t-md border-t' : data.from_.length - 1 === i ? 'rounded-b-md' : ''
                      }
                      ${answer[0]?.value?.find(ele => ele.ind === i) ? '!bg-main-color/20' : ''}
                      || overflow-hidden || flex || items-center`}
                  >
                    <Button
                      onClick={() => {
                        setOpenImg(process.env.API_URL_IMAGE + ele)
                      }}
                      variant='contained'
                    >
                      <MdOutlineZoomOutMap className='text-2xl' />
                    </Button>
                    <div
                      onClick={() => {
                        sendFn(data, i, ele)
                      }}
                      className='flex-1 ms-2 pe-4 || py-4 || select-none || cursor-pointer '
                    >
                      <ImageLoad
                        src={process.env.API_URL_IMAGE + ele}
                        className=' rounded-md !h-[calc(200px-16px*2)]  ||  object-cover'
                        effect='blur'
                        alt={'answer'}
                      />
                    </div>
                  </div>
                ) : ele.includes('.mp3') || ele.includes('.wav') || ele.includes('.ogg') || ele.includes('.aac') ? (
                  <div
                    className={`
                    || hover:bg-[#00000008] || border-b || border-s || border-e border-[#2224261a]  || ${
                      i === 0 ? '!rounded-t-md border-t' : data.from_.length - 1 === i ? 'rounded-b-md' : ''
                    }
                    ${answer[0]?.value?.find(ele => ele.ind === i) ? '!bg-main-color/20' : ''}
                    || overflow-hidden || flex || items-center`}
                  >
                    <div
                      onClick={() => {
                        sendFn(data, i, ele)
                      }}
                      className='flex-1 px-4 || py-4 || gap-2 || flex || select-none || cursor-pointer '
                    >
                      <span className='inline-block'> {i + 1}-</span>{' '}
                      <div className='w-full' style={{ direction: 'ltr' }}>
                        <AudioPlay src={process.env.API_URL_IMAGE + ele} />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    className={`
                    || hover:bg-[#00000008] || border-b || border-s || border-e border-[#2224261a]  || ${
                      i === 0 ? '!rounded-t-md border-t' : data.from_.length - 1 === i ? 'rounded-b-md' : ''
                    }
                    ${answer[0]?.value?.find(ele => ele.ind === i) ? '!bg-main-color/20' : ''}
                    || overflow-hidden || flex || items-center`}
                  >
                    <div
                      onClick={() => {
                        sendFn(data, i, ele)
                      }}
                      className='flex-1 px-4 || py-4 || select-none || cursor-pointer '
                    >
                      {i + 1}- {ele}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default Single
