import React, { useState, useEffect, useRef } from 'react'
import Autocomplete from '@mui/material/Autocomplete'
import TextField from '@mui/material/TextField'
import CircularProgress from '@mui/material/CircularProgress'
import axios from 'axios'

// Debounce function to limit API calls
function debounce(func, wait) {
  let timeout

  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

export default function SearchableSelect() {
  const [open, setOpen] = useState(false)
  const [options, setOptions] = useState([])
  const [loading, setLoading] = useState(false)
  const [inputValue, setInputValue] = useState('')
  const ref = useRef(null)

  // Fetch options from API based on search query
  const fetchOptions = debounce(async query => {
    if (!query) {
      setOptions([])
      setLoading(false)

      return
    }

    setLoading(true)
    try {
      // Using JSONPlaceholder API for demo purposes

      const url = query
        ? `https://jsonplaceholder.typicode.com/users?username_like=${query}`
        : `https://jsonplaceholder.typicode.com/users`
      const response = await axios.get(url)

      const data = response.data.map(user => ({
        id: user.id,
        label: user.username
      }))
      setOptions(data)
    } catch (error) {
      console.error('Error fetching data:', error)
      setOptions([])
    } finally {
      setLoading(false)
    }
  }, 500)

  // Trigger API call when input value changes
  useEffect(() => {
    fetchOptions(inputValue)
  }, [inputValue])

  // Handle scroll with 100px offset when an option is selected
  useEffect(() => {
    if (open && ref.current) {
      setTimeout(() => {
        const elementPosition = ref.current.getBoundingClientRect().top + window.pageYOffset
        const offsetPosition = elementPosition - 100
        window.scrollTo({ top: offsetPosition, behavior: 'smooth' })
      }, 1000)
    }
  }, [open])

  return (
    <Autocomplete
      id='searchable-select'
      open={open}
      onOpen={() => setOpen(true)}
      onClose={() => setOpen(false)}
      onInputChange={(event, newInputValue) => setInputValue(newInputValue)}
      options={options}
      getOptionLabel={option => option.label}
      isOptionEqualToValue={(option, value) => option.id === value.id}
      loading={loading}
      sx={{ width: 300 }}
      renderInput={params => (
        <TextField
          {...params}
          label='Search Users'
          inputRef={ref}
          InputProps={{
            ...params.InputProps,
            endAdornment: (
              <>
                {loading ? <CircularProgress color='inherit' size={20} /> : null}
                {params.InputProps.endAdornment}
              </>
            )
          }}
        />
      )}
    />
  )
}
