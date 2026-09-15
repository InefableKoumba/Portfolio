import { NextRequest, NextResponse } from 'next/server'
import { locales } from '@/app/[lang]/dictionaries'

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Redirect /mybgr directly to the Google Play Store
  if (pathname === '/mybgr') {
    return NextResponse.redirect('https://play.google.com/store/apps/details?id=com.franzer.mybgr')
  }

  // Skip Next.js internals and static files
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/assets') ||
    /\.(.*)$/.test(pathname)
  ) {
    return NextResponse.next()
  }

  // Check if a supported locale is already in the path
  const pathnameHasLocale = locales.some(
    (locale) =>
      pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  )

  if (pathnameHasLocale) return NextResponse.next()

  // Default to French ('fr')
  request.nextUrl.pathname = `/fr${pathname}`
  return NextResponse.redirect(request.nextUrl)
}

export const config = {
  matcher: ['/((?!_next|api|assets|.*\\..*).*)'],
}

