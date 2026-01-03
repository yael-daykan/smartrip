import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { RootState } from '../../redux/store'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { Container, Row, Col, Card } from 'react-bootstrap'
import styles from './Favorites.module.scss'


interface Trail {
  id: number
  title: string
  image: string
  category?: string
  description?: string
}

const Favorites = () => {
  const currentUser = useSelector((state: RootState) => state.user.currentUser)
  const [trails, setTrails] = useState<Trail[]>([])

  const favoriteIds = currentUser?.favorites || []

  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        const res = await axios.get('http://localhost:3001/trips')
        const allTrails: Trail[] = res.data
const filtered = allTrails.filter(trail => favoriteIds.includes(trail.id));
        setTrails(filtered)
      } catch (err) {
        console.error('שגיאה בטעינת המסלולים המועדפים:', err)
      }
    }

    if (favoriteIds.length > 0) fetchFavorites()
    else setTrails([])
  }, [favoriteIds])

  return (
    <div className={styles.favoritesContainer}>
    <Container className="mt-4">
      <h2 className="mb-4">המסלולים שאהבת ❤️</h2>
      {trails.length === 0 ? (
        <p>לא סימנת עדיין מסלולים כמועדפים.</p>
      ) : (
        <Row xs={1} md={2} lg={3} className="g-4">
          {trails.map((trail) => (
            <Col key={trail.id}>
              <Card className={styles.card}>
                <div className={styles.categoryTag}>{trail.category || 'לא ידוע'}</div>
                <Card.Img variant="top" src={trail.image} className={styles.cardImg} />
                <Card.Body>
                  <Card.Title>{trail.title}</Card.Title>
                  {trail.description && <Card.Text>{trail.description}</Card.Text>}
                  <Link to={`/trips/${trail.id}`} className={styles.cardBtn}>לפרטים</Link>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </Container>
    </div>
  )
}

export default Favorites
