import { styled, useTheme } from '@mui/material/styles'
import React, { Fragment, useEffect, useState } from 'react'
import List from '@mui/material/List'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Collapse from '@mui/material/Collapse'
import Link from 'next/link'
import { Icon } from '@iconify/react'
import { useRouter } from 'next/router'
import { usePathname } from 'next/navigation'
import { LuSchool } from 'react-icons/lu'
import { BiCategoryAlt, BiMoneyWithdraw } from 'react-icons/bi'
import { TfiBlackboard } from 'react-icons/tfi'
import { IoBookSharp } from 'react-icons/io5'
import { PiChalkboardTeacherDuotone, PiExam } from 'react-icons/pi'
import { FaUserGraduate } from 'react-icons/fa'
import { RiParentLine } from 'react-icons/ri'
import { TbMoneybag } from 'react-icons/tb'
import { FaCheckDouble } from 'react-icons/fa'
import { useSelector } from 'react-redux'
import { CiHome } from 'react-icons/ci'
import { MdEmojiEvents, MdOutlineArticle } from 'react-icons/md'

const Navigation = kind => {
  return [
    {
      icon: <CiHome />,
      title_en: 'Home Page',
      title_ar: 'الصفحة الرئيسية',
      path: `setting/home-page`,
      owner: true,
      isParent: false
    },

    {
      icon: <LuSchool />,
      title_en: 'Academic stage',
      title_ar: 'المرحلة الدراسية',
      path: `setting/academic-stage`,
      owner: false,
      isParent: false
    },

    {
      icon: <BiCategoryAlt />,
      title_en: 'Grades',
      title_ar: 'الصفوف',
      path: `setting/grade`,
      owner: false,
      isParent: false
    },
    {
      icon: <TfiBlackboard />,
      title_en: 'Class',
      title_ar: 'الفصول',
      path: `setting/class`,
      owner: false,
      isParent: false
    },
    {
      icon: <IoBookSharp />,
      title_en: 'Subject',
      title_ar: 'المواد',
      path: `setting/subject`,
      owner: false,
      isParent: false
    },
    {
      icon: <PiChalkboardTeacherDuotone />,
      title_en: 'Teacher',
      title_ar: 'المدرسين',
      path: `setting/teacher`,
      owner: true,
      isParent: false
    },
    {
      icon: <FaUserGraduate />,
      title_en: 'Student',
      title_ar: 'الطلاب',
      path: `setting/student`,
      owner: true,
      isParent: false
    },
    {
      icon: <RiParentLine />,
      title_en: 'Guardian',
      title_ar: 'ولي الأمر',
      path: `setting/guardian`,
      owner: true,
      isParent: false
    },

    {
      icon: <TbMoneybag />,
      title_en: 'Transactions',
      title_ar: 'المعاملات',
      path: `setting/invoice`,
      owner: true,
      isParent: true,
      children: [
        {
          icon: <TbMoneybag />,
          title_en: 'Add Invoice',
          title_ar: 'إضافة فواتير',
          path: `setting/add-invoice`
        },
        {
          icon: <TbMoneybag />,
          title_en: 'Invoice',
          title_ar: 'الفواتير',
          path: `setting/invoice`
        },
        {
          icon: <TbMoneybag />,
          title_en: 'Add Expenses',
          title_ar: 'إضافة مصروفات',
          path: `setting/add-expense`
        },
        {
          icon: <TbMoneybag />,
          title_en: 'Expenses',
          title_ar: 'المصروفات',
          path: `setting/expense`
        }
      ]
    },
    {
      icon: <FaCheckDouble />,
      title_en: 'Attendance',
      title_ar: 'الحضور والغياب',
      path: `setting/attendance`,
      owner: false,
      isParent: true
    },
    {
      icon: <MdOutlineArticle />,
      title_en: 'Article',
      title_ar: 'المقالات',
      path: `setting/news`,
      owner: true,
      isParent: false
    },
    {
      icon: <MdEmojiEvents  />,
      title_en: 'Events',
      title_ar: 'الفعاليات',
      path: `setting/events`,
      owner: true,
      isParent: false
    }
  ]
}

const RenderIcon = ({ iconName }) => {
  if (iconName === 'radix-icons:dot') {
    return (
      <Icon
        fontSize='15px'
        style={{ marginInlineEnd: '0 !important', marginInlineStart: '0 !important' }}
        icon={iconName}
      />
    )
  }

  return <div className='text-xl'>{iconName}</div>
}

const SidebarItem = ({ item, navHover }) => {
  const [open, setOpen] = useState(false)
  const { locale } = useRouter()
  const router = usePathname()

  const LinkStyled = styled(Link)(({ theme, isSelected }) => ({
    textDecoration: 'none',
    color: `${isSelected ? 'red' : theme.palette.text.primary} !important`,
    textAlign: locale === 'ar' ? 'right' : 'left',
    fontWeight: isSelected ? 'bold' : 'normal'
  }))

  const handleClick = () => {
    setOpen(!open)
  }

  const isPathActive = path => {
    if (router === '/' && path === '') {
      return true
    } else {
      if (router?.includes(path)) {
        return true
      } else {
        return false
      }
    }
  }

  useEffect(() => {
    if (!navHover) {
      setOpen(false)
    }
  }, [navHover])

  useEffect(() => {
    if (router?.includes(item?.path)) {
      setOpen(true)
    }
  }, [item?.path, router])

  return (
    <>
      {item.children ? (
        <div>
          <div
            onClick={handleClick}
            className={`${!navHover ? 'h_menu' : 's_menu'} menuDe ${
              item.children.map(e => router?.includes(e.path)).includes(true) ? 'active2' : ''
            }`}
            style={{ textDecoration: 'none' }}
          >
            <ListItemButton className='menu_LI_Icon'>
              <ListItemIcon sx={{ marginInlineEnd: '5px !important', marginInlineStart: '0 !important' }}>
                <RenderIcon iconName={item.icon} />
              </ListItemIcon>
              <ListItemText
                className='menu_LI_text !duration-0'
                primary={item[`title_${locale}`]}
                style={{ textAlign: locale === 'ar' ? 'right' : 'left', transition: '2s linear', fontSize: '15px' }}
              />

              <Icon
                icon='ph:caret-down-light'
                className={` ${!open ? (locale === 'ar' ? 'rotate-90' : '-rotate-90') : ''} duration-300 !text-xl`}
              />
            </ListItemButton>
          </div>
          <Collapse
            sx={{ background: ' ', margin: !navHover ? '0 10px' : '0 30px' }}
            className='!px-0'
            in={open}
            timeout='auto'
            unmountOnExit
          >
            <List component='div' disablePadding>
              {item.children.map((child, index) => (
                <Fragment key={child[`title_${locale}`]}>
                  <LinkStyled
                    className={`${!navHover ? 'h_menu' : 's_menu'} menuDe  ${
                      isPathActive('/' + child.path) ? 'active ' : ''
                    } children`}
                    href={`/${locale}/${child.path}`}
                    key={child[`title_${locale}`]}
                  >
                    <ListItemButton className='menu_LI_Icon' sx={{ pl: 4 }}>
                      <ListItemIcon
                        sx={{
                          marginInlineEnd: '5px !important',
                          marginInlineStart: '0 !important',
                          fontSize: '5px !important'
                        }}
                      >
                        <div className='!text-[5px]'>
                          <RenderIcon iconName={'radix-icons:dot'} />
                        </div>
                      </ListItemIcon>
                      <ListItemText
                        className='menu_LI_text'
                        style={{ textAlign: locale === 'ar' ? 'right' : 'left' }}
                        primary={child[`title_${locale}`]}
                      />
                    </ListItemButton>
                  </LinkStyled>
                  <div className={`${index === item.children.length - 1 ? '!mb-3' : ''}`}></div>
                </Fragment>
              ))}
            </List>
          </Collapse>
        </div>
      ) : (
        <LinkStyled
          className={`${!navHover ? 'h_menu' : 's_menu'} menuDe ${isPathActive(item.path) ? 'active ' : ''}`}
          style={{ textDecoration: 'none' }}
          href={`/${locale}/${item.path}`}
        >
          <ListItemButton className='menu_LI_Icon'>
            <ListItemIcon sx={{ marginInlineEnd: '5px !important', marginInlineStart: '0 !important' }}>
              <RenderIcon iconName={item.icon} />
            </ListItemIcon>
            <ListItemText
              className='menu_LI_text'
              primary={item[`title_${locale}`]}
              style={{ textAlign: locale === 'ar' ? 'right' : 'left', transition: '2s linear', fontSize: '15px' }}
            />
          </ListItemButton>
        </LinkStyled>
      )}
    </>
  )
}

const ListGroupMap = ({ navHover }) => {
  const { locale } = useRouter()
  const user = useSelector(state => state.auth.data)
  const kind = user?.kind

  const IsOwner = Navigation(user?.kind).filter(item => (item.owner ? kind === 'owner' : true))

  const IsParent = Navigation(user?.kind).filter(item => item.isParent)

  const MapData =
    kind === 'owner'
      ? IsOwner
      : [
          ...IsParent,
          {
            icon: <PiExam />,
            title_en: 'Exams',
            title_ar: 'الامتحانات',
            path: `setting/exams`,
            owner: true,
            isParent: true
          }
        ]

  return (
    <List component='nav'>
      {MapData.map(item => (
        <SidebarItem navHover={navHover} key={item[`title_${locale}`]} item={item} />
      ))}
    </List>
  )
}

export default ListGroupMap
