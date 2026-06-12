import json
from datetime import datetime
from flask import Blueprint, jsonify, request

report_bp = Blueprint('report', __name__)
FALLBACK = {
    "title": "Health Assessment Report",
    "summary": "Report generation temporarily unavailable.",
    "overview": "Please try again later.",
    "key_findings": [],
    "recommendations": [],
    "risk_level": "UNKNOWN"
}

@report_bp.route('/generate-report', methods=['POST'])
def generate_report():
    data = request.get_json(silent=True)
    if not data:
        return jsonify({"error": "Invalid JSON body"}), 400
    try:
        from services.groq_client import call_groq
        prompt = f"""Generate a structured health report for this patient.
Patient: Age {data.get('age')}, BMI {data.get('bmi')}, BP {data.get('blood_pressure_systolic')}/{data.get('blood_pressure_diastolic')}, Cholesterol {data.get('cholesterol')}, Blood Sugar {data.get('blood_sugar')}, Exercise {data.get('exercise_hours_per_week')} hrs/week, Sleep {data.get('sleep_hours_per_day')} hrs/day, Smoking {data.get('smoking')}, Alcohol {data.get('alcohol_units_per_week')} units/week, Stress {data.get('stress_level')}/10, Health Score {data.get('health_score')}/100.

Return ONLY this JSON format, no markdown, no extra text:
{{"title":"Health Assessment Report","summary":"one sentence summary","overview":"2-3 paragraph clinical overview","key_findings":["finding1","finding2","finding3"],"recommendations":["rec1","rec2","rec3"],"risk_level":"LOW or MODERATE or HIGH or CRITICAL"}}"""
        result = call_groq([{"role": "user", "content": prompt}], temperature=0.3, max_tokens=1500)
        report = FALLBACK
        is_fallback = False
        if result:
            try:
                cleaned = result.strip().replace("```json","").replace("```","").strip()
                report = json.loads(cleaned)
            except:
                is_fallback = True
                report = dict(FALLBACK)
                report["overview"] = result
        else:
            is_fallback = True
        return jsonify({"report": report, "is_fallback": is_fallback,
                        "generated_at": datetime.utcnow().isoformat()})
    except Exception as e:
        return jsonify({"report": FALLBACK, "is_fallback": True,
                        "generated_at": datetime.utcnow().isoformat()})
