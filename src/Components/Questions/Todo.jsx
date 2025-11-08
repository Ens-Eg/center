import { useState } from 'react'
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd'
import { useSpring, animated } from 'react-spring'
import { useIntl } from 'react-intl'
import { Button } from '@mui/material'
import { MdOutlineZoomOutMap } from 'react-icons/md'
import ImageLoad from '../ImageLoad'
import AudioPlay from '../AudioPlay/AudioPlay'
import { RiFullscreenExitFill } from 'react-icons/ri'

const Todo = ({ timeRef, setOpenImg, data, answer, setAnswer }) => {
  const { messages } = useIntl()
  
  const [todos, setTodos] = useState(
    data.from_
      .sort(() => Math.random() - 0.5)
      .map((ele, i) => {
        return { text: ele, id: `${i}` }
      })
  )

  const fadeProps = useSpring({
    opacity: 1,
    from: { opacity: 0 }
  })

  const onDragEnd = result => {
    if (!result.destination) return

    const newTodos = [...todos]
    const [movedTodo] = newTodos.splice(result.source.index, 1)
    newTodos.splice(result.destination.index, 0, movedTodo)

    setTodos(newTodos)

    setAnswer([
      {
        findId: data.id,
        value: newTodos.map((ele, i) => {
          return { text: ele.text, to: i + 1 }
        }),
        time: `${timeRef.current.hours.toString().padStart(2, '0')}:${timeRef.current.minutes
          .toString()
          .padStart(2, '0')}:${timeRef.current.seconds.toString().padStart(2, '0')}`
      }
    ])
  }

  return (
    <div className='pb-10 || pt-20 mt-auto mb-auto w-full'>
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
            <div className='flex-1 ms-2  pe-4 || py-4 || select-none || cursor-pointer '>
              <ImageLoad
                src={data.file}
                alt={'hero'}
                className='rounded-md || mx-auto || h-[calc(200px-16px*2)]  ||  object-cover'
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
        {messages.HereAreTheAnswerSorted}
      </div>
      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable droppableId='todos'>
          {provided => (
            <div ref={provided.innerRef} {...provided.droppableProps}>
              <animated.div style={fadeProps}>
                <Droppable droppableId='todos'>
                  {provided => (
                    <div ref={provided.innerRef} {...provided.droppableProps}>
                      {todos.map((todo, index) => (
                        <Draggable key={todo.id} draggableId={todo.id} index={index}>
                          {(provided, snapshot) => (
                            <animated.div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              style={{
                                ...provided.draggableProps.style,
                                opacity: snapshot.isDragging ? 0.5 : 1,
                                ...fadeProps,
                                border: '1px solid #ccc',
                                borderRadius: '4px',
                                padding: '8px',
                                background: snapshot.isDragging ? '#03a9f48c' : '#03a9f4',
                                color: '#fff',
                                marginBottom: '8px'
                              }}
                            >
                              {todo.text.includes('.jpg') ||
                              todo.text.includes('.jpeg') ||
                              todo.text.includes('.png') ||
                              todo.text.includes('.gif') ? (
                                <>
                                  <div
                                    onClick={() => {
                                      setOpenImg(process.env.API_URL_IMAGE + todo.text)
                                    }}
                                    className='bg-mainColor w-fit text-white || p-2 || rounded-md || end-0 || select-none || cursor-pointer || absolute z-10'
                                  >
                                    <RiFullscreenExitFill />
                                  </div>
                                  <ImageLoad
                                    src={process.env.API_URL_IMAGE + todo.text}
                                    className='w-[100%] h-[150px] || mx-auto  ||  object-cover'
                                    alt={'hero'}
                                  />
                                </>
                              ) : todo.text.includes('.mp3') ||
                                todo.text.includes('.wav') ||
                                todo.text.includes('.ogg') ||
                                todo.text.includes('.aac') ? (
                                <div className='w-full' style={{ direction: 'ltr' }}>
                                  <AudioPlay src={process.env.API_URL_IMAGE + todo.text} />
                                </div>
                              ) : (
                                todo.text
                              )}
                            </animated.div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </animated.div>
            </div>
          )}
        </Droppable>
      </DragDropContext>
    </div>
  )
}

export default Todo
