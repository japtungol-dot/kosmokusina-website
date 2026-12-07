# Connect the website to your existing Google Sheet (about 5 minutes)

Your waitlist sheet: https://docs.google.com/spreadsheets/d/1m1xXqaPwkDnBD1sskwrGhD-7nC4-oUwOS3s7a_Wk6aI/edit?gid=597741904

New signups are added to your existing waitlist tab (Timestamp in column A, Email in column B). Preorders go to a new **Orders** tab that is created automatically.

1. Open the sheet above while signed in as the owner.
2. Click **Extensions**, then **Apps Script**.
3. Delete the sample code, paste in everything from `Code.gs`, and click the save icon.
4. Click **Deploy**, then **New deployment**. Click the gear icon and choose **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Click **Deploy** and approve the permissions when Google asks (you may need to click "Advanced", then "Go to project").
6. Copy the **Web app URL** (it ends in `/exec`).
7. In your GitHub repo, open `js/main.js`, click the pencil icon, and replace `PASTE_YOUR_APPS_SCRIPT_URL_HERE` with that URL. Commit.
8. Test it: submit your own email in "Be first in orbit" on the live site and check that a new row appears in the waitlist tab.

If you change `Code.gs` later, choose **Deploy**, **Manage deployments**, edit the deployment and pick **New version**, so the live URL runs the new code.

Heads up: if your waitlist tab is still connected to a Google Form, new rows from the website sit in the same tab and are fine, but don't delete or reorder columns A and B.

Also upload your GCash QR code to the `assets` folder as `gcash-qr.png` (optional).
