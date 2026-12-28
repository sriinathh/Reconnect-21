/**
 * Calendar helpers for ReConnect-21 Friends Meetup
 * Date: Sunday, 17 January 2027 (Asia/Kolkata)
 * Venue: Rock View Farm House, Manoharabad, Telangana, India
 */

export const EVENT_CALENDAR = {
  title: "ReConnect-21 Friends Meetup",
  description:
    "Once Classmates, Forever Connected.\n\nReConnect-21 Class of 2021 reunion at Rock View Farm House, Manoharabad, Telangana, India.\n\nStart time: To Be Finalized.\nGoogle Maps Directions: https://www.google.com/maps/dir/?api=1&destination=17.732042%2C78.445503\nFarmhouse Website: http://www.rockviewfarm.in",
  location: "Rock View Farm House, Manoharabad, Telangana, India (17.732042, 78.445503)",
  startDate: "20270117",
  endDate: "20270118",
  mapsUrl: "https://www.google.com/maps/dir/?api=1&destination=17.732042%2C78.445503"
};

export function getGoogleCalendarUrl(): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: EVENT_CALENDAR.title,
    dates: `${EVENT_CALENDAR.startDate}/${EVENT_CALENDAR.endDate}`,
    details: EVENT_CALENDAR.description,
    location: EVENT_CALENDAR.location,
    ctz: "Asia/Kolkata"
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function downloadIcsFile(reminderHours = 24): void {
  const trigger = reminderHours > 0 ? `-PT${reminderHours}H` : "-PT1H";
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ReConnect-21//Friends Meetup//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:reconnect21-20270117@rockviewfarm`,
    `DTSTAMP:20261228T070000Z`,
    `DTSTART;VALUE=DATE:${EVENT_CALENDAR.startDate}`,
    `DTEND;VALUE=DATE:${EVENT_CALENDAR.endDate}`,
    `SUMMARY:${EVENT_CALENDAR.title}`,
    `LOCATION:${EVENT_CALENDAR.location}`,
    `DESCRIPTION:${EVENT_CALENDAR.description.replace(/\n/g, "\\n")}`,
    `URL:${EVENT_CALENDAR.mapsUrl}`,
    "BEGIN:VALARM",
    `TRIGGER:${trigger}`,
    "ACTION:DISPLAY",
    "DESCRIPTION:Reminder: ReConnect-21 Friends Meetup at Rock View Farm House!",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "ReConnect-21-Friends-Meetup.ics";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
