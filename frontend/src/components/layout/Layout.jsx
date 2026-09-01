import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import "../../style/components/Layout.css";

function Layout() {
  return (
    <div className="layout">
      <main className="layout-main">
        <Navbar />
        <section className="layout-content">
          <Outlet />
        </section>
      </main>
    </div>
  );
}

export default Layout;