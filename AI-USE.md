# AI Use Log

Each team member must document their own use of generative AI tools throughout the project. Add a new entry below each time AI is used for project work.

## Entry Template

Date:
Tool:
Team Member:
Purpose:
Output Produced:
How Verified, Tested, or Modified:

---

Date: 28 Nov 2026
Tool: Claude (claude.ai)
Team Member: Habiba Khaled (Member 5)
Purpose: Build the F5 prototype screens: Reservation list (R13), Overdue and reminders (R14) and Manager report (R15). AI was used only for the prototype, not for the SRS.
Output Produced: The 7 files in M1/prototype/src/features/F5/: F5Page.jsx, f5Logic.js, useReservationExpiry.js, ReservationList.jsx, OverdueReminders.jsx, ManagerReport.jsx and F5.css.
How Verified, Tested, or Modified: Tested each screen by hand in the browser. R13: after Reset, RES-001 is Active and the VR headset is unavailable; one "+1 day" turns RES-001 to Expired and the headset to Available. R14: the reminder log has 3 entries on 27 Nov, 4 on 28 Nov and 8 on 2 Dec, with no duplicates. R15: as Manager on 28 Nov, 2 loans, 1 overdue return and 2 damaged or missing items; as Student, "Access denied". The code also passed lint and a production build. Modifications: none

---