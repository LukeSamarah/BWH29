export default function SetupPage() {
  return (
    <main className="min-h-screen p-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Supabase Auth Setup</h1>
        
        <div className="space-y-6">
          <div className="border rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Step 1: Enable Anonymous Sign-ins</h2>
            <ol className="list-decimal list-inside space-y-2">
              <li>Go to your Supabase Dashboard</li>
              <li>Navigate to Authentication → Providers</li>
              <li>Find "Anonymous" provider</li>
              <li>Toggle it ON</li>
            </ol>
          </div>

          <div className="border rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Step 2: Create Admin User</h2>
            <ol className="list-decimal list-inside space-y-2">
              <li>Go to Authentication → Users</li>
              <li>Click "Add User"</li>
              <li>Email: <code className="bg-gray-100 px-2 py-1 rounded">admin@example.com</code></li>
              <li>Password: <code className="bg-gray-100 px-2 py-1 rounded">admin123</code></li>
              <li>User Metadata (JSON): <code className="bg-gray-100 px-2 py-1 rounded">{`{"role": "admin"}`}</code></li>
              <li>Click "Create User"</li>
            </ol>
          </div>

          <div className="bg-green-50 border border-green-200 rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-2 text-green-800">After Setup</h2>
            <p className="text-green-700">
              Once both steps are complete, you can log in at <a href="/login" className="underline">/login</a>
            </p>
            <div className="mt-4 space-y-2">
              <p><strong>Admin:</strong> admin@example.com / admin123</p>
              <p><strong>Guest:</strong> Any email + code GH2024</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
