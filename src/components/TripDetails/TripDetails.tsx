import React, { FC, useEffect, useState, useMemo } from 'react'
import styles from './TripDetails.module.scss'
import { useParams } from 'react-router-dom'
import axios from 'axios'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import { Spinner } from 'react-bootstrap'
import { Formik, Form, Field, ErrorMessage } from 'formik'
import * as Yup from 'yup'
import { useSelector,useDispatch } from 'react-redux'
import { RootState } from '../../redux/store'
import { Trash2 } from 'lucide-react'
import { showMessage } from '../../redux/messageSlice'
import useFetch from '../../hooks/useFetch';

interface TripDetailsProps { }

interface Trip {
  id: number
  title: string
  description: string
  image: string
 detailImage: string
  price: number
  category: string
  location: {
    lat: number
    lng: number
  }
}

interface Review {
  id: number
  tripId: number
  user: string
  content: string
  rating?: number
  date?: string
}

const AutoResizeMap = () => {
  const map = useMap()
  useEffect(() => {
    setTimeout(() => {
      map.invalidateSize()
    }, 100)
  }, [map])
  return null
}

const TripDetails: FC<TripDetailsProps> = () => {
  const { id } = useParams()
  const [trip, setTrip] = useState<Trip | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [showMapPopup, setShowMapPopup] = useState(false)
  const [showAllReviews, setShowAllReviews] = useState(false)
  const [reviewToDelete, setReviewToDelete] = useState<number | null>(null)
const dispatch = useDispatch()


  const currentUser = useSelector((state: RootState) => state.user.currentUser)
  const currentUserName = currentUser?.fullName || 'משתמש אנונימי'

  useEffect(() => {
    const fetchData = async () => {
      try {
        const tripRes = await axios.get(`http://localhost:3001/trips/${id}`)
        const reviewsRes = await axios.get(`http://localhost:3001/reviews?tripId=${Number(id)}`)
          dispatch(showMessage({ type: 'success', text: 'נכנסת לדף הטיול!' }));

        setTrip(tripRes.data)
        setReviews(reviewsRes.data)
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [id])

  const handleReviewSubmit = async (values: { comment: string; rating: number }, { resetForm }: any) => {
    try {
      await axios.post('http://localhost:3001/reviews', {
        tripId: Number(id),
        user: currentUserName,
        content: values.comment,
        rating: values.rating,
        date: new Date().toISOString().slice(0, 10),
      })
      const res = await axios.get(`http://localhost:3001/reviews?tripId=${Number(id)}`)
      setReviews(res.data)
      resetForm()
    } catch (err) {
      alert('שגיאה בשליחת חוות הדעת')
    }
  }

  const reviewDelete = async (reviewId: number) => {
    try {
      await axios.delete(`http://localhost:3001/reviews/${reviewId}`)
      setReviews((prev) => prev.filter((r) => r.id !== reviewId))
      setReviewToDelete(null)
    } catch (error) {
      alert('שגיאה במחיקת חוות הדעת')
    }
  }

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return 0
    const total = reviews.reduce((sum, r) => sum + (r.rating || 0), 0)
    return parseFloat((total / reviews.length).toFixed(1))
  }, [reviews])

  if (loading || !trip) return <Spinner animation="border" />

  return (
    <div>
      <div className={styles['trip-details-wrapper']}>
        <img src={trip.detailImage} alt={trip.title} className={styles['trip-image']} />
        <div className={styles['trip-info']}>
          <h2>{trip.title}</h2>
          <p>{trip.description}</p>
          <p><strong>קטגוריה:</strong> {trip.category}</p>
          <p><strong>מחיר:</strong> {trip.price} ש"ח</p>
          <p className={styles['reviews-count']}><strong>מספר חוות דעת:</strong> {reviews.length}</p>
          <p><strong>דירוג ממוצע:</strong> {averageRating} ⭐</p>
        </div>
      </div>

      <div className={styles['map-and-reviews']}>
        <div className={styles['map-preview']} onClick={() => setShowMapPopup(true)}>
          <div style={{ height: '100%', width: '100%' }}>
            <MapContainer
              center={[trip.location.lat, trip.location.lng]}
              zoom={12}
              scrollWheelZoom={false}
              style={{ height: '100%', width: '100%' }}
            >
              <AutoResizeMap />
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              />
              <Marker position={[trip.location.lat, trip.location.lng]}>
                <Popup>{trip.title}</Popup>
              </Marker>
            </MapContainer>
          </div>
          <div className={styles['map-overlay']}>{trip.title}</div>
        </div>

        <div className={styles['reviews-section']}>
          <h3 className={styles['reviews-header']}>חוות דעת</h3>
          {reviews.length === 0 ? (
            <p className={styles['no-reviews']}>אין חוות דעת עדיין.</p>
          ) : (
            <>
              <div className={styles['review-card']}>
                <div className={styles['review-user']}>{reviews[0].user}</div>
                <div className={styles['review-comment']}>{reviews[0].content}</div>
                {reviews[0].date && <small>{reviews[0].date}</small>}
                {reviews[0].rating && <div>דירוג: {reviews[0].rating} ⭐</div>}
                {reviews[0].user === currentUserName && (
                  <button
                    className={styles.deleteIcon}
                    onClick={() => setReviewToDelete(reviews[0].id)}
                  
                     title="מחק מסלול"
                        >
                          <Trash2 color="red" size={22} />
                  </button>
                )}
              </div>

              {reviews.length > 1 && (
                <button className={styles['see-more-btn']} onClick={() => setShowAllReviews(true)}>
                  צפייה בכל חוות הדעת ({reviews.length})
                </button>
              )}
            </>
          )}

          <Formik
            initialValues={{ comment: '', rating: 5 }}
            validationSchema={Yup.object({
              comment: Yup.string().required('שדה חובה'),
              rating: Yup.number().min(1).max(5).required('שדה חובה'),
            })}
            onSubmit={handleReviewSubmit}
          >
            {() => (
              <Form className={styles['review-form']}>
                <label>הוסף חוות דעת:</label>
                <Field
                  as="textarea"
                  name="comment"
                  className={styles['review-textarea']}
                  placeholder="כתוב את דעתך..."
                />
                <ErrorMessage name="comment" component="div" className={styles['error']} />
                <label>דירוג (1-5):</label>
                <Field as="select" name="rating" className="form-select">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <option key={num} value={num}>{num}</option>
                  ))}
                </Field>
                <ErrorMessage name="rating" component="div" className={styles['error']} />
                <div className={styles['review-form-buttons']}>
                  <button type="submit" className={`${styles['submit-btn']} submit-btn`}>שלח</button>
                </div>
              </Form>
            )}
          </Formik>
        </div>
      </div>

      {showMapPopup && (
        <div className={styles['map-popup']} onClick={() => setShowMapPopup(false)}>
          <div className={styles['map-popup-inner']} onClick={(e) => e.stopPropagation()}>
            <MapContainer
              center={[trip.location.lat, trip.location.lng]}
              zoom={13}
              scrollWheelZoom={true}
              style={{ height: '100%', width: '100%' }}
            >
              <AutoResizeMap />
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <Marker position={[trip.location.lat, trip.location.lng]}>
                <Popup>{trip.title}</Popup>
              </Marker>
            </MapContainer>
          </div>
        </div>
      )}

      {showAllReviews && (
        <div className={styles['review-popup']} onClick={() => setShowAllReviews(false)}>
          <div className={styles['review-popup-inner']} onClick={(e) => e.stopPropagation()}>
            <h4>כל חוות הדעת</h4>
            <div className={styles['popup-reviews-list']}>
              {reviews.map((rev) => (
                <div key={rev.id} className={styles['review-card']}>
                  <div className={styles['review-user']}>{rev.user}</div>
                  <div className={styles['review-comment']}>{rev.content}</div>
                  {rev.date && <small>{rev.date}</small>}
                  {rev.rating && <div>דירוג: {rev.rating} ⭐</div>}
                  {rev.user === currentUserName && (
                    <button
                      className={styles.deleteIcon}
                      onClick={() => setReviewToDelete(rev.id)}
                      style={{ marginTop: '0.5rem' }}
                      title="מחק מסלול"
                        >
                          <Trash2 color="red" size={22} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      {reviewToDelete !== null && (
        <div className={styles.popupOverlay} onClick={() => setReviewToDelete(null)}>
          <div className={styles.popup} onClick={(e) => e.stopPropagation()}>
            <p>האם אתה בטוח שברצונך למחוק את חוות הדעת?</p>
            <div className={styles.popupButtons}>
              <button className="btn btn-danger" onClick={() => reviewDelete(reviewToDelete)}>
                מחק
              </button>
              <button className="btn btn-secondary" onClick={() => setReviewToDelete(null)}>
                בטל
              </button>
            </div>
          </div>
        </div>
      )}


    </div>
  )
}


export default TripDetails
