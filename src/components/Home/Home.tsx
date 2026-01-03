import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Spinner } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import styles from './Home.module.scss';
import AppNavbar from '../AppNavbar/AppNavbar';
import useImageCarousel from '../../hooks/useImageCarousel';
import { RootState } from '../../redux/store';
import { useSelector } from 'react-redux';
import { useAppDispatch } from '../../redux/hook';
import { toggleFavoriteAsync } from '../../redux/userSlice';
import { Trash2 } from 'lucide-react';
import { showMessage } from '../../redux/messageSlice';
import axios from 'axios';

interface Trail {
  id: number;
  title: string;
  category: string;
  description: string;
  location: { lat: number; lng: number };
  image: string;
}

const categoryMap: Record<string, string> = {
  nature: 'נוף וטבע',
  historical: 'היסטוריה',
  cultural: 'אומנות',
  adventure: 'אקסטרים',
  water: 'מים',
  food: 'אוכל',
  caves: 'מערות',
  tour: 'סיור',
};

const Home: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useSelector((state: RootState) => state.user.currentUser);
  const isAdmin = user?.isAdmin;
  const favorites = user?.favorites || [];

  const [trips, setTrips] = useState<Trail[]>([]);
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [tripToDelete, setTripToDelete] = useState<number | null>(null);
  const [visibleCount, setVisibleCount] = useState(20); // ✅ הצגת 20 פריטים בלבד

  const { index: bgIndex, goToNext, goToPrev, goToIndex } = useImageCarousel(7, true, 7000);
  const backgroundImages = Array.from({ length: 7 }, (_, i) => `/images/${i + 1}.PNG`);

  useEffect(() => {
    const fetchTrips = async () => {
      try {
        const params: any = {};
        if (selectedCategory) {
          params.category = categoryMap[selectedCategory] || selectedCategory;
        }

        const response = await axios.get<Trail[]>('http://localhost:3001/trips', { params });

        const filteredByName = response.data.filter((trip) =>
          trip.title.toLowerCase().includes(searchText.toLowerCase())
        );

        setTrips(filteredByName);
      } catch (error) {
        dispatch(showMessage({ type: 'error', text: 'שגיאה בטעינת המסלולים' }));
      }
    };

    fetchTrips();
  }, [searchText, selectedCategory]);

  // ✅ גלילה אינסופית - תוספת
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const windowHeight = window.innerHeight;
      const fullHeight = document.documentElement.scrollHeight;

      if (scrollTop + windowHeight >= fullHeight - 200) {
        setVisibleCount((prev) => Math.min(prev + 20, trips.length));
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [trips]);

  const handleDelete = async () => {
    if (!tripToDelete) return;
    try {
      await axios.delete(`http://localhost:3001/trips/${tripToDelete}`);
      const updated = trips.filter((t) => t.id !== tripToDelete);
      setTrips(updated);
      dispatch(showMessage({ type: 'success', text: 'הטיול נמחק בהצלחה' }));
    } catch {
      dispatch(showMessage({ type: 'error', text: 'שגיאה במחיקת הטיול' }));
    } finally {
      setTripToDelete(null);
    }
  };

  return (
    <>
      <AppNavbar onSearchName={setSearchText} onSearchCategory={setSelectedCategory} />

      <div className={styles.heroWrapper}>
        {backgroundImages.map((image, i) => (
          <div
            key={i}
            className={`${styles.heroImage} ${bgIndex === i ? styles.active : ''}`}
            style={{ backgroundImage: `url(${image})` }}
          />
        ))}
        <div className={styles.overlayContent}>
          <h1 className={styles.mainTitle}>גלו את ישראל מחדש</h1>
          <p className={styles.subtitle}>מבחר מסלולים מדהימים – נוף, מים, תרבות ואקסטרים.</p>
        </div>
        <button className={`${styles.arrow} ${styles.prev}`} onClick={goToPrev}>‹</button>
        <button className={`${styles.arrow} ${styles.next}`} onClick={goToNext}>›</button>
        <div className={styles.dots}>
          {backgroundImages.map((_, i) => (
            <div
              key={i}
              className={`${styles.dot} ${bgIndex === i ? styles.on : ''}`}
              onClick={() => goToIndex(i)}
            />
          ))}
        </div>
      </div>

      <Container className="mt-4">
        {trips.length === 0 ? (
          <p className="text-center">לא נמצאו מסלולים תואמים</p>
        ) : (
          <Row xs={1} md={2} lg={3} className="g-4">
            {trips.slice(0, visibleCount).map((trip) => (
              <Col key={trip.id}>
                <Card className={styles.card} onClick={() => navigate(`/trips/${trip.id}`)}>
                  <div className={styles.categoryTag}>{trip.category}</div>
                  <div
                    className={styles.favoriteIcon}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      dispatch(toggleFavoriteAsync(trip.id));
                    }}
                  >
                    {favorites.includes(trip.id) ? '❤️' : '🤍'}
                  </div>
                  <Card.Img variant="top" src={trip.image} className={styles.cardImg} />
                  <Card.Body className={styles.cardBody}>
                    <Card.Title className={styles.cardTitle}>{trip.title}</Card.Title>
                    <Card.Text className={styles.cardText}>{trip.description}</Card.Text>
                    <Link to={`/trips/${trip.id}`} className={styles.cardBtn} onClick={(e) => e.stopPropagation()}>
                      לפרטים
                    </Link>
                    {isAdmin && (
                      <div
                        className={styles.deleteIcon}
                        title="מחק מסלול"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setTripToDelete(trip.id);
                        }}
                      >
                        <Trash2 color="red" size={22} />
                      </div>
                    )}
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </Container>

      {tripToDelete && (
        <div className={styles.popupOverlay} onClick={() => setTripToDelete(null)}>
          <div className={styles.popup} onClick={(e) => e.stopPropagation()}>
            <p>האם אתה בטוח שברצונך למחוק את המסלול?</p>
            <div className={styles.popupButtons}>
              <button className="btn btn-danger" onClick={handleDelete}>מחק</button>
              <button className="btn btn-secondary" onClick={() => setTripToDelete(null)}>ביטול</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Home;
