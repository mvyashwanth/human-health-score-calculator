import time
from flask import Blueprint, jsonify
import app as main_app

health_bp = Blueprint('health', __name__)

@health_bp.route('/health', methods=['GET'])
def health():
    return jsonify({
        "status": "ok",
        "model": "llama-3.3-70b-versatile",
        "uptime_seconds": round(time.time() - main_app.START_TIME, 2)
    })
