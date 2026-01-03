import { Navbar, Nav, Container, Form, FormControl } from 'react-bootstrap';
import { Link, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { useState, useEffect } from 'react';
import { RootState } from '../../redux/store';
import styles from './AppNavbar.module.scss';
import { FaHome, FaUser, FaPlus, FaSignInAlt, FaSignOutAlt } from 'react-icons/fa';
import { logout } from '../../redux/userSlice';

interface Props {
  onSearchName: (value: string) => void;
  onSearchCategory: (value: string) => void;
}

const AppNavbar = ({ onSearchName = () => {}, onSearchCategory = () => {} }: Props) => {
  const user = useSelector((state: RootState) => state.user.currentUser);
  const isAdmin = user?.isAdmin;
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const location = useLocation();
  const isHome = location.pathname === '/Home';

  const dispatch = useDispatch();

  useEffect(() => {
    const timeout = setTimeout(() => {
      onSearchName(search);
    }, 500);
    return () => clearTimeout(timeout);
  }, [search]);

  useEffect(() => {
    onSearchCategory(category);
  }, [category]);

  return (
    <Navbar expand="lg" className={styles.navbar} fixed="top">
      <Container fluid className={styles.navContent}>
        <Nav className={styles.rightNav}>
          <Nav.Link as={Link} to="/Home" className={styles.navLink}>
            <FaHome className={styles.icon} /> בית
          </Nav.Link>
          <Nav.Link as={Link} to="/UserProfile" className={styles.navLink}>
            <FaUser className={styles.icon} />
          </Nav.Link>
          <Nav.Link as={Link} to="/Favorites" className={styles.navLink}>
            ❤️ המועדפים שלי
          </Nav.Link>
          {isAdmin && (
            <Nav.Link as={Link} to="/AddTrip" className={styles.navLink}>
              <FaPlus className={styles.icon} /> הוספת מסלול
            </Nav.Link>
          )}
        </Nav>

        <Navbar.Brand as={Link} to="/Home" className={styles.brand}>
          SmarTrip
        </Navbar.Brand>

        <Nav className={styles.leftNav}>
          {isHome && (
            <Form className={styles.searchForm}>
              <div className={styles.searchGroup}>
                <FormControl
                  type="text"
                  placeholder="חפש לפי שם"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className={styles.searchInput}
                />
                <Form.Select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className={styles.categorySelect}
                >
                  <option value="">קטגוריה</option>
                  <option value="nature">נוף וטבע</option>
                  <option value="historical">היסטוריה</option>
                  <option value="cultural">אומנות</option>
                  <option value="adventure">אקסטרים</option>
                  <option value="water">מים</option>
                  <option value="food">אוכל</option>
                  <option value="caves">מערות</option>
                  <option value="tour">סיור</option>
                </Form.Select>
              </div>
            </Form>
          )}

          {!user ? (
            <Nav.Link as={Link} to="/" className={styles.navLink}>
              <FaSignInAlt className={styles.icon} /> התחברות
            </Nav.Link>
          ) : (
            <Nav.Link as={Link} to="/" className={styles.navLink} onClick={() => dispatch(logout())}>
              <FaSignOutAlt className={styles.icon} /> התנתקות ({user?.fullName})
            </Nav.Link>
          )}
        </Nav>
      </Container>
    </Navbar>
  );
};

export default AppNavbar;
