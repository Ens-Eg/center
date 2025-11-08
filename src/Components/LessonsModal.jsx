import { Card } from '@mui/material'
import Link from 'next/link'
import { getUrlPageName } from './_Shared'
import { useIntl } from 'react-intl'
import ImageLoad from './ImageLoad'

function LessonsModal({ subject, index }) {
  const { locale } = useIntl()
  
  return (
    <Card className='container mt-5  !p-2 !py-5 '>
      <h2 className='text-center text-2xl font-semibold mb-5 text-main-color capitalize'>
        {index + 1} - {subject.name}
      </h2>
      <div className='subjects-modal grid  grid-cols-1 md:grid-cols-2 lg:grid-cols-3   gap-5'>
        {subject.lessons.map(lesson => (
          <Link
            href={`/${locale}/subject/${getUrlPageName(subject.name)}*${subject.id}?lesson=${getUrlPageName(
              lesson.title
            )}*${lesson.id}`}
            className='shadow-card hover:bg-main-color/20 transition-all duration-300 rounded-md p-4'
            key={lesson.id}
          >
            <div className='flex items-center justify-center'>
              {lesson.image ? (
                <ImageLoad  stop={true} className='w-full  h-[150px] rounded-md object-cover' src={lesson.image} alt={lesson.name} />
              ) : (
                <div className='w-full  h-[150px] rounded-md object-cover bg-main-color/20'></div>
              )}
            </div>
            <div className='text-center  text-xl mt-3 font-semibold'>
              <span className='title capitalize'>{lesson.title}</span>
            </div>
          </Link>
        ))}
      </div>
    </Card>
  )
}

export default LessonsModal
