import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { NewRecipePageContent } from '@/components/new-recipe-page-content'

export default async function NewRecipePage() {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      redirect('/login')
    }

    return <NewRecipePageContent />
  } catch (error: any) {
    // If Supabase is not configured, show a helpful message
    if (error.message?.includes('Missing Supabase environment variables')) {
      return (
        <div className="container py-8 max-w-4xl mx-auto px-4">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
            <h2 className="text-xl font-bold mb-2">Cần cấu hình Supabase</h2>
            <p className="text-muted-foreground mb-4">
              Vui lòng tạo file <code className="bg-gray-100 px-2 py-1 rounded">.env.local</code> và thêm:
            </p>
            <pre className="bg-gray-100 p-4 rounded text-sm overflow-x-auto">
{`NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key`}
            </pre>
            <p className="text-sm text-muted-foreground mt-4">
              Xem file <code className="bg-gray-100 px-2 py-1 rounded">SETUP.md</code> để biết hướng dẫn chi tiết.
            </p>
          </div>
        </div>
      )
    }
    
    // For other errors, redirect to login
    redirect('/login')
  }
}

