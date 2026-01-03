import React, { FC } from 'react';
import styles from './AddTrip.module.scss';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useDispatch,useSelector} from 'react-redux';
import {  showMessage} from '../../redux/messageSlice';
import { RootState } from '../../redux/store';

interface AddTripProps {}

const AddTrip: FC<AddTripProps> = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch()

  const initialValues = {
    title: '',
    description: '',
    category: 'nature',
    image: '', // רק מחרוזת לשם קובץ או נתיב
    detailImage: '',
    location: '',
    price: 0,
  };

  const validationSchema = Yup.object({
    title: Yup.string().required('שדה חובה'),
    // description: Yup.string().required('שדה חובה'),
    // category: Yup.string().required('שדה חובה'),
    // image: Yup.string().required('יש להזין נתיב תמונה'),
    // detailImage: Yup.string().required('יש להזין נתיב תמונה נוספת'),
    // location: Yup.string()
    //   .matches(/^-?\d+(\.\d+)?,-?\d+(\.\d+)?$/, 'יש להזין מיקום בפורמט תקין: latitude,longitude')
    //   .required('שדה חובה'),
    // price: Yup.number().min(0, 'מחיר לא יכול להיות שלילי').required('שדה חובה'),
  });

  const handleSubmit = async (values: typeof initialValues) => {
    debugger
    try {
      const res = await axios.get('http://localhost:3001/trips');
      const existingTrips = res.data;
      const maxId = existingTrips.reduce((max: number, trip: any) => {
        const idNum = typeof trip.id === 'number' ? trip.id : parseInt(trip.id);
        return idNum > max ? idNum : max;
      }, 0);

      const [lat, lng] = values.location.split(',').map(Number);

      await axios.post('http://localhost:3001/trips', {
        id: String(maxId + 1) ,
        title: values.title,
        description: values.description,
        category: values.category,
        image: values.image, // הנתיב של התמונה
        detailImage: values.detailImage, // הנתיב של התמונה הנוספת
        location: { lat, lng },
        price: values.price,
      });
dispatch(showMessage({ text: 'הטיול נוסף בהצלחה !', type: 'success' }))

      // alert('הטיול נוסף בהצלחה');
      navigate('/Home');
    } catch (err) {
      // console.error('שגיאה בשרת:', err);
      // alert('שגיאה בהוספת הטיול');
      dispatch(showMessage({ type: 'error', text: 'שגיאה בהוספת הטיול' }));
    }
  };

  return (
    <div className={styles.AddTrip}>
      <h2>הוספת מסלול חדש</h2>
      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}

      >
        <Form className={styles.form}>
          <div>
            <label htmlFor="title">שם המסלול</label>
            <Field type="text" name="title" />
            <ErrorMessage name="title" component="div" className={styles.error} />
          </div>

          <div>
            <label htmlFor="description">תיאור</label>
            <Field as="textarea" name="description" />
            <ErrorMessage name="description" component="div" className={styles.error} />
          </div>

          <div>
            <label htmlFor="category">קטגוריה</label>
            <Field as="select" name="category">
              <option value="נוף וטבע">נוף וטבע</option>
              <option value="היסטוריה">היסטוריה</option>
              <option value="אומנות">אומנות</option>
              <option value="אקסטרים">אקסטרים</option>
              <option value="מים">מים</option>
              <option value="אוכל">אוכל</option>
              <option value="מערות">מערות</option>
              <option value="סיור">סיור</option>
            </Field>
            <ErrorMessage name="category" component="div" className={styles.error} />
          </div>

          <div>
            <label htmlFor="image">נתיב תמונה (למשל: /images/newTrip.png)</label>
            <Field type="text" name="image" />
            <ErrorMessage name="image" component="div" className={styles.error} />
          </div>
<div>
            <label htmlFor="image">נתיב תמונה נוספת(למשל: /images/newTrip.png)</label>
            <Field type="text" name="image" />
            <ErrorMessage name="image" component="div" className={styles.error} />
          </div>
          <div>
            <label htmlFor="location">מיקום (לדוגמה: 32.055,34.77)</label>
            <Field type="text" name="location" />
            <ErrorMessage name="location" component="div" className={styles.error} />
          </div>

          <div>
            <label htmlFor="price">מחיר</label>
            <Field type="number" name="price" min="0" />
            <ErrorMessage name="price" component="div" className={styles.error} />
          </div>

          <button  type="submit">הוסף מסלול</button>
        </Form>
      </Formik>
    </div>
  );
};

export default AddTrip;
