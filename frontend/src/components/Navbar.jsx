import "../style/components/Navbar.css"

function Navbar() {
    return (
        <nav className="navbar position-fixed top-0 start-0 w-100 z-3" >
            <div className="container-fluid">
                <a className="navbar-brand">
                    <img
                        src="/Zyrax-Lost-Logo-icon.svg"
                        alt="Zyrax Lost Logo"
                        title="Zyrax Lost Icon"
                        width="30"
                        height="24"
                    />
                </a>

                <form className="d-flex" role="search">
                    <input
                        className="form-control me-2"
                        type="search"
                        placeholder="Busque por um item"
                        aria-label="Buscar"
                    />

                    <button
                        className="btn btn-outline"
                        type="submit"
                    >
                        Buscar
                    </button>
                </form>
            </div>
        </nav>
    )
}

export default Navbar
