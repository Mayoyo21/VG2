/**
 * Calculates the due date based on a start date and a number of working days (weekdays only).
 * @param {Date|string} startDate - The date the case was created.
 * @param {number} timelineDays - Number of weekdays allowed.
 * @returns {Date} The calculated due date.
 */
export const calculateDueDate = (startDate, timelineDays) => {
    const start = new Date(startDate);
    const timeline = parseInt(timelineDays) || 5;

    let workingDaysAdded = 0;
    let targetDate = new Date(start);

    while (workingDaysAdded < timeline) {
        targetDate.setDate(targetDate.getDate() + 1);
        // 0 = Sunday, 6 = Saturday
        if (targetDate.getDay() !== 0 && targetDate.getDay() !== 6) {
            workingDaysAdded++;
        }
    }

    return targetDate;
};

/**
 * Calculates time remaining and progress stats for a timeline.
 * @param {Date|string} startDate 
 * @param {Date} dueDate 
 * @returns {Object} { label, percent, isOverdue, overdueDays, dueDate }
 */
export const getTimelineStats = (startDate, dueDate) => {
    const start = new Date(startDate);
    const now = new Date();

    const totalMs = dueDate - start;
    const elapsedMs = now - start;
    const remainingMs = dueDate - now;

    const isOverdue = remainingMs <= 0;

    let overdueDays = 0;
    if (isOverdue) {
        overdueDays = Math.floor(Math.abs(remainingMs) / (1000 * 60 * 60 * 24));
    }

    const percent = Math.min(100, Math.max(0, (elapsedMs / totalMs) * 100));

    return { percent, isOverdue, overdueDays, dueDate };
};

export const formatDueDate = (date) => {
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day} ${month} ${year}`;
};
