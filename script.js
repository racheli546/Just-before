function updateCountdown() {
    const now = new Date();
    const distance = countdownDate - now;

    // חישוב מדויק יותר של הימים, שעות, דקות ושניות
    const millisecondsPerDay = 24 * 60 * 60 * 1000;
    const millisecondsPerHour = 60 * 60 * 1000;
    const millisecondsPerMinute = 60 * 1000;

    // חישוב הערכים
    let days = Math.floor(distance / millisecondsPerDay);
    let hours = Math.floor((distance % millisecondsPerDay) / millisecondsPerHour);
    let minutes = Math.floor((distance % millisecondsPerHour) / millisecondsPerMinute);
    let seconds = Math.floor((distance % millisecondsPerMinute) / 1000);

    // הוספת אפסים למספרים חד ספרתיים
    const formattedDays = days.toString().padStart(2, '0');
    const formattedHours = hours.toString().padStart(2, '0');
    const formattedMinutes = minutes.toString().padStart(2, '0');
    const formattedSeconds = seconds.toString().padStart(2, '0');

    // עדכון ה-HTML
    document.getElementById('countdown').textContent = 
        `${formattedDays}   .     ${formattedHours}   .     ${formattedMinutes}   .     ${formattedSeconds}`;

    // בדיקה אם הספירה הסתיימה
    if (distance < 0) {
        clearInterval(countdownInterval);
        // הוסף כאן את הקוד שיבוצע כאשר הספירה תסתיים
        alert('הספירה הסתיימה!');
    }
}

// מקבל את התאריך שהוזן מה-URL
const params = new URLSearchParams(window.location.search);
const countdownDate = new Date(params.get('countdownDate'));

// מציג את השמות בדף התוצאות
const name1 = params.get('name1');
const name2 = params.get('name2');
document.getElementById('name1').textContent = name1;
document.getElementById('name2').textContent = name2;

// הפעלת הספירה לאחור
const countdownInterval = setInterval(updateCountdown, 1000);
