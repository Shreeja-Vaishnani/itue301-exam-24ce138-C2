from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib import colors


output = "24CE138_SetB_Report.pdf"
doc = SimpleDocTemplate(output, pagesize=A4, rightMargin=36, leftMargin=36, topMargin=36, bottomMargin=36)
styles = getSampleStyleSheet()
story = [
    Paragraph("MediSlot Clinic Appointment Booking System", styles["Title"]),
    Paragraph("Set B | ITUE301 | 24CE138 | Batch C2", styles["Heading2"]),
    Spacer(1, 12),
]

story.append(Paragraph("Implementation Summary", styles["Heading2"]))
story.append(Paragraph(
    "The submission contains a React/Vite frontend and an Express/Mongoose backend under "
    "<b>/frontend</b> and <b>/backend</b>. It implements authentication, protected routes, "
    "appointment booking and cancellation, doctor status workflow support, lazy loading, "
    "JWT/bcrypt security, in-memory caching, and asynchronous event handling.",
    styles["BodyText"],
))
story.append(Spacer(1, 12))

story.append(Paragraph("Required Screenshot Checklist", styles["Heading2"]))
screenshots = [
    "MyAppointmentsPage with AppointmentCards, status badges, status filter and visit-type filter.",
    "Postman POST /api/v1/appointments response with HTTP 201.",
    "Postman double-booking response with HTTP 409.",
    "Vite build output showing DoctorPanel-Ch28wVTY.js.",
    "DevTools Network Slow 3G showing DoctorPanel chunk requested when /doctor opens.",
    "Postman headers showing X-Cache: MISS and X-Cache: HIT.",
    "Console log showing POST requestLogger line before [REMINDER] done.",
    "MongoDB Compass/Atlas saved Appointment document.",
]
for index, text in enumerate(screenshots, 1):
    story.append(Paragraph(f"{index}. [Insert screenshot: {text}]", styles["BodyText"]))

story.append(Spacer(1, 12))
story.append(Paragraph("Measured Bundle Evidence", styles["Heading2"]))
bundle_table = [
    ["Build", "Main JS", "Separate chunk"],
    ["Before lazy loading", "267.49 kB / 84.56 kB gzip", "None"],
    ["After lazy loading", "269.01 kB / 85.18 kB gzip", "DoctorPanel 0.35 kB / 0.25 kB gzip"],
]
table = Table(bundle_table, colWidths=[120, 170, 150])
table.setStyle(TableStyle([
    ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#155e75")),
    ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
    ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
    ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
]))
story.append(table)

story.append(Spacer(1, 12))
story.append(Paragraph("Measured Cache Evidence", styles["Heading2"]))
cache_table = [
    ["Sample", "MISS (ms)", "HIT (ms)"],
    ["1", "105.15", "20.16"],
    ["2", "181.01", "18.66"],
    ["3", "95.11", "22.06"],
    ["Average", "127.09", "20.29"],
]
cache_pdf_table = Table(cache_table, colWidths=[150, 140, 140])
cache_pdf_table.setStyle(TableStyle([
    ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#155e75")),
    ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
    ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
]))
story.append(cache_pdf_table)

story.append(Spacer(1, 12))
story.append(Paragraph("Scaling Summary", styles["Heading2"]))
story.append(Paragraph(
    "Node-cache and EventEmitter are process-local; replace them with shared Redis caching "
    "and Redis Streams/RabbitMQ/Kafka respectively. Prevent cross-instance booking races with "
    "MongoDB uniqueness constraints or an atomic transaction. This keeps backend instances stateless.",
    styles["BodyText"],
))

doc.build(story)
print(output)
