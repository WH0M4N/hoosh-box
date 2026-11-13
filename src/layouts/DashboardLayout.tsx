import { Outlet } from "react-router";
import Sidebar from "../shared/components/Sidebar";
import Topbar from "../shared/components/Topbar";

const DashboardLayout = () => {
  return (
    <div className="app-layout" dir="rtl">
      <Sidebar />

      <div className="main-layout">
        <Topbar />

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
