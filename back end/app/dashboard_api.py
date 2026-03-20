from __future__ import annotations

import random
from datetime import datetime, timedelta, timezone
from typing import Any

from fastapi import APIRouter, Query
from pydantic import BaseModel


def build_dashboard_router() -> APIRouter:
    router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])

    @router.get("/stats")
    async def get_patient_stats(
        user_id: str = Query(default="raksha-user"),
        timezone_name: str | None = Query(default=None),
    ) -> dict[str, Any]:
        adherence_by_activity = {
            "medication": {"done": random.randint(20, 30), "partial": random.randint(2, 8), "skipped": random.randint(0, 3), "delayed": random.randint(1, 5)},
            "diet": {"done": random.randint(15, 25), "partial": random.randint(3, 10), "skipped": random.randint(1, 5), "delayed": random.randint(2, 6)},
            "sleep": {"done": random.randint(18, 28), "partial": random.randint(2, 6), "skipped": random.randint(0, 2), "delayed": random.randint(1, 4)},
            "activity": {"done": random.randint(12, 22), "partial": random.randint(4, 10), "skipped": random.randint(2, 6), "delayed": random.randint(3, 8)},
        }

        total_items = sum(sum(v.values()) for v in adherence_by_activity.values())
        overall_adherence = (
            sum(adherence_by_activity[a]["done"] for a in adherence_by_activity) / total_items * 100
            if total_items > 0
            else 0
        )

        weekly_adherence = [
            {"day": (datetime.now(timezone.utc) - timedelta(days=6 - i)).strftime("%a"), "rate": random.randint(60, 95)}
            for i in range(7)
        ]

        biomarkers = [
            {"name": "Blood Pressure", "current": f"{random.randint(110, 135)}/{random.randint(70, 85)}", "target": "120/80", "unit": "mmHg", "status": random.choice(["on_track", "on_track", "on_track", "warning"])},
            {"name": "Heart Rate", "current": str(random.randint(60, 85)), "target": "60-100", "unit": "bpm", "status": random.choice(["on_track", "on_track", "warning"])},
            {"name": "Blood Glucose", "current": str(random.randint(80, 120)), "target": "80-100", "unit": "mg/dL", "status": random.choice(["on_track", "on_track", "warning", "warning"])},
            {"name": "Weight", "current": str(random.randint(140, 180)), "target": str(random.randint(145, 165)), "unit": "lbs", "status": random.choice(["on_track", "warning", "improving"])},
            {"name": "Sleep Hours", "current": str(random.randint(5, 9)), "target": "7-8", "unit": "hours", "status": random.choice(["on_track", "on_track", "warning"])},
        ]

        conditions = [
            {"name": "Hypertension", "status": "managed", "lastCheck": (datetime.now(timezone.utc) - timedelta(days=random.randint(1, 30))).strftime("%Y-%m-%d")},
            {"name": "Type 2 Diabetes", "status": "monitoring", "lastCheck": (datetime.now(timezone.utc) - timedelta(days=random.randint(1, 14))).strftime("%Y-%m-%d")},
            {"name": "High Cholesterol", "status": "managed", "lastCheck": (datetime.now(timezone.utc) - timedelta(days=random.randint(1, 45))).strftime("%Y-%m-%d")},
        ]

        upcoming_appointments = [
            {"doctor": "Dr. Sarah Johnson", "specialty": "Cardiologist", "date": (datetime.now(timezone.utc) + timedelta(days=random.randint(1, 14))).strftime("%Y-%m-%d %H:%M"), "type": "Follow-up"},
            {"doctor": "Dr. Michael Chen", "specialty": "Endocrinologist", "date": (datetime.now(timezone.utc) + timedelta(days=random.randint(7, 30))).strftime("%Y-%m-%d %H:%M"), "type": "Routine"},
        ]

        recent_activity = [
            {"type": "medication", "title": "Morning Blood Pressure Med", "status": random.choice(["done", "done", "delayed"]), "time": f"{random.randint(6, 9)}:{random.randint(0, 59):02d} AM"},
            {"type": "diet", "title": "Breakfast", "status": random.choice(["done", "partial"]), "time": f"{random.randint(7, 10)}:{random.randint(0, 59):02d} AM"},
            {"type": "activity", "title": "Morning Walk", "status": random.choice(["done", "skipped", "done"]), "time": f"{random.randint(6, 8)}:{random.randint(0, 59):02d} AM"},
            {"type": "sleep", "title": "Bedtime", "status": "done", "time": f"{random.randint(9, 11)}:{random.randint(0, 59):02d} PM"},
            {"type": "medication", "title": "Evening Diabetes Med", "status": random.choice(["done", "pending"]), "time": f"{random.randint(6, 9)}:{random.randint(0, 59):02d} PM"},
        ]

        return {
            "user_id": user_id,
            "overall_adherence": round(overall_adherence, 1),
            "total_tracked_items": total_items,
            "adherence_by_activity": adherence_by_activity,
            "weekly_adherence": weekly_adherence,
            "biomarkers": biomarkers,
            "conditions": conditions,
            "upcoming_appointments": upcoming_appointments,
            "recent_activity": recent_activity,
            "generated_at": datetime.now(timezone.utc).isoformat(),
        }

    @router.get("/history")
    async def get_adherence_history(
        user_id: str = Query(default="raksha-user"),
        days: int = Query(default=30),
        activity_type: str | None = Query(default=None),
    ) -> dict[str, Any]:
        history = []
        base_date = datetime.now(timezone.utc)
        for i in range(min(days, 90)):
            date = base_date - timedelta(days=i)
            day_data = {
                "date": date.strftime("%Y-%m-%d"),
                "day": date.strftime("%a"),
                "medication": random.choice(["done", "done", "done", "partial", "delayed"]),
                "diet": random.choice(["done", "partial", "skipped", "done"]),
                "sleep": random.choice(["done", "done", "partial"]),
                "activity": random.choice(["done", "partial", "skipped", "done", "delayed"]),
            }
            if activity_type and day_data.get(activity_type):
                day_data = {"date": day_data["date"], "day": day_data["day"], "status": day_data[activity_type]}
            history.append(day_data)

        return {
            "user_id": user_id,
            "days": days,
            "activity_type": activity_type,
            "history": list(reversed(history)),
        }

    return router
