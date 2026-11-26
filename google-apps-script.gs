/**
 * MT Cebu Tours and Car Rentals — Booking Request Backend
 * Google Sheets + Google Calendar + automatic emails
 *
 * IMPORTANT: A submission is REQUESTED, not CONFIRMED.
 */
const CALENDAR_ID = "primary"; // Replace with dedicated MT Cebu calendar ID if desired.
const SHEET_NAME = "Bookings";
const BUSINESS_NAME = "MT Cebu Tours and Car Rentals";
const BUSINESS_EMAIL = "natedrave23@gmail.com"; // Notification/reply-to email.
const BUSINESS_PHONE = "0927 943 6219";

function doPost(e) {
  try {
    const data = JSON.parse((e.postData && e.postData.contents) || "{}");
    validate_(data);

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
      sheet.appendRow([
        "Timestamp","Booking Reference","Status","Full Name","Mobile / WhatsApp","Email",
        "Service","Travel Date","Pickup Time","Return Date","Passengers","Pickup Location",
        "Destination / Tour","Preferred Vehicle","Special Requests","Calendar Event ID"
      ]);
      sheet.setFrozenRows(1);
    }

    // Prevent duplicate browser retries from creating duplicate bookings.
    const existing = sheet.getLastRow() > 1
      ? sheet.getRange(2, 2, sheet.getLastRow()-1, 1).getValues().flat()
      : [];
    if (existing.includes(data.bookingReference)) {
      return json_({ok:true, bookingReference:data.bookingReference, duplicate:true});
    }

    const start = parseLocalDateTime_(data.travelDate, data.pickupTime);
    const end = getEnd_(start, data.returnDate);
    const title = `REQUESTED — ${data.bookingReference} — ${data.name} — ${data.service}`;
    const description = bookingText_(data);

    const calendar = CalendarApp.getCalendarById(CALENDAR_ID);
    if (!calendar) throw new Error("Calendar not found. Check CALENDAR_ID.");
    const event = calendar.createEvent(title, start, end, {
      location: data.pickup,
      description: description
    });

    sheet.appendRow([
      new Date(), data.bookingReference, "NEW", data.name, data.mobile, data.email,
      data.service, data.travelDate, data.pickupTime, data.returnDate || "", data.passengers,
      data.pickup, data.destination, data.vehicle || "", data.requests || "", event.getId()
    ]);

    sendCustomerEmail_(data);
    sendBusinessEmail_(data);

    return json_({ok:true, bookingReference:data.bookingReference});
  } catch (err) {
    return json_({ok:false, error:String(err.message || err)});
  }
}

function validate_(d) {
  const required = ["bookingReference","name","mobile","email","service","travelDate","pickupTime","passengers","pickup","destination"];
  required.forEach(k => { if (!String(d[k] || "").trim()) throw new Error(`Missing required field: ${k}`); });
  if (!/^\S+@\S+\.\S+$/.test(d.email)) throw new Error("Invalid email address.");
}

function bookingText_(d) {
  return [
    `Booking Reference: ${d.bookingReference}`,
    `Status: REQUESTED`,
    `Name: ${d.name}`,
    `Mobile / WhatsApp: ${d.mobile}`,
    `Email: ${d.email}`,
    `Service: ${d.service}`,
    `Travel Date: ${d.travelDate}`,
    `Pickup Time: ${d.pickupTime}`,
    `Return Date: ${d.returnDate || "Not provided"}`,
    `Passengers: ${d.passengers}`,
    `Pickup: ${d.pickup}`,
    `Destination / Tour: ${d.destination}`,
    `Preferred Vehicle: ${d.vehicle || "Any / subject to availability"}`,
    `Special Requests: ${d.requests || "None"}`,
    "",
    "This is a booking request only. Confirm availability before treating it as a confirmed booking."
  ].join("\n");
}

function sendCustomerEmail_(d) {
  const subject = `${BUSINESS_NAME} — Booking Request ${d.bookingReference}`;
  const body = `Hi ${d.name},\n\nThank you for sending your booking request to ${BUSINESS_NAME}.\n\n${bookingText_(d)}\n\nWe will review availability and contact you to confirm your trip. This email is an acknowledgment only and is not yet a booking confirmation.\n\nNeed help? Call ${BUSINESS_PHONE}.\n\nThank you,\n${BUSINESS_NAME}`;
  MailApp.sendEmail({to:d.email, subject:subject, body:body, replyTo:BUSINESS_EMAIL, name:BUSINESS_NAME});
}

function sendBusinessEmail_(d) {
  const subject = `NEW BOOKING REQUEST — ${d.bookingReference} — ${d.name}`;
  const body = `A new booking request was received from the MT Cebu website.\n\n${bookingText_(d)}\n\nOpen the MT Cebu Bookings Google Sheet / Calendar to review and confirm availability.`;
  MailApp.sendEmail({to:BUSINESS_EMAIL, subject:subject, body:body, replyTo:d.email, name:"MT Cebu Website"});
}

function parseLocalDateTime_(dateStr, timeStr) {
  const [y,m,d] = dateStr.split("-").map(Number);
  const [hh,mm] = timeStr.split(":").map(Number);
  return new Date(y, m-1, d, hh, mm, 0, 0);
}

function getEnd_(start, returnDate) {
  if (returnDate) {
    const [y,m,d] = returnDate.split("-").map(Number);
    // End at 6 PM on return date for calendar visibility; this is not a billing duration.
    const end = new Date(y, m-1, d, 18, 0, 0, 0);
    if (end > start) return end;
  }
  // Default calendar block for same-day requests; availability still requires manual confirmation.
  return new Date(start.getTime() + 2*60*60*1000);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
