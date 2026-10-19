import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import "../../style/components/Layout.css";
import Footer from "./Footer";

function Layout() {
  return (
    <div className="layout">
      <main className="layout-main">
        <Navbar />
        <section className="layout-content">
          <Outlet />
        </section>
      </main>
      <Footer/>
    </div>
  );
}

export default Layout;