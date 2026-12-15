import '../../css/Navbar.css'

function Navbar({ title, users, userIndex, currentUser, onRoleChange, onOpenMenu }) {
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
        <select
          className="role-switch"
          value={userIndex}
          onChange={(e) => onRoleChange(Number(e.target.value))}
          aria-label="Switch demo role"
        >
          {users.slice(0, 2).map((user, index) => (
            <option key={user.id} value={index}>
              Demo Role: {user.role}
            </option>
          ))}
        </select>

        <div className="user-profile">
          <span className="user-avatar">{currentUser.name.charAt(0)}</span>
          <div>
            <p className="user-name">{currentUser.name}</p>
            <p className="user-role">{currentUser.role}</p>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Navbar
