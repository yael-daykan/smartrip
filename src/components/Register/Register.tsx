import React, { FC } from 'react';
// import styles from './Register.module.scss';
// import { Formik, Form, Field, ErrorMessage  } from 'formik';
// import * as Yup from 'yup';
// import axios from 'axios';
// import { useNavigate } from 'react-router-dom';
// import { login } from '../../redux/userSlice';
// import { useDispatch } from 'react-redux';

// interface RegisterProps {}

// const Register: FC<RegisterProps> = () => {
//   const navigate = useNavigate();
//   const dispatch = useDispatch();

//   const initialValues = {
//     fullName: '',
//     phone: '',
//     email: '',
//     password: '',
//     confirmPassword: '',
//     profilePicture: '', 

//   };

//   const validationSchema = Yup.object({
//     fullName: Yup.string().required('שדה חובה'),
//     phone: Yup.string().required('שדה חובה'),
//     email: Yup.string().email('אימייל לא תקין').required('שדה חובה'),
//     password: Yup.string()
//       .min(6, 'סיסמה קצרה מדי')
//       .matches(
//         /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{6,}$/,
//         'הסיסמה חייבת להכיל אותיות גדולות, קטנות ומספרים'
//       )
//       .required('שדה חובה'),
//     confirmPassword: Yup.string()
//       .oneOf([Yup.ref('password'), undefined], 'הסיסמאות אינן תואמות')
//       .required('שדה חובה'),
//   });

//   const handleSubmit = async (values: typeof initialValues) => {
//     try {
//       const res = await axios.get(`http://localhost:3001/users`, {
//         params: {
//           email: values.email,
//         },
//       });

//       if (res.data.length > 0) {
//         alert('משתמש קיים, נא להתחבר');
//         dispatch(login(res.data[0]));
//         navigate('/login');
//       } else {
//         // הרשמה
//         await axios.post(`http://localhost:3001/users`, {
//           fullName: values.fullName,
//           phone: values.phone,
//           email: values.email,
//           password: values.password,
//           isAdmin: false,
//           profilePicture: values.profilePicture, 

//         });

//         // שליפה מחדש כדי לשמור ל־Redux
//         const res2 = await axios.get(`http://localhost:3001/users`, {
//           params: { email: values.email },
//         });

//         dispatch(login(res2.data[0]));
//         alert('הרשמה בוצעה בהצלחה!');
//         navigate('/Home');
//       }
//     } catch (err) {
//       alert('שגיאה בשרת');
//     }
//   };

//   return (
//     <div className={styles.Register}>
//       <h2>הרשמה</h2>
//       <Formik initialValues={initialValues} validationSchema={validationSchema} onSubmit={handleSubmit} >
//           {({ setFieldValue, values }) => (

//         <Form>
//           <div>
//             <label>שם מלא:</label>
//             <Field type="text" name="fullName" />
//             <ErrorMessage name="fullName" component="div" />
//           </div>

//           <div>
//             <label>טלפון:</label>
//             <Field type="text" name="phone" />
//             <ErrorMessage name="phone" component="div" />
//           </div>

//           <div>
//             <label>אימייל:</label>
//             <Field type="email" name="email" />
//             <ErrorMessage name="email" component="div" />
//           </div>

//           <div>
//             <label>סיסמה:</label>
//             <Field type="password" name="password" />
//             <ErrorMessage name="password" component="div" />
//           </div>

//           <div>
//             <label>אימות סיסמה:</label>
//             <Field type="password" name="confirmPassword" />
//             <ErrorMessage name="confirmPassword" component="div" />
//           </div>
//           <div>
//   <label>תמונת פרופיל:</label>
//   <input
//     type="file"
//     accept="image/*"
//     onChange={(event) => {
//       const file = event.currentTarget.files?.[0]
//       if (file) {
//         const reader = new FileReader()
//         reader.onloadend = () => {
//           const base64 = reader.result as string
//           setFieldValue('profilePicture', base64)
//         }
//         reader.readAsDataURL(file)
//       }
//     }}
//   />
// </div>


//           <button type="submit">הרשמה</button>
//         </Form>
//           )}
//       </Formik>
//     </div>
//   );
// };

// export default Register;
