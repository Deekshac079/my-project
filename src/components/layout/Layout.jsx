export default function Layout({ sidebar, children, inspector }) {
  return (
    <div className="flex h-screen overflow-hidden">
      
      {/* Sidebar */}
      <div className="w-64 bg-[#020617] border-r border-white/10 p-4">
        {sidebar}
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {children}
      </div>

      {/* Inspector Panel */}
      <div className="w-80 bg-[#020617] border-l border-white/10 p-4">
        {inspector}
      </div>
    </div>
  );
}