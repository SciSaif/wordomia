/**
 * Formats a date as a relative time string (e.g., "found today", "yesterday", "2 days ago")
 * @param date - The date to format (Date object or ISO string)
 * @returns A formatted relative time string with "found" prefix
 */
export function formatRelativeTime(date: Date | string): string {
    const now = new Date();
    const foundDate = typeof date === "string" ? new Date(date) : date;

    // Handle invalid dates
    if (isNaN(foundDate.getTime())) {
        return "found recently";
    }

    // Calculate the difference in milliseconds
    const diffMs = now.getTime() - foundDate.getTime();
    const diffSeconds = Math.floor(diffMs / 1000);
    const diffMinutes = Math.floor(diffSeconds / 60);
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);
    const diffMonths = Math.floor(diffDays / 30);
    const diffYears = Math.floor(diffDays / 365);

    // Check if it's today (same day, month, and year)
    const isToday =
        foundDate.getDate() === now.getDate() &&
        foundDate.getMonth() === now.getMonth() &&
        foundDate.getFullYear() === now.getFullYear();

    if (isToday) {
        return "found today";
    }

    // Check if it's yesterday
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const isYesterday =
        foundDate.getDate() === yesterday.getDate() &&
        foundDate.getMonth() === yesterday.getMonth() &&
        foundDate.getFullYear() === yesterday.getFullYear();

    if (isYesterday) {
        return "found yesterday";
    }

    // Format based on time difference
    if (diffYears > 0) {
        return diffYears === 1
            ? "found 1 year ago"
            : `found ${diffYears} years ago`;
    }

    if (diffMonths > 0) {
        return diffMonths === 1
            ? "found 1 month ago"
            : `found ${diffMonths} months ago`;
    }

    if (diffDays > 0) {
        return diffDays === 1
            ? "found 1 day ago"
            : `found ${diffDays} days ago`;
    }

    if (diffHours > 0) {
        return diffHours === 1
            ? "found 1 hour ago"
            : `found ${diffHours} hours ago`;
    }

    if (diffMinutes > 0) {
        return diffMinutes === 1
            ? "found 1 minute ago"
            : `found ${diffMinutes} minutes ago`;
    }

    // Less than a minute ago
    return "found just now";
}
