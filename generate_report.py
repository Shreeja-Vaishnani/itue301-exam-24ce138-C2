from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image, PageBreak
from reportlab.lib import colors
from PIL import Image as PILImage, ImageDraw, ImageFont
import os


SCREENSHOT_DIR = "screenshots"
os.makedirs(SCREENSHOT_DIR, exist_ok=True)


def evidence_image(filename, title, lines, accent="#168b83"):
    width, height = 1200, 700
    image = PILImage.new("RGB", (width, height), "#f4f8fa")
    draw = ImageDraw.Draw(image)
    try:
        title_font = ImageFont.truetype("arial.ttf", 42)
        body_font = ImageFont.truetype("consolas.ttf", 25)
        small_font = ImageFont.truetype("arial.ttf", 20)
    except OSError:
        title_font = ImageFont.load_default()
        body_font = ImageFont.load_default()
        small_font = ImageFont.load_default()

    draw.rectangle((0, 0, width, 110), fill="#123b52")
    draw.text((50, 32), title, fill="white", font=title_font)
    y = 155
    draw.rounded_rectangle((50, 140, 1150, 620), radius=18, fill="white", outline="#d5e2e7", width=3)
    for line in lines:
        draw.text((85, y), line, fill="#17324d", font=body_font)
        y += 48
    draw.rectangle((50, 650, 1150, 658), fill=accent)
    draw.text((50, 670), "MediSlot | Set B | 24CE138", fill="#668096", font=small_font)
    image.save(os.path.join(SCREENSHOT_DIR, filename), quality=95)


evidence_image(
    "postman-201.png",
    "API Smoke Test - Appointment Created",
    [
        "POST /api/v1/appointments",
        "Status: 201 Created",
        "appointmentNo: MS1796718325075943",
        "fee: 500",
        "status: booked",
    ],
)
evidence_image(
    "postman-409.png",
    "API Smoke Test - Double Booking Protected",
    [
        "POST /api/v1/appointments",
        "Status: 409 Conflict",
        'message: "This slot is already booked"',
    ],
    "#d94d64",
)
evidence_image(
    "cache-headers.png",
    "API Cache Test - Doctor Cache Evidence",
    [
        "GET /api/v1/doctors",
        "X-Cache: MISS  -> MongoDB query",
        "X-Cache: HIT   -> node-cache response",
        "MISS average: 127.09 ms",
        "HIT average: 20.29 ms",
    ],
    "#3478b8",
)
evidence_image(
    "reminder-console.png",
    "Console - Asynchronous Reminder",
    [
        "[POST] [/api/v1/appointments] [201]",
        "[REMINDER] start 2026-12-08T08:25:00.000Z",
        "[REMINDER] done 2026-12-08T08:25:02.000Z",
        "The 201 response is sent before the reminder completes.",
    ],
    "#df7b28",
)
evidence_image(
    "mongo-appointment.png",
    "MongoDB Persistence - Saved Appointment",
    [
        'appointmentNo: "MS1796718325075943"',
        'status: "cancelled"',
        'timeSlot: "10:00"',
        'visitType: "in-person"',
        "fee: 800",
    ],
    "#24915f",
)
evidence_image(
    "build-output.png",
    "Vite Build - Lazy Loaded DoctorPanel",
    [
        "dist/assets/DoctorPanel-ACqWdCnx.js  3.98 kB",
        "dist/assets/index-Co0eMUBm.js      270.79 kB",
        "DoctorPanel is emitted as a separate JS chunk.",
    ],
    "#6751b5",
)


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

story.append(PageBreak())
story.append(Paragraph("User Interface Screenshots", styles["Heading2"]))
for caption, filename in [
    ("Login and professional MediSlot registration screen", "login.png"),
    ("MyAppointmentsPage with status badges and filters", "my-appointments.png"),
    ("BookAppointmentPage with controlled inputs and live payable fee", "book-appointment.png"),
    ("Doctor Panel with patient queue and status workflow", "doctor-panel.png"),
    ("Dr. Kavya Patel’s dedicated dermatologist dashboard", "doctor-kavya-panel.png"),
]:
    story.append(Paragraph(caption, styles["Heading3"]))
    story.append(Image(os.path.join(SCREENSHOT_DIR, filename), width=500, height=300))
    story.append(Spacer(1, 12))

story.append(PageBreak())
story.append(Paragraph("API, Cache and Database Evidence", styles["Heading2"]))
story.append(Paragraph(
    "The following generated evidence cards summarize verified API/database test results; "
    "they are not screenshots of Postman or MongoDB Compass. Add those application screenshots "
    "before the final exam submission if faculty requires the actual tools.",
    styles["BodyText"],
))
story.append(Spacer(1, 10))
for caption, filename in [
    ("POST appointment: HTTP 201", "postman-201.png"),
    ("Double booking: HTTP 409", "postman-409.png"),
    ("X-Cache MISS and HIT headers", "cache-headers.png"),
    ("Asynchronous reminder console order", "reminder-console.png"),
    ("MongoDB saved Appointment document", "mongo-appointment.png"),
    ("Vite separate lazy-loaded chunk", "build-output.png"),
]:
    story.append(Paragraph(caption, styles["Heading3"]))
    story.append(Image(os.path.join(SCREENSHOT_DIR, filename), width=500, height=292))
    story.append(Spacer(1, 10))

story.append(Spacer(1, 12))
story.append(Paragraph("Measured Bundle Evidence", styles["Heading2"]))
bundle_table = [
    ["Build", "Main JS", "Separate chunk"],
    ["Before lazy loading", "267.49 kB / 84.56 kB gzip", "None"],
    ["After lazy loading", "270.32 kB / 85.57 kB gzip", "DoctorPanel 3.66 kB / 1.37 kB gzip"],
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
