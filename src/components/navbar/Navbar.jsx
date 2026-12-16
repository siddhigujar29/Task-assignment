import '../../css/Navbar.css'

function Navbar({ title, currentUser, onOpenMenu }) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="menu-btn"
          onClick={onOpenMenu}
          aria-label="Open menu"
        >
          ☰
        </button>
        <h1 className="page-title">{title}</h1>
      </div>

      <div className="topbar-right">
        <div className="user-profile">
          <span className="user-avatar">{currentUser?.name?.charAt(0) || 'U'}</span>
          <div>
            <p className="user-name">{currentUser?.name || ''}</p>
            <p className="user-role">{currentUser?.role || ''}</p>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Navbar
