import { Button, TextField } from '@mui/material'
import { useState } from 'react'
import { MdOutlineZoomOutMap } from 'react-icons/md'
import { useIntl } from 'react-intl'
import ImageLoad from '../ImageLoad'
import AudioPlay from '../AudioPlay/AudioPlay'

function Article({ data, answer, setAnswer, setOpenImg, timeRef }) {
  const { messages } = useIntl()
  const [value, setValue] = useState('')

  const handleChange = event => {
    setValue(event.target.value)
    setAnswer([
      {
        findId: data.id,
        value: [{ ind: 0, value: event.target.value }],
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
              data.text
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
            {messages.AnswerTheQuestion}
          </div>
          <div className='mb-10'>
            <TextField
              maxRows={10}
              minRows={4}
              fullWidth
              onChange={handleChange}
              multiline
              value={value}
              id='textarea-outlined-static'
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default Article
