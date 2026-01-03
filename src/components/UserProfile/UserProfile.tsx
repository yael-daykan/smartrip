import React, { FC } from 'react';
import styles from './UserProfile.module.scss';
import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store';

interface UserProfileProps {}

const UserProfile: FC<UserProfileProps> = () => {
  const user = useSelector((state: RootState) => state.user.currentUser);

  if (!user) {
    return <div className={styles.notLogged}>לא מחובר, אנא התחבר כדי לראות את הפרופיל שלך.</div>;
  }

  // ראשי תיבות לשם
  const initials = user.fullName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase();

    
  return (
    <div className={styles.profileContainer}>
      <div className={styles.card}>
<div className={styles.avatar}>
  {user.profilePicture ? (
    <img
      src={user.profilePicture}
      alt="תמונת פרופיל"
      className={styles.profileImage}
    />
  ) : (
    <div className={styles.initials}>
      {user.fullName?.split(' ').map(name => name[0]).join('')}
    </div>
  )}
</div>
        <h2 className={styles.title}>פרופיל משתמש</h2>
        <p className={styles.detail}><strong>שם מלא:</strong> {user.fullName}</p>
        <p className={styles.detail}><strong>אימייל:</strong> {user.email}</p>
        <p className={styles.detail}><strong>תפקיד:</strong> {user.isAdmin ? 'מנהל' : 'משתמש רגיל'}</p>
        <p className={styles.detail}><strong>מספר טלפון:</strong> {user.phone}</p>
      </div>
    </div>
  );
};

export default UserProfile;
