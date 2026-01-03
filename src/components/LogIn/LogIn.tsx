import React, { useState } from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import axios from 'axios';
import { useDispatch } from 'react-redux';
import { login } from '../../redux/userSlice';
import { useNavigate } from 'react-router-dom';
import useImageCarousel from '../../hooks/useImageCarousel';
import styles from './LogIn.module.scss';
import { showMessage } from '../../redux/messageSlice';

const allProfileImages = Array.from({ length: 23 }, (_, i) => `/images/profiles/${i + 1}.jpg`);

interface LoginFormValues {
  email: string;
  password: string;
}

interface RegisterFormValues {
  fullName: string;
  phone: string;
  email: string;
  password: string;
  confirmPassword: string;
  profilePicture: string;
}

const AuthFlipCard = () => {
  const [isFlipped, setIsFlipped] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const groupSize = 3;
  const { index, goToIndex } = useImageCarousel(allProfileImages.length, false);
  const totalGroups = Math.ceil(allProfileImages.length / groupSize);
  const currentGroupIndex = Math.floor(index / groupSize);
  const groupStartIndex = currentGroupIndex * groupSize;
  const visibleImages = allProfileImages.slice(groupStartIndex, groupStartIndex + groupSize);


  const goToPrevGroup = () => goToIndex(Math.max((currentGroupIndex - 1) * groupSize, 0));
  const goToNextGroup = () => goToIndex(Math.min((currentGroupIndex + 1) * groupSize, (totalGroups - 1) * groupSize));

  const loginSchema = Yup.object({
    email: Yup.string().email('אימייל לא תקין').required('שדה חובה'),
    password: Yup.string().required('שדה חובה'),
  });

  const registerSchema = Yup.object({
    fullName: Yup.string().required('שדה חובה'),
    phone: Yup.string().required('שדה חובה'),
    email: Yup.string().email('אימייל לא תקין').required('שדה חובה'),
    password: Yup.string()
      .min(6, 'לפחות 6 תווים')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'חייב לכלול אותיות קטנות, גדולות וספרות')
      .required('שדה חובה'),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref('password')], 'הסיסמאות לא תואמות')
      .required('שדה חובה'),
    profilePicture: Yup.string().required('יש לבחור תמונת פרופיל'),
  });

 const handleLogin = async (values: LoginFormValues) => {
  try {
    // חיפוש לפי אימייל וסיסמה
    const res = await axios.get(`http://localhost:3001/users`, {
      params: { email: values.email, password: values.password },
    });

    if (res.data.length > 0) {
      const user = res.data[0]; // כולל favorites
      dispatch(login(user));
      localStorage.setItem('user', JSON.stringify(user)); // חובה לשמור את כולו
      // alert('התחברת בהצלחה!');
      dispatch(showMessage({ type: 'success', text: 'התחברת בהצלחה' }));

      navigate('/Home');
    } else {
      // alert('פרטי התחברות שגויים');
      dispatch(showMessage({ type: 'error', text: ' פרטי התחברות שגויים' }));

    }
  } catch {
    alert('שגיאה בשרת');
  }
};

  const handleRegister = async (values: RegisterFormValues) => {
  try {
    // שליפת כל המשתמשים
    const res = await axios.get(`http://localhost:3001/users`);
    const existingUsers = res.data;

    // בדיקת אימייל קיים
    if (existingUsers.some((u: any) => u.email === values.email)) {
      alert('האימייל כבר רשום במערכת');
      setIsFlipped(false);
      return;
    }

    // יצירת ID חדש במספר עולה
    const maxId = existingUsers.reduce((max: number, user: any) => {
      return typeof user.id === 'number' && user.id > max ? user.id : max;
    }, 0);

    const newUser = {
      id: maxId + 1, // ✅ ID עולה במספר
      ...values,
      isAdmin: false,
      favorites: [], // ✅ התחלה ריקה
    };

    // הוספה לשרת
    const savedUser = await axios.post(`http://localhost:3001/users`, newUser);
    // עדכון Redux
    dispatch(login(savedUser.data));

    // שמירה ב-localStorage
    localStorage.setItem('user', JSON.stringify(savedUser.data));

    alert('נרשמת בהצלחה!');
    navigate('/Home');
  } catch (err) {
    console.error('שגיאה בהרשמה:', err);
    alert('שגיאה בשמירת המשתמש');
  }
};

  return (
    <div className={styles.authContainer}>
      <div className={`${styles.card} ${isFlipped ? styles.flipped : ''}`}>
        <div className={styles.cardInner}>
          {/* התחברות */}
          <div className={styles.cardFace}>
            <div className={styles.imageSection}>
              <img src="/images/login.png" alt="login" />
            </div>
            <div className={styles.formSection}>
              <h2>התחברות</h2>
              <Formik initialValues={{ email: '', password: '' }} validationSchema={loginSchema} onSubmit={handleLogin}>
                <Form>
                  <label>אימייל:</label>
                  <Field type="email" name="email" />
                  <ErrorMessage name="email" component="div" />
                  <label>סיסמה:</label>
                  <Field type="password" name="password" />
                  <ErrorMessage name="password" component="div" />
                  <button type="submit">התחבר</button>
                  <p onClick={() => setIsFlipped(true)} className={styles.toggleLink}>
                    אין חשבון? לחץ להרשמה
                  </p>
                </Form>
              </Formik>
            </div>
          </div>

          {/* הרשמה */}
          <div className={`${styles.cardFace} ${styles.cardBack}`}>
            <div className={styles.imageSection}>
              <img src="/images/login.png" alt="register" />
            </div>
            <div className={styles.formSection}>
              <h2>הרשמה</h2>
              <Formik
                initialValues={{
                  fullName: '',
                  phone: '',
                  email: '',
                  password: '',
                  confirmPassword: '',
                  profilePicture: ''
                }}
                validationSchema={registerSchema}
                onSubmit={handleRegister}
              >
                {({ setFieldValue, values }) => (
                  <Form>
                    <label>שם מלא:</label>
                    <Field name="fullName" />
                    <ErrorMessage name="fullName" component="div" />
                    <label>טלפון:</label>
                    <Field name="phone" />
                    <ErrorMessage name="phone" component="div" />
                    <label>אימייל:</label>
                    <Field type="email" name="email" />
                    <ErrorMessage name="email" component="div" />
                    <label>סיסמה:</label>
                    <Field type="password" name="password" />
                    <ErrorMessage name="password" component="div" />
                    <label>אימות סיסמה:</label>
                    <Field type="password" name="confirmPassword" />
                    <ErrorMessage name="confirmPassword" component="div" />

                    <div className={styles.carouselContainer}>
                      <h3>בחר תמונת פרופיל</h3>
                      <div className={styles.carousel}>
                        <button type="button" onClick={goToPrevGroup} disabled={currentGroupIndex === 0}>
                          ←
                        </button>
                        <div className={styles.images}>
                          {visibleImages.map((img, idx) => (
                            <img
                              key={idx}
                              src={img}
                              alt={`Profile ${idx}`}
                              onClick={() => setFieldValue('profilePicture', img)}
                              className={`${styles.profileImage} ${
                                values.profilePicture === img ? styles.selected : ''
                              }`}
                            />
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={goToNextGroup}
                          disabled={currentGroupIndex >= totalGroups - 1}
                        >
                          →
                        </button>
                      </div>
                    </div>

                    <button type="submit">הרשמה</button>
                    <p onClick={() => setIsFlipped(false)} className={styles.toggleLink}>
                      כבר רשומים? התחבר כאן
                    </p>
                  </Form>
                )}
              </Formik>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthFlipCard;
