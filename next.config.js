const path = require('path')

/** @type {import('next').NextConfig} */

// Remove this if you're not using Fullcalendar features

module.exports = {
  reactStrictMode: false,
  i18n: {
    locales: ['ar', 'en'],
    defaultLocale: 'en',
    localeDetection: true
  },

  env: {
    API_URL: 'https://backend.ens.eg',
    SHEET_URL: 'schools.onze-egypt.top',
    WEBSITE_URL: 'http://localhost:3000',
    API_URL_IMAGE: 'https://s3.us-east-005.backblazeb2.com/fixxxo/media/',
    R2_URL: 'https://pub-1fa33be1060c4b788e72ebffa63c855f.r2.dev/course/',
    SECRET_KEY: 'sdfwqesadwqezdawqesdwqedsdwqdswqdswqefdsdwqfdwqefdsdwqxdwqcxdfedwefsadssqwdrewds'
  },
  images: {
    domains: []
  },
  webpack: config => {
    config.resolve.alias = {
      ...config.resolve.alias,
      apexcharts: path.resolve(__dirname, './node_modules/apexcharts-clevision')
    }

    return config
  }
}
