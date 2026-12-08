from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import (
    Image,
    PageBreak,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)
import os


ROOT = os.path.dirname(os.path.abspath(__file__))
SCREENSHOT_DIR = os.path.join(ROOT, "screenshots")
OUTPUT = os.path.join(ROOT, "24CE138_SetB_Report.pdf")
doc = SimpleDocTemplate(
    OUTPUT,
    pagesize=A4,
    rightMargin=18 * mm,
    leftMargin=18 * mm,
    topMargin=17 * mm,
    bottomMargin=17 * mm,
)
styles = getSampleStyleSheet()
styles.add(ParagraphStyle(
    name="CoverTitle",
    parent=styles["Title"],
    textColor=colors.HexColor("#153f56"),
    alignment=TA_CENTER,
    leading=27,
    spaceAfter=12,
))
styles.add(ParagraphStyle(
    name="Section",
    parent=styles["Heading2"],
    textColor=colors.HexColor("#147d78"),
    spaceBefore=12,
    spaceAfter=7,
))
styles.add(ParagraphStyle(
    name="Small",
    parent=styles["BodyText"],
    fontSize=9,
    leading=13,
))

story = [
    Spacer(1, 24 * mm),
    Paragraph("MediSlot Clinic Appointment Booking System", styles["CoverTitle"]),
    Paragraph("ITUE301 · Open-Book Practical Examination · Set B", styles["Heading2"]),
    Spacer(1, 9 * mm),
    Paragraph("<b>Student roll number:</b> 24CE138", styles["BodyText"]),
    Paragraph("<b>Batch:</b> C2", styles["BodyText"]),
    Paragraph("<b>Technology:</b> React, Express, MongoDB and Mongoose", styles["BodyText"]),
    Paragraph(
        "<b>GitHub repository:</b> "
        "<link href='https://github.com/Shreeja-Vaishnani/itue301-exam-24ce138-C2'>"
        "github.com/Shreeja-Vaishnani/itue301-exam-24ce138-C2</link>",
        styles["BodyText"],
    ),
    Paragraph(
        "<b>Application source commit:</b> "
        "5c7ea3c3b0b9b37d560df628f64daf71d1937490",
        styles["BodyText"],
    ),
    Spacer(1, 18 * mm),
    Paragraph("Project Summary", styles["Section"]),
    Paragraph(
        "MediSlot is a clinic appointment app for patients and doctors. Patients can register, "
        "book a visit, see their appointments and cancel a booking. Doctor accounts have a "
        "separate queue and can move their own appointments through the visit statuses.",
        styles["BodyText"],
    ),
    Paragraph(
        "The frontend is in <b>frontend</b> and the API is in <b>backend</b>. The project uses "
        "JWT authentication, bcrypt password hashing, Mongoose validation, a 60-second doctor "
        "cache and an asynchronous appointment reminder event.",
        styles["BodyText"],
    ),
    Paragraph("MongoDB Compass Connection", styles["Section"]),
    Paragraph(
        "For a local MongoDB installation, connect Compass to "
        "<font name='Courier'>mongodb://127.0.0.1:27017/medislot_24ce138</font>. "
        "The application uses the collection names <b>User</b>, <b>Doctor</b> and "
        "<b>Appointment</b>. The database is local to the development machine.",
        styles["BodyText"],
    ),
    Paragraph("Local API Configuration", styles["Section"]),
    Paragraph(
        "API base URL: <font name='Courier'>http://localhost:5000/api/v1</font>. "
        "The project does not use a third-party API key. Login issues a one-hour JWT for "
        "protected requests; the signing secret stays in the private backend environment file "
        "and is not included in this report.",
        styles["BodyText"],
    ),
    PageBreak(),
    Paragraph("Application Screenshots", styles["Section"]),
]

for caption, filename in [
    ("Login page", "login.png"),
    ("Patient appointments and filters", "my-appointments.png"),
    ("Book appointment form", "book-appointment.png"),
    ("Doctor panel", "doctor-panel.png"),
    ("Dr. Kavya Patel's dedicated dashboard", "doctor-kavya-panel.png"),
    ("API v1 health response in the browser", "api-v1-root.png"),
]:
    path = os.path.join(SCREENSHOT_DIR, filename)
    if os.path.isfile(path):
        story.append(Paragraph(caption, styles["Heading3"]))
        story.append(Image(path, width=170 * mm, height=105 * mm, kind="proportional"))
        story.append(Spacer(1, 5 * mm))

story.extend([
    PageBreak(),
    Paragraph("Implementation and Test Notes", styles["Section"]),
    Paragraph(
        "The API was exercised locally with HTTP requests. Booking a valid appointment returned "
        "201; trying the same doctor, date and slot again returned 409. Doctor accounts were "
        "checked to ensure each queue shows only appointments assigned to that doctor, and a "
        "different doctor received 403 when attempting to update another doctor's appointment.",
        styles["BodyText"],
    ),
    Paragraph(
        "Cache measurements recorded during local testing were 105.15, 181.01 and 95.11 ms for "
        "MISS requests, and 20.16, 18.66 and 22.06 ms for HIT requests. The respective averages "
        "were 127.09 ms and 20.29 ms. These are local measurements and can vary by machine.",
        styles["BodyText"],
    ),
    Paragraph("Build output recorded for the current frontend:", styles["BodyText"]),
])

api_table = [
    ["Check", "Observed result"],
    ["Patient registration", "201 Created"],
    ["Valid appointment booking", "201 Created"],
    ["Repeat booking for same doctor/date/slot", "409 Conflict"],
    ["Dr. Kavya Patel's doctor queue", "200; only her appointments"],
    ["Other doctor updating Kavya's appointment", "403 Forbidden"],
]
api_results = Table(api_table, colWidths=[95 * mm, 55 * mm])
api_results.setStyle(TableStyle([
    ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#153f56")),
    ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
    ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#b7c8cf")),
    ("PADDING", (0, 0), (-1, -1), 6),
]))
story.append(api_results)
story.append(Spacer(1, 6 * mm))

build_table = [
    ["Bundle", "Size", "Gzip"],
    ["Main JS", "270.79 kB", "85.67 kB"],
    ["Lazy DoctorPanel JS", "3.98 kB", "1.50 kB"],
]
build = Table(build_table, colWidths=[60 * mm, 45 * mm, 45 * mm])
build.setStyle(TableStyle([
    ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#153f56")),
    ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
    ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#b7c8cf")),
    ("PADDING", (0, 0), (-1, -1), 7),
]))
story.append(build)

story.extend([
    Paragraph("Richardson Maturity Model", styles["Section"]),
    Paragraph(
        "The API is Level 2: it uses resource URLs, HTTP methods and status codes. "
        "It returns JSON and does not provide HATEOAS links.",
        styles["BodyText"],
    ),
    Paragraph("Scaling Notes", styles["Section"]),
    Paragraph(
        "With multiple server instances, node-cache and the in-process EventEmitter are not "
        "shared. A shared cache such as Redis and a durable message queue would be needed. "
        "A database uniqueness constraint or atomic reservation should protect simultaneous "
        "bookings across instances.",
        styles["BodyText"],
    ),
    Spacer(1, 8 * mm),
    Paragraph(
        "Screenshots still to add from the actual tools: (1) Thunder Client/Postman showing "
        "booking 201, (2) double-booking 409, (3) doctor response headers with X-Cache MISS and "
        "HIT, (4) build output and DevTools Network with Slow 3G, (5) server console with the "
        "request log before [REMINDER] done, and (6) MongoDB Compass showing an Appointment. "
        "Capture these directly and replace this note before the final submission.",
        styles["Small"],
    ),
])

doc.build(story)
print(OUTPUT)
