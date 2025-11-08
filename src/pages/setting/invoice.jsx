import {
  Button,
  Card,
  CardContent,
  IconButton,
  Typography,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper
} from '@mui/material'
import { Box } from '@mui/system'
import { useEffect, useRef, useState } from 'react'
import { useIntl } from 'react-intl'
import CustomTextField from 'src/@core/components/mui/text-field'
import { axiosGet } from 'src/Components/axiosCall'
import { LoadingButton } from '@mui/lab'
import PagnationTable from 'src/Components/TableEdit/PagnationTable'
import Link from 'next/link'
import GetTimeinTable from 'src/Components/GetTimeinTable'
import IconifyIcon from 'src/@core/components/icon'
import { format } from 'date-fns'
import { styled } from '@mui/material/styles'
import { Icon } from '@iconify/react'

const CustomCloseButton = styled(IconButton)(() => ({
  top: 0,
  right: 0,
  color: 'white',
  position: 'absolute',
  boxShadow: '20px',
  transform: 'translate(10px, -10px)',
  borderRadius: '10px',
  backgroundColor: `#00cfe8!important`,
  transition: 'transform 0.25s ease-in-out, box-shadow 0.25s ease-in-out',
  '&:hover': {
    transform: 'translate(7px, -5px)'
  }
}))

function Invoice() {
  const { locale } = useIntl()

  const [loading, setLoading] = useState(false)

  const [receipts, setReceipts] = useState([])
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })
  const [totalRows, setTotalRows] = useState(0)
  const [search, setSearch] = useState('')
  const [startSearch, setStartSearch] = useState('')
  const inputRef = useRef(null)
  const [loadingTable, setLoadingTable] = useState(true)
  const [selectedInvoice, setSelectedInvoice] = useState(null)
  const [openDialog, setOpenDialog] = useState(false)

  useEffect(() => {
    axiosGet(
      `structure/receipt/?page=${paginationModel.page + 1}&page_limit=${paginationModel.pageSize}&search=${search}`,
      locale
    )
      .then(res => {
        if (res.status) {
          setReceipts(res.results)
          setTotalRows(res.count)
        }
      })
      .finally(() => {
        setLoadingTable(false)
      })
  }, [locale, paginationModel, search])

  const getPaymentTermsLabel = value => {
    const termsMap = {
      due_on_receipt: locale === 'ar' ? 'بعد انشاء الفاتورة' : 'Due on receipt',
      due_end_of_month: locale === 'ar' ? 'بعد نهاية الشهر' : 'Due end of month',
      due_end_of_next_month: locale === 'ar' ? 'بعد نهاية الشهر القادم' : 'Due end of next month'
    }

    return termsMap[value] || value
  }

  const getRepeatedEveryLabel = value => {
    const repeatedMap = {
      7: locale === 'ar' ? 'اسبوعي' : 'Weekly',
      30: locale === 'ar' ? 'شهري' : 'Monthly',
      60: locale === 'ar' ? 'شهري' : '2 months',
      90: locale === 'ar' ? 'شهري' : '3 months',
      180: locale === 'ar' ? 'شهري' : '6 months',
      360: locale === 'ar' ? 'شهري' : '12 months'
    }

    return repeatedMap[value] || value
  }

  const columns = [
    {
      flex: 0.05,
      minWidth: 60,
      field: 'index',
      disableColumnMenu: true,
      headerName: '#',
      renderCell: ({ row }) => (
        <Typography variant='subtitle2' sx={{ fontWeight: 500, color: 'text.secondary' }}>
          {`${row.index + 1}`}
        </Typography>
      )
    },
    {
      flex: 0.1,
      minWidth: 100,
      field: 'id',
      disableColumnMenu: true,
      headerName: locale === 'ar' ? 'رقم الفاتورة' : 'Invoice ID',
      renderCell: ({ row }) => (
        <Typography variant='subtitle2' sx={{ fontWeight: 500, color: 'text.secondary' }}>
          #{row.id}
        </Typography>
      )
    },
    {
      flex: 0.2,
      minWidth: 200,
      field: 'user',
      disableColumnMenu: true,
      headerName: locale === 'ar' ? 'المستخدم' : 'User',
      renderCell: ({ row }) => (
        <Typography variant='subtitle2' sx={{ fontWeight: 500, color: 'text.secondary' }}>
          <div className=''>
            <div className=''>
              <Typography variant='subtitle2' className='capitalize' sx={{ fontWeight: 500, color: 'text.secondary' }}>
                {row.user_info.first_name} {row.user_info.second_name}
              </Typography>
              <Typography variant='subtitle2' sx={{ fontWeight: 500, color: 'text.secondary' }}>
                {row.user_info.email}
              </Typography>
              <Typography variant='subtitle2' sx={{ fontWeight: 500, color: 'text.secondary' }}>
                #{row.user_info.id}
              </Typography>
            </div>
          </div>
        </Typography>
      )
    },
    {
      flex: 0.15,
      minWidth: 150,
      field: 'items',
      disableColumnMenu: true,
      headerName: locale === 'ar' ? 'العناصر' : 'Items',
      renderCell: ({ row }) => (
        <Typography variant='subtitle2' sx={{ fontWeight: 500, color: 'text.secondary' }}>
          <div>
            <div>
              {locale === 'ar' ? 'عدد العناصر' : 'Items Count'}: {row.items?.length || 0}
            </div>
            {row.items && row.items.length > 0 && (
              <div className='text-xs text-gray-500 mt-1'>
                {row.items
                  .slice(0, 2)
                  .map(item => item.title)
                  .join(', ')}
                {row.items.length > 2 && '...'}
              </div>
            )}
          </div>
        </Typography>
      )
    },
    {
      flex: 0.1,
      minWidth: 120,
      field: 'total',
      disableColumnMenu: true,
      headerName: locale === 'ar' ? 'الإجمالي' : 'Total',
      renderCell: ({ row }) => (
        <Typography variant='subtitle2' sx={{ fontWeight: 600, color: 'primary.main' }}>
          {row.total?.toFixed(2) || '0.00'}
        </Typography>
      )
    },
    {
      flex: 0.15,
      minWidth: 150,
      field: 'payment_terms',
      disableColumnMenu: true,
      headerName: locale === 'ar' ? 'موعد الدفع' : 'Payment Terms',
      renderCell: ({ row }) => (
        <Typography variant='subtitle2' sx={{ fontWeight: 500, color: 'text.secondary' }}>
          {getPaymentTermsLabel(row.payment_terms)}
        </Typography>
      )
    },
    {
      flex: 0.12,
      minWidth: 120,
      field: 'repeated_every',
      disableColumnMenu: true,
      headerName: locale === 'ar' ? 'التكرار' : 'Repeated Every',
      renderCell: ({ row }) => (
        <Typography variant='subtitle2' sx={{ fontWeight: 500, color: 'text.secondary' }}>
          {getRepeatedEveryLabel(row.repeated_every)}
        </Typography>
      )
    },
    {
      flex: 0.15,
      minWidth: 150,
      field: 'start_from',
      disableColumnMenu: true,
      headerName: locale === 'ar' ? 'من تاريخ' : 'Start From',
      renderCell: ({ row }) => (
        <Typography variant='subtitle2' sx={{ fontWeight: 500, color: 'text.secondary' }}>
          {row.start_from ? format(new Date(row.start_from), 'MM/dd/yyyy') : '-'}
        </Typography>
      )
    },
    {
      flex: 0.15,
      minWidth: 150,
      field: 'end_to',
      disableColumnMenu: true,
      headerName: locale === 'ar' ? 'إلى تاريخ' : 'End To',
      renderCell: ({ row }) => (
        <Typography variant='subtitle2' sx={{ fontWeight: 500, color: 'text.secondary' }}>
          {row.end_to ? format(new Date(row.end_to), 'MM/dd/yyyy') : locale === 'ar' ? 'لا ينتهي' : 'Never expires'}
        </Typography>
      )
    },
    {
      flex: 0.15,
      minWidth: 150,
      field: 'created_at',
      disableColumnMenu: true,
      headerName: locale === 'ar' ? 'تاريخ الإنشاء' : 'Created At',
      renderCell: ({ row }) => (
        <Typography variant='subtitle2' sx={{ fontWeight: 500, color: 'text.secondary' }}>
          <GetTimeinTable data={row.created_at} />
        </Typography>
      )
    },
    {
      flex: 0.1,
      minWidth: 120,
      field: 'actions',
      disableColumnMenu: true,
      headerName: locale === 'ar' ? 'الإجراءات' : 'Actions',
      renderCell: ({ row }) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Tooltip title={locale === 'ar' ? 'عرض' : 'View'}>
            <IconButton
              size='small'
              onClick={() => {
                setSelectedInvoice(row)
                setOpenDialog(true)
              }}
            >
              <IconifyIcon icon='tabler:eye' />
            </IconButton>
          </Tooltip>
        </Box>
      )
    }
  ]

  return (
    <div>
      <Card className='w-[100%]  mb-5 py-4 '>
        <CardContent
          className='flex flex-col gap-4 justify-between items-center h-full sm:flex-row'
          sx={{
            display: 'flex',
            textAlign: 'center',
            alignItems: 'center',
            justifyContent: 'space-between',
            py: '0 !important'
          }}
        >
          <div className='flex gap-2 justify-center items-center'>
            <Typography variant='h5' sx={{ color: 'primary.main', fontWeight: 'bold' }}>
              {locale === 'ar' ? 'الفواتير' : 'Invoices'}
            </Typography>
          </div>
          <Button variant='contained' color='primary' LinkComponent={Link} href={`/${locale}/setting/add-invoice`}>
            {locale === 'ar' ? 'إضافة فواتير' : 'Add Invoices'}
          </Button>
        </CardContent>
      </Card>

      <Box sx={{ mb: 4 }}>
        <Card className='flex gap-3 flex-wrap md:px-[36px] px-0' sx={{ mb: 6, width: '100%', py: '3.5rem' }}>
          <div className='w-full'>
            <form
              onSubmit={e => {
                e.preventDefault()
                setStartSearch(e.target.elements.input.value)
                setPaginationModel({ page: 0, pageSize: 10 })
              }}
              className='px-5 ~~ mb-5 || '
            >
              <div className='grid grid-cols-1 gap-5 md:grid-cols-3'>
                <CustomTextField
                  id='input'
                  fullWidth
                  label={locale === 'ar' ? 'البحث' : 'Search'}
                  defaultValue={search}
                  ref={inputRef}
                  onBlur={e => {
                    setSearch(e.target.value)
                    if (e.target.value === '') {
                      setStartSearch('')
                    }
                  }}
                />
                <div className='hidden w-full md:block'></div>
                <div className='hidden w-full md:block'></div>
              </div>

              <div className='flex gap-2 justify-end mt-5'>
                <LoadingButton loading={loading} variant='contained' type='submit' color='success'>
                  {locale === 'ar' ? 'تصفية' : 'Filter'}
                </LoadingButton>
                {startSearch && (
                  <LoadingButton
                    loading={loading}
                    variant='contained'
                    type='button'
                    color='error'
                    onClick={() => {
                      setSearch('')
                      setStartSearch('')
                      setPaginationModel({ page: 0, pageSize: 10 })
                      inputRef.current.value = ''
                    }}
                  >
                    {locale === 'ar' ? 'إعادة تعيين' : 'Clear Filter'}
                  </LoadingButton>
                )}
              </div>
            </form>

            <PagnationTable
              Invitationscolumns={columns}
              data={receipts?.map((ele, i) => {
                const fData = { ...ele }
                fData.index = i + paginationModel.page * paginationModel.pageSize

                return fData
              })}
              totalRows={totalRows}
              getRowId={row => row.id}
              loading={loadingTable}
              locale={locale}
              noRow={locale === 'ar' ? 'لا يوجد' : 'Not Found'}
              paginationModel={paginationModel}
              setPaginationModel={setPaginationModel}
            />
          </div>
        </Card>
      </Box>

      {/* Invoice Details Dialog */}
      <Dialog
        sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
        fullWidth
        maxWidth='lg'
        scroll='body'
        open={openDialog}
        onClose={() => {
          setOpenDialog(false)
          setSelectedInvoice(null)
        }}
      >
        <DialogTitle
          component='div'
          sx={{
            textAlign: 'center',
            px: theme => [`${theme.spacing(5)} !important`, `${theme.spacing(15)} !important`],
            pt: theme => [`${theme.spacing(8)} !important`, `${theme.spacing(12.5)} !important`]
          }}
        >
          <Typography variant='h3' sx={{ mb: 2 }}>
            {locale === 'ar' ? 'تفاصيل الفاتورة' : 'Invoice Details'}
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Grid sx={{ mb: 8 }}>
            <CustomCloseButton
              onClick={() => {
                setOpenDialog(false)
                setSelectedInvoice(null)
              }}
            >
              <Icon icon='tabler:x' fontSize='1.25rem' />
            </CustomCloseButton>
          </Grid>

          {selectedInvoice && (
            <Box sx={{ p: 2 }}>
              {/* Invoice Header Info */}
              <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} md={6}>
                  <Typography variant='h6' sx={{ mb: 2, color: 'primary.main' }}>
                    {locale === 'ar' ? 'معلومات الفاتورة' : 'Invoice Information'}
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Typography variant='body2' sx={{ fontWeight: 600 }}>
                        {locale === 'ar' ? 'رقم الفاتورة' : 'Invoice ID'}:
                      </Typography>
                      <Typography variant='body2'>#{selectedInvoice.id}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Typography variant='body2' sx={{ fontWeight: 600 }}>
                        {locale === 'ar' ? 'الإجمالي' : 'Total'}:
                      </Typography>
                      <Typography variant='body2' sx={{ color: 'primary.main', fontWeight: 600 }}>
                        {selectedInvoice.total?.toFixed(2) || '0.00'}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Typography variant='body2' sx={{ fontWeight: 600 }}>
                        {locale === 'ar' ? 'موعد الدفع' : 'Payment Terms'}:
                      </Typography>
                      <Typography variant='body2'>{getPaymentTermsLabel(selectedInvoice.payment_terms)}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Typography variant='body2' sx={{ fontWeight: 600 }}>
                        {locale === 'ar' ? 'التكرار' : 'Repeated Every'}:
                      </Typography>
                      <Typography variant='body2'>{getRepeatedEveryLabel(selectedInvoice.repeated_every)}</Typography>
                    </Box>
                  </Box>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Typography variant='h6' sx={{ mb: 2, color: 'primary.main' }}>
                    {locale === 'ar' ? 'معلومات التاريخ' : 'Date Information'}
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Typography variant='body2' sx={{ fontWeight: 600 }}>
                        {locale === 'ar' ? 'من تاريخ' : 'Start From'}:
                      </Typography>
                      <Typography variant='body2'>
                        {selectedInvoice.start_from ? format(new Date(selectedInvoice.start_from), 'MM/dd/yyyy') : '-'}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Typography variant='body2' sx={{ fontWeight: 600 }}>
                        {locale === 'ar' ? 'إلى تاريخ' : 'End To'}:
                      </Typography>
                      <Typography variant='body2'>
                        {selectedInvoice.end_to
                          ? format(new Date(selectedInvoice.end_to), 'MM/dd/yyyy')
                          : locale === 'ar'
                          ? 'لا ينتهي'
                          : 'Never expires'}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Typography variant='body2' sx={{ fontWeight: 600 }}>
                        {locale === 'ar' ? 'تاريخ الإنشاء' : 'Created At'}:
                      </Typography>
                      <Typography variant='body2'>
                        <GetTimeinTable data={selectedInvoice.created_at} />
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Typography variant='body2' sx={{ fontWeight: 600 }}>
                        {locale === 'ar' ? 'آخر تحديث' : 'Updated At'}:
                      </Typography>
                      <Typography variant='body2'>
                        <GetTimeinTable data={selectedInvoice.updated_at} />
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
              </Grid>

              {/* User Information */}
              <Box sx={{ mb: 4 }}>
                <Typography variant='h6' sx={{ mb: 2, color: 'primary.main' }}>
                  {locale === 'ar' ? 'معلومات المستخدم' : 'User Information'}
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, flexDirection: 'column' }}>
                  {selectedInvoice.user_info ? (
                    <>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Typography variant='body2' sx={{ fontWeight: 600 }}>
                          {locale === 'ar' ? 'الاسم' : 'Name'}:
                        </Typography>
                        <Typography variant='body2' className='capitalize'>
                          {selectedInvoice.user_info.first_name} {selectedInvoice.user_info.second_name}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Typography variant='body2' sx={{ fontWeight: 600 }}>
                          {locale === 'ar' ? 'البريد الإلكتروني' : 'Email'}:
                        </Typography>
                        <Typography variant='body2'>{selectedInvoice.user_info.email}</Typography>
                      </Box>
                      {selectedInvoice.user_info.phone && (
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Typography variant='body2' sx={{ fontWeight: 600 }}>
                            {locale === 'ar' ? 'الهاتف' : 'Phone'}:
                          </Typography>
                          <Typography variant='body2'>{selectedInvoice.user_info.phone}</Typography>
                        </Box>
                      )}
                    </>
                  ) : (
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Typography variant='body2' sx={{ fontWeight: 600 }}>
                        {locale === 'ar' ? 'معرف المستخدم' : 'User ID'}:
                      </Typography>
                      <Typography variant='body2'>#{selectedInvoice.user}</Typography>
                    </Box>
                  )}
                  {selectedInvoice.safe && (
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Typography variant='body2' sx={{ fontWeight: 600 }}>
                        {locale === 'ar' ? 'الخزنة' : 'Safe'}:
                      </Typography>
                      <Typography variant='body2'>#{selectedInvoice.safe}</Typography>
                    </Box>
                  )}
                </Box>
              </Box>

              <Divider sx={{ my: 3 }} />

              {/* Invoice Items Table */}
              <Box sx={{ mb: 4 }}>
                <Typography variant='h6' sx={{ mb: 2, color: 'primary.main' }}>
                  {locale === 'ar' ? 'عناصر الفاتورة' : 'Invoice Items'}
                </Typography>
                {selectedInvoice.items && selectedInvoice.items.length > 0 ? (
                  <TableContainer component={Paper}>
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell>{locale === 'ar' ? 'العنوان' : 'Title'}</TableCell>
                          <TableCell align='right'>{locale === 'ar' ? 'السعر' : 'Price'}</TableCell>
                          <TableCell align='right'>{locale === 'ar' ? 'الكمية' : 'Quantity'}</TableCell>
                          <TableCell align='right'>{locale === 'ar' ? 'الضريبة' : 'Tax'}</TableCell>
                          <TableCell align='right'>{locale === 'ar' ? 'المجموع' : 'Subtotal'}</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {selectedInvoice.items.map((item, index) => (
                          <TableRow key={item.id || index}>
                            <TableCell>{item.title}</TableCell>
                            <TableCell align='right'>{item.price?.toFixed(2) || '0.00'}</TableCell>
                            <TableCell align='right'>{item.quantity || 1}</TableCell>
                            <TableCell align='right'>{item.tax?.toFixed(2) || '0.00'}</TableCell>
                            <TableCell align='right'>
                              {((item.price || 0) * (item.quantity || 1) + (item.tax || 0)).toFixed(2)}
                            </TableCell>
                          </TableRow>
                        ))}
                        <TableRow>
                          <TableCell colSpan={4} align='right' sx={{ fontWeight: 600 }}>
                            {locale === 'ar' ? 'الإجمالي' : 'Total'}:
                          </TableCell>
                          <TableCell align='right' sx={{ fontWeight: 600, color: 'primary.main' }}>
                            {selectedInvoice.total?.toFixed(2) || '0.00'}
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </TableContainer>
                ) : (
                  <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                    {locale === 'ar' ? 'لا توجد عناصر' : 'No items'}
                  </Typography>
                )}
              </Box>

              {/* Notes */}
              {selectedInvoice.notes && (
                <>
                  <Divider sx={{ my: 3 }} />
                  <Box>
                    <Typography variant='h6' sx={{ mb: 2, color: 'primary.main' }}>
                      {locale === 'ar' ? 'ملاحظات' : 'Notes'}
                    </Typography>
                    <Typography variant='body2' sx={{ whiteSpace: 'pre-wrap' }}>
                      {selectedInvoice.notes}
                    </Typography>
                  </Box>
                </>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions
          sx={{
            justifyContent: 'center',
            mt: 4,
            px: theme => [`${theme.spacing(5)} !important`, `${theme.spacing(15)} !important`],
            pb: theme => [`${theme.spacing(8)} !important`, `${theme.spacing(12.5)} !important`]
          }}
        >
          <Button
            variant='contained'
            onClick={() => {
              setOpenDialog(false)
              setSelectedInvoice(null)
            }}
          >
            {locale === 'ar' ? 'إغلاق' : 'Close'}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  )
}

export default Invoice
