from flask import Flask, request, jsonify
from flask_cors import CORS
from appointment_service import (
    get_appointments,
    create_appointment,
    update_appointment_status,
    delete_appointment
)

app = Flask(__name__)
CORS(app)

@app.route("/appointments", methods=["POST"])
def fetch_appointments():
    filters = request.json or {}
    return jsonify(get_appointments(filters))

@app.route("/appointments/create", methods=["POST"])
def create():
    return jsonify(create_appointment(request.json))

@app.route("/appointments/update", methods=["POST"])
def update():
    data = request.json
    return jsonify(update_appointment_status(data["id"], data["status"]))

@app.route("/appointments/delete", methods=["POST"])
def delete():
    return jsonify(delete_appointment(request.json["id"]))

if __name__ == "__main__":
    app.run(host="0.0.0.0",port=5000)
