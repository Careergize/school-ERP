# Proposed DRF integration

Use npm run dev:demo for browser records and npm run dev:backend for the existing Django client. Remove ?demo=1 and set VITE_DEMO_MODE=false for backend builds. Existing transport and bearer handling live in src/lib/api.js. The demo paths and proposals below do not establish server support.

For every row, expose a school-scoped paginated list with search, filters, detail, create, versioned update, archive and CSV export. Map the proposed collection to the server catalog and enable corresponding navigation only after contract tests. Model references as protected foreign keys. Enforce tenant, role, object ownership and field access on each operation. The roles below describe read previews. Principal and family previews are read-only. Verify write grants separately. Replace tab identity with authenticated membership and enforce audit logging. Validate required fields, dates, options and numeric ranges in serializers.

Route | Proposed collection | Fields and choices | Foreign keys | Preview roles
---|---|---|---|---
#/admissions | /api/v2/admissions/ | name (text), class_id (ref:classes), email (email), phone (text), dob (date), status (Applied,Under review,Accepted,Rejected) | class_id → classes | admin, principal
#/students | /api/v2/students/ | name (text), roll (text), class_id (ref:classes), parent_id (ref:parents), dob (date), gender (Female,Male,Other), email (email), phone (text), address (textarea), status (Active,Graduated,Withdrawn) | class_id → classes, parent_id → parents | admin, principal, teacher, student, parent, accountant, librarian, transport, warden, medical, cafeteria
#/parents | /api/v2/parents/ | name (text), email (email), phone (text), relationship (Mother,Father,Guardian), address (textarea) | Standalone | admin, principal
#/classes | /api/v2/classes/ | name (text), year (text), teacher_id (ref:staff), capacity (number), room_id (ref:rooms), course_id (ref:courses), academic_year_id (ref:academic_years) | teacher_id → staff, room_id → rooms, course_id → courses, academic_year_id → academic_years | admin, principal, teacher, student, parent, accountant
#/subjects | /api/v2/subjects/ | name (text), code (text), class_id (ref:classes), teacher_id (ref:staff) | class_id → classes, teacher_id → staff | admin, principal, teacher, student, parent
#/assignments | /api/v2/assignments/ | name (text), class_id (ref:classes), subject_id (ref:subjects), due (date), description (textarea) | class_id → classes, subject_id → subjects | admin, principal, teacher, student, parent
#/submissions | /api/v2/submissions/ | student_id (ref:students), assignment_id (ref:assignments), content (textarea), feedback (text) | student_id → students, assignment_id → assignments | admin, principal, teacher
#/rooms | /api/v2/rooms/ | name (text), building (text), capacity (number), type (Classroom,Laboratory,Sports,Auditorium) | Standalone | admin, principal, inventory
#/activities | /api/v2/activities/ | name (text), date (date), location (text), description (textarea) | Standalone | admin, principal
#/exams | /api/v2/exams/ | name (text), class_id (ref:classes), subject_id (ref:subjects), date (date), max_marks (number), pass_marks (number) | class_id → classes, subject_id → subjects | admin, principal, teacher, student, parent
#/results | /api/v2/results/ | student_id (ref:students), exam_id (ref:exams), marks (number), remarks (text), stage (Draft,Verified,Approved,Published) | student_id → students, exam_id → exams | admin, principal, teacher, student, parent
#/fees | /api/v2/fees/ | name (text), student_id (ref:students), amount (money), due (date) | student_id → students | admin, principal, student, parent, accountant
#/payments | /api/v2/payments/ | invoice_id (ref:fees), amount (money), date (date), method (Cash,Bank transfer,Cheque,UPI (simulated),Online (simulated)), reference (text) | invoice_id → fees | admin, principal, accountant
#/attendance | /api/v2/attendance/ | student_id (ref:students), date (date), status (Present,Absent,Late,Excused), note (text) | student_id → students | admin, principal, teacher, student, parent
#/timetable | /api/v2/timetable/ | name (text), class_id (ref:classes), subject_id (ref:subjects), teacher_id (ref:staff), day (Monday,Tuesday,Wednesday,Thursday,Friday,Saturday), start (time), end (time), room_id (ref:rooms) | class_id → classes, subject_id → subjects, teacher_id → staff, room_id → rooms | admin, principal, teacher
#/books | /api/v2/books/ | name (text), isbn (text), copies (number), shelf (text), author (text) | Standalone | admin, principal, librarian
#/loans | /api/v2/loans/ | book_id (ref:books), student_id (ref:students), issued (date), due (date), returned (date) | book_id → books, student_id → students | admin, principal, librarian
#/transport | /api/v2/transport/ | name (text), vehicle (text), driver (text), phone (text), capacity (number), stops (textarea) | Standalone | admin, principal, transport
#/transport_allocations | /api/v2/transport_allocations/ | student_id (ref:students), route_id (ref:transport), stop (text), charge (money) | student_id → students, route_id → transport | admin, principal, transport
#/hostels | /api/v2/hostels/ | name (text), building (text), capacity (number), warden (text) | Standalone | admin, principal, warden
#/hostel_allocations | /api/v2/hostel_allocations/ | student_id (ref:students), hostel_id (ref:hostels), from_date (date), to_date (date), charge (money) | student_id → students, hostel_id → hostels | admin, principal, warden
#/notices | /api/v2/notices/ | name (text), date (date), audience (Everyone,Staff,Parents,Students), description (textarea) | Standalone | admin, principal
#/messages | /api/v2/messages/ | name (text), date (date), audience (Everyone,Staff,Parents,Students), description (textarea) | Standalone | admin, principal
#/staff | /api/v2/staff/ | name (text), email (email), phone (text), designation (text), department (text), salary (money), joined (date) | Standalone | admin, principal, accountant, HR
#/payroll | /api/v2/payroll/ | staff_id (ref:staff), month (text), basic (money), allowances (money), deductions (money), status (Draft,Approved,Paid) | staff_id → staff | admin, principal, accountant, HR
#/reviews | /api/v2/reviews/ | staff_id (ref:staff), date (date), rating (number), description (textarea) | staff_id → staff | admin, principal, HR
#/courses | /api/v2/courses/ | name (text), code (text), description (textarea) | Standalone | admin, principal
#/academic_years | /api/v2/academic_years/ | name (text), start_date (date), end_date (date) | Standalone | admin, principal
#/enrollments | /api/v2/enrollments/ | student_id (ref:students), class_id (ref:classes), from_date (date), to_date (date), status (Active,Completed,Transferred,Withdrawn) | student_id → students, class_id → classes | admin, principal
#/school_settings | /api/v2/school_settings/ | name (text), email (email), phone (text), address (textarea), currency (text), timezone (text) | Standalone | admin, principal
#/terms | /api/v2/terms/ | name (text), start_date (date), end_date (date) | Standalone | admin, principal, accountant
#/lessons | /api/v2/lessons/ | name (text), class_id (ref:classes), subject_id (ref:subjects), date (date), syllabus (text) | class_id → classes, subject_id → subjects | admin, principal, teacher
#/plans | /api/v2/plans/ | student_id (ref:students), subject_id (ref:subjects), baseline (number), target (number), practice (text), review (date), reassessment (number), feedback (text), status (Active,Completed) | student_id → students, subject_id → subjects | admin, principal, teacher, student, parent
#/certificates | /api/v2/certificates/ | student_id (ref:students), name (text), type (Participation,Achievement,Bonafide,Transfer), date (date) | student_id → students | admin, principal, student, parent
#/teams | /api/v2/teams/ | name (text), coach (ref:staff), student_id (ref:students), activity (ref:activities) | coach → staff, student_id → students, activity → activities | admin, principal
#/structures | /api/v2/structures/ | name (text), class_id (ref:classes), term (ref:terms), amount (money), due (date) | class_id → classes, term → terms | admin, principal, accountant
#/expenses | /api/v2/expenses/ | name (text), category (text), amount (money), date (date) | Standalone | admin, principal, accountant
#/leave | /api/v2/leave/ | staff_id (ref:staff), type (Casual,Medical), from_date (date), to_date (date), status (Pending,Approved,Rejected) | staff_id → staff | admin, principal, HR
#/devices | /api/v2/devices/ | name (text), type (RFID,Biometric), location (text) | Standalone | admin, principal, HR
#/refunds | /api/v2/refunds/ | payment_id (ref:payments), reason (text), date (date) | payment_id → payments | admin, principal, accountant
#/menu | /api/v2/menu/ | name (text), category (text), amount (money) | Standalone | admin, principal, cafeteria
#/orders | /api/v2/orders/ | student_id (ref:students), item (ref:menu), quantity (number), date (date) | student_id → students, item → menu | admin, principal, cafeteria
#/assets | /api/v2/assets/ | name (text), tag (text), room_id (ref:rooms), department (text), condition (Good,Repair,Retired) | room_id → rooms | admin, principal, inventory
#/stock | /api/v2/stock/ | name (text), unit (text), minimum (number) | Standalone | admin, principal, inventory
#/movements | /api/v2/movements/ | item (ref:stock), direction (IN,OUT), quantity (number), date (date) | item → stock | admin, principal, inventory
#/visitors | /api/v2/visitors/ | name (text), purpose (text), date (date), status (Expected,Verified,Entered,Exited) | Standalone | admin, principal, security
#/medical | /api/v2/medical/ | student_id (ref:students), date (date), incident (text), guardian (Pending,Notified) | student_id → students | admin, medical
#/maintenance | /api/v2/maintenance/ | route_id (ref:transport), date (date), service (text), amount (money) | route_id → transport | admin, principal, transport
#/outbox | /api/v2/outbox/ | name (text), channel (SMS,Email,WhatsApp,Push), audience (text), date (date), description (textarea) | Standalone | admin, principal
#/meetings | /api/v2/meetings/ | name (text), date (date), start (time), staff_id (ref:staff) | staff_id → staff | admin, principal
#/tasks | /api/v2/tasks/ | name (text), date (date), description (textarea), status (Open,Done) | Standalone | admin, principal
#/files | /api/v2/files/ | name (text), folder (text), owner (text) | Standalone | admin, principal
#/tickets | /api/v2/tickets/ | name (text), description (textarea), reply (text), status (Open,Resolved) | Standalone | admin, principal
#/branches | /api/v2/branches/ | name (text), administrator (text), plan (Standard,Plus), limit (number) | Standalone | admin, principal
#/portals | /api/v2/portals/ | name (text), feature (text), status (Enabled,Disabled) | Standalone | admin, principal
#/pages | /api/v2/pages/ | name (text), description (textarea), status (Draft,Published) | Standalone | admin, principal
#/posts | /api/v2/posts/ | name (text), category (text), description (textarea), status (Draft,Published) | Standalone | admin, principal
#/faqs | /api/v2/faqs/ | name (text), answer (textarea) | Standalone | admin, principal
#/accounts | /api/v2/accounts/ | name (text), email (email), role (text), status (Active,Inactive) | Standalone | admin, principal

## Transaction boundaries

Implement admission enrollment atomically with a unique roll, duplicate and class capacity checks. Lock overlapping teacher, room and class slots. Enforce exam bounds and Draft → Verified → Approved → Published. Return only published family results. Associate each improvement task with a score and verify review permissions.

Use decimal money and idempotent postings for invoices, meal charges, allocation charges, payments and reversals. Lock the invoice before checking its balance. Require balanced journal lines and immutable posted receipts. Process payroll Draft → Approved → Paid with unique employee and month. Derive overview and reports from scoped aggregate queries.

Serialize book issues, vehicle and bed allocations and stock movements against availability. Commit audit events and an outbox in the same transaction. Keep messaging, device, identity, GPS, file, AI and payment adapters disabled until separate credentials, consent, retention policies and sandbox tests exist. Never expose secrets to the browser.