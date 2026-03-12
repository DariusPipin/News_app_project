/**
 * Returns a relative time string from a publish date (e.g. "2 hours ago", "5 minutes ago").
 */
export function getRelativeTimeString(publishDate: string): string {
    const lastDate = new Date(publishDate).getTime();
    const currentDate = Date.now();
    const dateDifference = currentDate - lastDate;
    const seconds = Math.floor(dateDifference / 1000);

    const daysBefore = Math.floor(seconds / 60 / 60 / 24);
    if (daysBefore > 0) {
        return `${daysBefore} day${daysBefore !== 1 ? 's' : ''} ago`;
    }

    const hoursBefore = Math.floor(seconds / 60 / 60) % 24;
    if (hoursBefore > 0) {
        return `${hoursBefore} hour${hoursBefore !== 1 ? 's' : ''} ago`;
    }

    const minutesBefore = Math.floor(seconds / 60) % 60;
    if (minutesBefore > 0) {
        return `${minutesBefore} minute${minutesBefore !== 1 ? 's' : ''} ago`;
    }

    const secondsBefore = seconds % 60;
    if (secondsBefore > 0) {
        return `${secondsBefore} second${secondsBefore !== 1 ? 's' : ''} ago`;
    }

    return 'just now';
}
