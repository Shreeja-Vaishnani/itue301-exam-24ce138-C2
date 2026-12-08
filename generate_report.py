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
    PageBreak(),
    Paragraph("Application Screenshots", styles["Section"]),
]

for caption, filename in [
    ("Login page", "login.png"),
    ("Patient appointments and filters", "my-appointments.png"),
    ("Book appointment form", "book-appointment.png"),
    ("Doctor panel", "doctor-panel.png"),
    ("Dr. Kavya Patel's dedicated dashboard", "doctor-kavya-panel.png"),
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
        "Before final submission, add any remaining screenshots captured directly from the "
        "required tools (Postman/Thunder Client, DevTools and MongoDB Compass). Update the report "
        "to reflect the tests and measurements you personally repeat and can explain.",
        styles["Small"],
    ),
    Paragraph("Submission Screenshot Checklist", styles["Section"]),
    Paragraph("Included real app screenshots: MyAppointmentsPage with both filters and badges; booking form; Doctor Panel; Dr. Kavya Patel dashboard.", styles["Small"]),
    Paragraph("Still to capture directly in the named tools:", styles["BodyText"]),
    Paragraph(
        "□ Postman/Thunder Client: POST booking 201 and duplicate-slot 409<br/>"
        "□ Vite build output and DevTools Network with Slow 3G, showing DoctorPanel chunk load<br/>"
        "□ Postman/Thunder Client response headers: X-Cache MISS and HIT<br/>"
        "□ Actual backend console: POST request log before [REMINDER] done<br/>"
        "□ MongoDB Compass: Appointment collection with a saved appointment document",
        styles["Small"],
    ),
])

doc.build(story)
print(OUTPUT)
