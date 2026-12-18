# Schoolhouse demo

Run npm ci and npm run dev:demo. Use the displayed demo login. Choose Central campus for 650 learners and 60 employees or Garden for the original 24 learners. Open Demo overview for role-specific links and the journal. Admin retains the original dashboards. The sample dashboard option contains illustrative figures.

Data lives in sessionStorage schema v2, separately per campus. Refresh preserves changes. Closing the tab can discard them. Export Backup before closing. Restore checks schema, school, IDs and links but does not enforce every business invariant. Use trusted fictional snapshots only. Reset affects the selected campus. Role previews are local UI simulations and provide no production security. Family previews use learner 1.

1. Enroll an open application and search Students by name. Open Fee structures and choose Assign, then select the learner. Use Receipt on the invoice, enter a partial amount and inspect the journal. Use Payment reversals to undo the full receipt.
2. Open Attendance and expand the class register. Select class and date, mark an absence and inspect Simulated outbox. Bulk saves run sequentially. Refresh before retrying interrupted saves.
3. Create an exam with a date and marks limits. Enter marks in Results. Edit the stage one step per save through publication. Open Academic improvement for scores below 60%. Create a plan, record practice and edit Support plans to reassess.
4. Prepare payroll as Draft, approve and mark Paid in separate saves. Check the journal. Use record details for browser printing.
5. Issue and return a loan. Check available copies. Create vehicle or hostel allocations with a charge to create invoices. Enter a departure date to end a stay.
6. Create an inventory item and post IN before OUT. Meal orders generate an invoice at the menu price. Select a learner in Certificates and open the saved record for printing.
7. Create an outbox entry dated today or later. Delivery labels are simulated from the date. Switch campuses and compare records. No messages or payments leave the browser.
