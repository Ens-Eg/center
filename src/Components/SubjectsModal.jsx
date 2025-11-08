import { Card } from '@mui/material'
import ImageLoad from './ImageLoad'
import { useIntl } from 'react-intl'
import Link from 'next/link'
import { getUrlPageName } from './_Shared'

function SubjectsModal({ subjects }) {
  const { locale } = useIntl()
  
  return (
    <Card className='container mt-5  !p-2 !py-5 '>
      <h2 className='text-center text-2xl font-semibold mb-5 text-main-color capitalize'>
        {locale === 'ar' ? 'المواد التعليمية, هيا بنا نبدأ التعلم' : "My Subjects,Let's start learning"}
      </h2>
      <div className='subjects-modal grid  grid-cols-1 md:grid-cols-2 lg:grid-cols-3   gap-5'>
        {subjects.map(subject => (
          <Link
            href={`/${locale}/subject/${getUrlPageName(subject.name)}*${subject.id}`}
            className='shadow-card hover:bg-main-color/20 transition-all duration-300 rounded-md p-4'
            key={subject.id}
          >
            <div className='flex items-center justify-center'>
              {subject.image ? (
                <ImageLoad
                  stop={true}
                  className='w-full  h-[150px] rounded-md object-cover'
                  src={subject.image}
                  alt={subject.name}
                />
              ) : (
                <div className='w-full  h-[150px] rounded-md object-cover bg-main-color/20'></div>
              )}
            </div>
            <div className='text-center  text-xl mt-3 font-semibold'>
              <span className='title capitalize'>{subject.name}</span>
            </div>
          </Link>
        ))}
      </div>
    </Card>
  )
}

export default SubjectsModal
