import AdminNav from '@/components/admin/AdminNav'

export const metadata = { title: 'Admin — Toronto Vintners Club' }

// This layout applies to all /admin/* pages EXCEPT /admin/login
// (login has its own override layout that returns children directly)
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminNav />
      <div className="flex-1 overflow-auto pt-12 md:pt-0">
        {children}
      </div>
    </div>
  )
}
