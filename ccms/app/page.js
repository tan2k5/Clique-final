import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-8">
      <div className="max-w-md w-full text-center">
        <h1 className="text-4xl font-bold text-indigo-600 mb-4">
          CCMS Portal
        </h1>
        <p className="text-gray-600 mb-10">
          Welcome to the College Club Management System. Please log in or register to continue.
        </p>
        
        <div className="flex flex-col gap-4">
          <Link 
            href="/login" 
            className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition shadow-md"
          >
            Login to Account
          </Link>
          
          <Link 
            href="/register" 
            className="bg-white border border-gray-200 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-50 transition shadow-sm"
          >
            Register as Student
          </Link>
        </div>

        <p className="mt-8 text-xs text-gray-400">
          Built for [Your College Name]
        </p>
      </div>
    </div>
  );
}