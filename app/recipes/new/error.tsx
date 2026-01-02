'use client'

import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Recipe creation error:', error)
  }, [error])

  return (
    <div className="container py-8 max-w-4xl">
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold mb-4">Có lỗi xảy ra</h2>
        <p className="text-muted-foreground mb-6">
          {error.message || 'Không thể tải trang tạo công thức. Vui lòng thử lại.'}
        </p>
        <div className="flex gap-4 justify-center">
          <Button onClick={reset}>Thử lại</Button>
          <Link href="/">
            <Button variant="outline">Về trang chủ</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}


