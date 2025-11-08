export const isArabic = value => {
  if (typeof value !== 'string') return false

  const arabicMatches = value.match(/[\u0600-\u06FF]/g) || []
  const englishMatches = value.match(/[A-Za-z]/g) || []

  return arabicMatches.length > englishMatches.length
}

export const getUrlPageName = title => {
  const titleFinal = title
    .toLowerCase()
    .replaceAll('-', '')
    .replaceAll('  ', ' ')
    .replaceAll(',', '')
    .replaceAll('|', '')
    .replaceAll('*', 'and')
    .replaceAll('/', '-')
    .replaceAll('\\', '-')
    .replaceAll(' ', '-')
    .replaceAll('[', '')
    .replaceAll(']', '')
    .replaceAll('--', '-')

  if (titleFinal.at(-1) === '-') {
    return titleFinal.slice(0, -1)
  }

  return titleFinal ?? ''
}

export const sortObjectByKeys = obj => {
  return Object.keys(obj)
    .sort()
    .reduce((sorted, key) => {
      sorted[key] = obj[key]

      return sorted
    }, {})
}
