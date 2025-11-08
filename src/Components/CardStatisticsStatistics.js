// ** MUI Imports
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import Typography from '@mui/material/Typography'
import CardContent from '@mui/material/CardContent'

// ** Icon Imports
import Icon from 'src/@core/components/icon'

// ** Custom Components Imports
import CustomAvatar from 'src/@core/components/mui/avatar'
import { useIntl } from 'react-intl'

const renderStats = data => {
  return data.map((sale, index) => (
    <div className='' key={index}>
      <Box key={index} sx={{ display: 'flex', alignItems: 'center' }}>
        <CustomAvatar skin='light' color={sale.color} className='me-4 !w-7 !h-7 sm:!w-10 sm:!h-10'>
          <Icon icon={sale.icon} className='text-[1.1rem] sm:text-[1.5rem]' />
        </CustomAvatar>
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
          <Typography variant='h5'>{sale.stats}</Typography>
          <Typography variant='body2'>{sale.title}</Typography>
        </Box>
      </Box>
    </div>
  ))
}

const CardStatisticsStatistics = ({ data: totalData }) => {
  const { locale } = useIntl()
  
  const data = [
    {
      stats: totalData.positive_total_today,
      title: 'Income Today',
      color: 'success',
      icon: 'healthicons:low-income-level-outline'
    },
    {
      color: 'success',
      stats: totalData.positive_total,
      title: 'Total Income',
      icon: 'healthicons:low-income-level-outline'
    },
    {
      color: 'error',
      stats: totalData.negative_total_today,
      title: 'Expense Today',
      icon: 'game-icons:expense'
    },
    {
      stats: totalData.negative_total,
      color: 'error',
      title: 'Total Expense',
      icon: 'game-icons:expense'
    },
    {
      stats: totalData.total,
      color: 'info',
      title: 'Total Profit',
      icon: 'tabler:currency-dollar'
    }
  ]

  return (
    <Card>
      <CardHeader
        title={locale === 'en' ? 'Statistics' : 'الإحصائيات'}
        sx={{ '& .MuiCardHeader-action': { m: 0, alignSelf: 'center' } }}
      />
      <CardContent sx={{ pt: theme => `${theme.spacing(2.5)} !important` }}>
        <div className='grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3 items-center justify-center'>
          {renderStats(data)}
        </div>
      </CardContent>
    </Card>
  )
}

export default CardStatisticsStatistics
