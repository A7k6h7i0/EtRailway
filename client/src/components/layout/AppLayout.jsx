import { useSelector } from 'react-redux';
import Sidebar from './Sidebar';
import Header from './Header';

const AppLayout = ({ children, title }) => {
  const { sidebarOpen } = useSelector((s) => s.ui);

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar />
      
      {/* Main content */}
      <div
        className={`flex-1 flex flex-col transition-all duration-300 ease-in-out ${sidebarOpen ? 'ml-60' : 'ml-16'}`}
        style={{ minWidth: 0 }}
      >
        <Header title={title} />
        <main className="flex-1 p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
