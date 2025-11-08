// ** React Imports
import { forwardRef, useState } from 'react'

// ** MUI Imports
import Card from '@mui/material/Card'
import { useTheme } from '@mui/material/styles'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import InputAdornment from '@mui/material/InputAdornment'

// ** Custom Component Import
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Third Party Imports
import format from 'date-fns/format'
import DatePicker from 'react-datepicker'

// ** Icon Imports
import Icon from 'src/@core/components/icon'

// ** Component Import
import ReactApexcharts from 'src/@core/components/react-apexcharts'
import DatePickerWrapper from 'src/@core/styles/libs/react-datepicker'
import { useIntl } from 'react-intl'

const areaColors = {
  series1: '#ea5455',
  series3: '#28c66f'
}

const ApexAreaChart = ({ data, setDailyDate, dailyDate }) => {
  let keys = []
  let valuesPositive = []
  let valuesNegative = []
  if (data?.matrix_negative) {
    keys = Object?.keys(data?.matrix_negative)
    valuesPositive = Object?.values(data?.matrix_positive)
    valuesNegative = Object?.values(data?.matrix_negative)
  }

  console.log(keys, valuesPositive, valuesNegative)
  const { locale } = useIntl()

  const series = [
    {
      name: locale === 'en' ? 'Income' : 'الدخل',
      data: [...valuesPositive]
    },

    {
      name: locale === 'en' ? 'Expense' : 'المصروفات',
      data: [...valuesNegative]
    }
  ]

  // ** States

  // ** Hook
  const theme = useTheme()

  const options = {
    chart: {
      parentHeightOffset: 0,
      toolbar: { show: false }
    },
    tooltip: {
      shared: false,
      theme: theme.palette.mode === 'dark' ? 'dark' : 'light'
    },
    dataLabels: { enabled: false },
    stroke: {
      show: false,
      curve: 'straight'
    },
    legend: {
      position: 'top',
      horizontalAlign: 'left',
      labels: { colors: theme.palette.text.secondary },
      markers: {
        offsetY: 1,
        offsetX: -3
      },
      itemMargin: {
        vertical: 3,
        horizontal: 10
      }
    },
    colors: [areaColors.series3, areaColors.series1],
    fill: {
      opacity: 1,
      type: 'solid'
    },
    grid: {
      show: true,
      borderColor: theme.palette.divider,
      xaxis: {
        lines: { show: true }
      }
    },
    yaxis: {
      labels: {
        style: { colors: theme.palette.text.disabled }
      }
    },
    xaxis: {
      axisBorder: { show: false },
      axisTicks: { color: theme.palette.divider },
      crosshairs: {
        stroke: { color: theme.palette.divider }
      },
      labels: {
        style: { colors: theme.palette.text.disabled }
      },
      categories: [...keys]
    }
  }

  const CustomInput = forwardRef((props, ref) => {
    const startDate = props.start !== null ? format(props.start, 'MM/dd/yyyy') : ''
    const endDate = props.end !== null ? ` - ${format(props.end, 'MM/dd/yyyy')}` : null
    const value = `${startDate}${endDate !== null ? endDate : ''}`

    return (
      <CustomTextField
        {...props}
        size='small'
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
    setDailyDate({ start, end })
  }


  return (
    <Card>
      <CardHeader
        title={locale === 'en' ? 'Daily Statistics' : 'احصائيات الأيام'}
        subheaderTypographyProps={{ sx: { color: theme => `${theme.palette.text.disabled} !important` } }}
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
              endDate={dailyDate?.end}
              id='apexchart-area'
              selected={dailyDate?.start}
              startDate={dailyDate?.start}
              onChange={handleOnChange}
              placeholderText='Click to select a date'
              customInput={<CustomInput start={dailyDate?.start} end={dailyDate?.end} />}
            />
          </DatePickerWrapper>
        }
      />
      <CardContent>
        <ReactApexcharts type='area' height={400} options={options} series={series} />
      </CardContent>
    </Card>
  )
}

export default ApexAreaChart
