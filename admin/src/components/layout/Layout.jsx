import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";
import "../../style/layout/Layout.css";
import Footer from "./Footer";

function Layout() {
  return (
    <div className="layout">
      <Sidebar />

      <main className="layout-main">
        <Header />

        <section className="layout-content">
          <Outlet />
        </section>
        <footer>
          <Footer/>
        </footer>
      </main>
    </div>
  );
}

export default Layout;