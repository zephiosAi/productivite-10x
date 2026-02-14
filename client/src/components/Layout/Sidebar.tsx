import { NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import styles from './Sidebar.module.css';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: '\u2302' },
  { to: '/goals', label: 'Objectifs', icon: '\u2691' },
  { to: '/tasks', label: 'T\u00e2ches', icon: '\u2611' },
  { to: '/schedule', label: 'Planning', icon: '\u2637' },
  { to: '/performance', label: 'Performance', icon: '\u2197' },
];

export function Sidebar() {
  const { user, logout } = useAuth();

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <h1>10X</h1>
        <span>Productivit\u00e9</span>
      </div>

      <nav className={styles.nav}>
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.active : ''}`
            }
          >
            <span className={styles.icon}>{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className={styles.userSection}>
        <div className={styles.userName}>{user?.name}</div>
        <button onClick={logout} className={styles.logoutBtn}>
          D\u00e9connexion
        </button>
      </div>
    </aside>
  );
}
