import os
import re
import secrets
import sqlite3
from datetime import datetime
from flask import Flask, abort, jsonify, request, send_from_directory

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "bookings.db")
ALLOWED_FILES = {"index.html", "kratisi.html", "style.css", "app.js"}

DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
TIME_RE = re.compile(r"^\d{2}:\d{2}$")
EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$")

ROOMS = [
    {
        "id": "A1",
        "name": "Αίθουσα Ομαδικής Μελέτης Α1",
        "floor": "1ος όροφος",
        "type": "group",
        "capacity": 6,
        "equipment": ["whiteboard", "screen", "outlets", "accessible"],
        "alt": "Σχεδιάγραμμα της αίθουσας Α1: ομαδικός χώρος 6 θέσεων με μεγάλο τραπέζι, πίνακα και οθόνη προβολής.",
    },
    {
        "id": "A2",
        "name": "Αίθουσα Ομαδικής Μελέτης Α2",
        "floor": "1ος όροφος",
        "type": "group",
        "capacity": 4,
        "equipment": ["whiteboard", "outlets", "accessible"],
        "alt": "Σχεδιάγραμμα της αίθουσας Α2: ομαδικός χώρος 4 θέσεων με τραπέζι εργασίας και πίνακα.",
    },
    {
        "id": "B1",
        "name": "Θάλαμος Ήσυχης Μελέτης Β1",
        "floor": "2ος όροφος",
        "type": "individual",
        "capacity": 1,
        "equipment": ["outlets", "accessible"],
        "alt": "Σχεδιάγραμμα του θαλάμου Β1: ατομικό γραφείο ήσυχης μελέτης 1 ατόμου με παροχή ρεύματος.",
    },
    {
        "id": "B2",
        "name": "Θάλαμος Ήσυχης Μελέτης Β2",
        "floor": "2ος όροφος",
        "type": "individual",
        "capacity": 2,
        "equipment": ["outlets"],
        "alt": "Σχεδιάγραμμα του θαλάμου Β2: ήσυχος χώρος 2 θέσεων με ξεχωριστές επιφάνειες μελέτης.",
    },
    {
        "id": "C1",
        "name": "Αίθουσα Εργασιών & Παρουσιάσεων Γ1",
        "floor": "3ος όροφος",
        "type": "group",
        "capacity": 8,
        "equipment": ["whiteboard", "screen", "outlets"],
        "alt": "Σχεδιάγραμμα της αίθουσας Γ1: μεγάλη αίθουσα 8 θέσεων με οθόνη παρουσιάσεων και πίνακα.",
    },
    {
        "id": "C2",
        "name": "Θάλαμος Ήσυχης Μελέτης Γ2",
        "floor": "3ος όροφος",
        "type": "individual",
        "capacity": 1,
        "equipment": ["whiteboard", "outlets"],
        "alt": "Σχεδιάγραμμα του θαλάμου Γ2: ατομικό γραφείο μελέτης 1 ατόμου με μικρό πίνακα σημειώσεων.",
    },
]

VALID_ROOM_IDS = {room["id"] for room in ROOMS}

# Απενεργοποίηση προεπιλεγμένου static folder για αυστηρό έλεγχο των αρχείων
app = Flask(__name__, static_folder=None)
app.config["JSON_AS_ASCII"] = False
if hasattr(app, "json"):
    app.json.ensure_ascii = False


def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with get_db_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS bookings (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                code TEXT NOT NULL UNIQUE,
                room TEXT NOT NULL,
                date TEXT NOT NULL,
                time TEXT NOT NULL,
                name TEXT NOT NULL,
                email TEXT NOT NULL,
                created_at TEXT NOT NULL,
                UNIQUE(room, date, time)
            )
            """
        )
        conn.commit()


def is_valid_date(date_str):
    if not isinstance(date_str, str) or not DATE_RE.match(date_str):
        return False
    try:
        datetime.strptime(date_str, "%Y-%m-%d")
        return True
    except ValueError:
        return False


def is_valid_time(time_str):
    if not isinstance(time_str, str) or not TIME_RE.match(time_str):
        return False
    try:
        datetime.strptime(time_str, "%H:%M")
        return True
    except ValueError:
        return False


def is_valid_email(email_str):
    return isinstance(email_str, str) and bool(EMAIL_RE.match(email_str))


def generate_booking_code():
    year = datetime.now().year
    token = secrets.token_hex(2).upper()
    return f"LIB-{year}-{token}"


# === 1. Σερβίρισμα ΜΟΝΟ των 4 επιτρεπόμενων αρχείων ===
@app.get("/")
def serve_index():
    return send_from_directory(BASE_DIR, "index.html")


@app.get("/<path:filename>")
def serve_allowed_file(filename):
    if filename in ALLOWED_FILES:
        return send_from_directory(BASE_DIR, filename)
    abort(404)


# === 2. GET /api/rooms?date=YYYY-MM-DD&time=HH:MM ===
@app.get("/api/rooms")
def get_rooms():
    date_str = request.args.get("date", "").strip()
    time_str = request.args.get("time", "").strip()

    if not is_valid_date(date_str):
        return jsonify({"error": "Μη έγκυρη ημερομηνία. Απαιτείται μορφή YYYY-MM-DD."}), 400

    if not is_valid_time(time_str):
        return jsonify({"error": "Μη έγκυρη ώρα. Απαιτείται μορφή HH:MM."}), 400

    with get_db_connection() as conn:
        rows = conn.execute(
            "SELECT room FROM bookings WHERE date = ? AND time = ?",
            (date_str, time_str),
        ).fetchall()

    booked_rooms = {row["room"] for row in rows}
    result = [{**room, "free": room["id"] not in booked_rooms} for room in ROOMS]
    return jsonify(result), 200


# === 3. GET /api/bookings (χωρίς email) ===
@app.get("/api/bookings")
def get_bookings():
    with get_db_connection() as conn:
        rows = conn.execute(
            """
            SELECT id, code, room, date, time, name, created_at
            FROM bookings
            ORDER BY date ASC, time ASC, id DESC
            """
        ).fetchall()

    bookings = [dict(row) for row in rows]
    return jsonify(bookings), 200


# === 4. POST /api/bookings ===
@app.post("/api/bookings")
def create_booking():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Το σώμα του αιτήματος πρέπει να είναι έγκυρο JSON."}), 400

    room = data.get("room")
    date_str = data.get("date")
    time_str = data.get("time")
    name = data.get("name")
    email = data.get("email")

    room = room.strip() if isinstance(room, str) else ""
    date_str = date_str.strip() if isinstance(date_str, str) else ""
    time_str = time_str.strip() if isinstance(time_str, str) else ""
    name = name.strip() if isinstance(name, str) else ""
    email = email.strip() if isinstance(email, str) else ""

    if room not in VALID_ROOM_IDS:
        return jsonify({"error": "Η επιλεγμένη αίθουσα δεν υπάρχει."}), 400

    if not is_valid_date(date_str):
        return jsonify({"error": "Μη έγκυρη ημερομηνία. Απαιτείται μορφή YYYY-MM-DD."}), 400

    if not is_valid_time(time_str):
        return jsonify({"error": "Μη έγκυρη ώρα. Απαιτείται μορφή HH:MM."}), 400

    if not name:
        return jsonify({"error": "Το όνομα δεν μπορεί να είναι κενό."}), 400

    if not is_valid_email(email):
        return jsonify({"error": "Η διεύθυνση email δεν είναι έγκυρη."}), 400

    created_at = datetime.now().isoformat(timespec="seconds")

    with get_db_connection() as conn:
        existing = conn.execute(
            "SELECT 1 FROM bookings WHERE room = ? AND date = ? AND time = ?",
            (room, date_str, time_str),
        ).fetchone()

        if existing:
            return (
                jsonify(
                    {
                        "error": "Η αίθουσα είναι ήδη κρατημένη για τη συγκεκριμένη ημερομηνία και ώρα."
                    }
                ),
                409,
            )

        for _ in range(5):
            code = generate_booking_code()
            try:
                conn.execute(
                    """
                    INSERT INTO bookings (code, room, date, time, name, email, created_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                    """,
                    (code, room, date_str, time_str, name, email, created_at),
                )
                conn.commit()
                return (
                    jsonify(
                        {
                            "code": code,
                            "room": room,
                            "date": date_str,
                            "time": time_str,
                            "name": name,
                            "message": "Η κράτηση καταχωρίστηκε επιτυχώς.",
                        }
                    ),
                    201,
                )
            except sqlite3.IntegrityError:
                still_exists = conn.execute(
                    "SELECT 1 FROM bookings WHERE room = ? AND date = ? AND time = ?",
                    (room, date_str, time_str),
                ).fetchone()
                if still_exists:
                    return (
                        jsonify(
                            {
                                "error": "Η αίθουσα είναι ήδη κρατημένη για τη συγκεκριμένη ημερομηνία και ώρα."
                            }
                        ),
                        409,
                    )

    return jsonify({"error": "Αδυναμία δημιουργίας κωδικού κράτησης. Δοκιμάστε ξανά."}), 500


init_db()

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000)