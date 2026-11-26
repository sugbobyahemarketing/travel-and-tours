MT CEBU TOURS AND CAR RENTALS — BOOKING SYSTEM SETUP

INCLUDED
- Responsive landing page
- Booking request form
- Google Sheets logging
- Google Calendar event creation
- Automatic acknowledgment email to customer
- Automatic new-booking notification email to MT Cebu
- Booking reference generation
- Duplicate booking-reference protection

GOOGLE SETUP
1. Create/sign into the Google account you want to own MT Cebu's booking system.
2. Create a Google Sheet (example: MT Cebu Bookings).
3. In that Sheet: Extensions > Apps Script.
4. Replace the default code with google-apps-script.gs from this package.
5. Apps Script > Project Settings > set Time zone to GMT+08:00 / Asia/Manila.
6. Optional but recommended: create a separate Google Calendar called "MT Cebu Bookings".
   In Calendar Settings > Integrate calendar, copy Calendar ID and replace CALENDAR_ID = "primary" in the script.
7. In google-apps-script.gs, change BUSINESS_EMAIL if the notification address should be different from natedrave23@gmail.com.
8. Apps Script: Deploy > New deployment > Web app.
   Execute as: Me
   Who has access: Anyone
9. Authorize access to Sheets, Calendar and email when Google asks.
10. Copy the Web App URL ending in /exec.
11. In index.html replace:
    PASTE_YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE
    with that /exec URL.
12. Upload index.html + assets folder to your hosting.
13. Submit one test booking from the LIVE hosted page.

EXPECTED TEST RESULT
- Website shows booking request received + reference number.
- New row appears in the Bookings Google Sheet.
- REQUESTED event appears in Google Calendar.
- Customer receives acknowledgment email.
- MT Cebu receives new booking notification email.

IMPORTANT
- Requests are not automatically CONFIRMED. MT Cebu must check vehicle/tour availability.
- If you edit Apps Script after deployment, deploy a new version/update the deployment so the live endpoint uses the latest code.
- Google Apps Script/MailApp services have Google account quotas; this is ideal for a small booking-request workflow, not a high-volume reservation platform.

GITHUB PAGES
Upload index.html and the assets folder to the repository root. In Settings > Pages select Deploy from a branch, main, / (root), and Save. Keep Apps Script code and README locally if preferred.

DESTINATION IMAGES
The three cards use remote Unsplash stock images with bundled AI-generated illustrative fallback images if the remote images fail. Remote image availability and exact locations have not been verified. Replace with verified client photos before launch.
