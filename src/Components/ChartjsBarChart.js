// ** React Imports
import { forwardRef, useState } from 'react'

// ** MUI Imports
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import InputAdornment from '@mui/material/InputAdornment'

// ** Custom Component Import
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Third Party Imports
import format from 'date-fns/format'
import { Bar } from 'react-chartjs-2'
import DatePicker from 'react-datepicker'
import 'chart.js/auto'

// ** Icon Imports
import Icon from 'src/@core/components/icon'
import { useTheme } from '@emotion/react'
import DatePickerWrapper from 'src/@core/styles/libs/react-datepicker'
import { useIntl } from 'react-intl'

const ChartjsBarChart = props => {
  // ** Props
  const { data: profit, setStartDate, startDate } = props
  let keys = []
  let values = []
  if (profit?.matrix) {
    keys = Object?.keys(profit?.matrix)
    values = Object?.values(profit?.matrix)
  }
  const theme = useTheme()
  const borderColor = theme.palette.divider
  const labelColor = theme.palette.text.disabled

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 500 },
    scales: {
      x: {
        grid: {
          color: borderColor
        },
        ticks: { color: labelColor }
      },
      y: {
        min: profit?.min,
        max: profit?.max,
        grid: {
          color: borderColor
        },
        grid: {
          color: context => {
            if (context.tick?.value === 0) {
              return theme.palette.mode === 'dark' ? '#555' : '#555'
            }

            return borderColor
          }
        },
        ticks: {
          stepSize: 100,
          color: context => {
            return context.tick?.value === 0
              ? theme.palette.text.primary
              : context.tick?.value > 0
              ? theme.palette.success.main
              : theme.palette.error.main
          }
        }
      }
    },
    plugins: {
      legend: { display: false }
    }
  }

  const data = {
    labels: [...keys],
    datasets: [
      {
        maxBarThickness: 15,
        backgroundColor: context => {
          
          return context.parsed?.y > 0 ? theme.palette.success.main : theme.palette.error.main
        },
        borderColor: 'transparent',
        borderRadius: { topRight: 15, topLeft: 15, bottomRight: 15, bottomLeft: 15 },
        data: [...values]
      }
    ]
  }

  const CustomInput = forwardRef(({ ...props }, ref) => {
    const startDate = props.start !== null ? format(props.start, 'MM/dd/yyyy') : ''
    const endDate = props.end !== null ? ` - ${format(props.end, 'MM/dd/yyyy')}` : null
    const value = `${startDate}${endDate !== null ? endDate : ''}`

    return (
      <CustomTextField
        {...props}
        value={value}
        inputRef={ref}
        InputProps={{
          startAdornment: (
            <InputAdornment position='start'>
              <Icon fontSize='1.25rem' icon='tabler:calendar-event' />
            </InputAdornment>
          ),
          endAdornment: (
            <InputAdornment position='end'>
              <Icon fontSize='1.25rem' icon='tabler:chevron-down' />
            </InputAdornment>
          )
        }}
      />
    )
  })

  const handleOnChange = dates => {
    const [start, end] = dates
    setStartDate({ start, end })
  }

  const { locale } = useIntl()

  return (
    <Card className='h-full'>
      <CardHeader
        title={locale === 'en' ? 'Monthly Statistics' : 'احصائيات الشهور'}
        sx={{
          flexDirection: ['column', 'row'],
          alignItems: ['flex-start', 'center'],
          '& .MuiCardHeader-action': { mb: 0 },
          '& .MuiCardHeader-content': { mb: [2, 0] }
        }}
        action={
          <DatePickerWrapper>
            <DatePicker
              selectsRange
              id='chartjs-bar'
              endDate={startDate?.end}
              selected={startDate?.start}
              startDate={startDate?.start}
              onChange={handleOnChange}
              placeholderText='Click to select a date'
              customInput={<CustomInput start={startDate?.start} end={startDate?.end} />}
              showMonthYearPicker
              dateFormat='MM/yyyy'
            />
          </DatePickerWrapper>
        }
      />
      <CardContent>
        <Bar data={data} height={400} options={options} />
      </CardContent>
    </Card>
  )
}

export default ChartjsBarChart
