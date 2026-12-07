
import os
from pathlib import Path
from datetime import datetime, timezone

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent / ".env")

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    raise RuntimeError("Supabase credentials are missing. Check backend/.env")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

app = FastAPI(
    title="FoodBridge AI API",
    description="Food donation and NGO registration API",
    version="3.1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://foodbridge-ai-rust.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class Donation(BaseModel):
    donorName: str
    foodName: str
    quantity: int
    foodType: str
    location: str
    preparationTime: str


class NGO(BaseModel):
    ngoName: str
    contactPerson: str
    phone: str
    location: str
    capacity: int


class AcceptDonation(BaseModel):
    ngoName: str
    humanReviewAcknowledged: bool


class TrackingUpdate(BaseModel):
    status: str


def format_donation(item):
    return {
        "id": item["id"],
        "donorName": item["donor_name"],
        "foodName": item["food_name"],
        "quantity": item["quantity"],
        "foodType": item["food_type"],
        "location": item["location"],
        "preparationTime": item["preparation_time"],
        "status": item["status"],
        "acceptedBy": item.get("accepted_by"),
        "acceptedAt": item.get("accepted_at"),
        "humanReviewAcknowledged": item.get(
            "human_review_acknowledged", False
        ),
        "collectedAt": item.get("collected_at"),
        "completedAt": item.get("completed_at")
    }


def format_ngo(item):
    return {
        "id": item["id"],
        "ngoName": item["ngo_name"],
        "contactPerson": item["contact_person"],
        "phone": item["phone"],
        "location": item["location"],
        "capacity": item["capacity"],
        "createdAt": item.get("created_at")
    }


@app.get("/")
def home():
    return {
        "message": "FoodBridge AI Backend connected to Supabase!",
        "status": "Running successfully"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "database": "Supabase configured"
    }


# NGO REGISTRATION APIs

@app.post("/ngos")
def create_ngo(ngo: NGO):
    try:
        ngo_data = {
            "ngo_name": ngo.ngoName,
            "contact_person": ngo.contactPerson,
            "phone": ngo.phone,
            "location": ngo.location,
            "capacity": ngo.capacity
        }

        result = (
            supabase.table("ngos")
            .insert(ngo_data)
            .execute()
        )

        return {
            "message": "NGO registered successfully!",
            "ngo": format_ngo(result.data[0])
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"NGO registration failed: {str(error)}"
        )


@app.get("/ngos")
def get_ngos():
    try:
        result = (
            supabase.table("ngos")
            .select("*")
            .order("created_at", desc=True)
            .execute()
        )

        return [format_ngo(item) for item in result.data]

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Could not retrieve NGOs: {str(error)}"
        )


# DONATION APIs

@app.post("/donations")
def create_donation(donation: Donation):
    try:
        donation_data = {
            "donor_name": donation.donorName,
            "food_name": donation.foodName,
            "quantity": donation.quantity,
            "food_type": donation.foodType,
            "location": donation.location,
            "preparation_time": donation.preparationTime,
            "status": "Pending"
        }

        result = (
            supabase.table("donations")
            .insert(donation_data)
            .execute()
        )

        return {
            "message": "Donation saved successfully!",
            "donation": format_donation(result.data[0])
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Donation could not be saved: {str(error)}"
        )


@app.get("/donations")
def get_donations():
    try:
        result = (
            supabase.table("donations")
            .select("*")
            .order("created_at", desc=True)
            .execute()
        )

        return [format_donation(item) for item in result.data]

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Could not retrieve donations: {str(error)}"
        )


@app.patch("/donations/{donation_id}/accept")
def accept_donation(
    donation_id: int,
    details: AcceptDonation
):
    try:
        if not details.humanReviewAcknowledged:
            raise HTTPException(
                status_code=400,
                detail="Human review acknowledgement is required."
            )

        if not details.ngoName.strip():
            raise HTTPException(
                status_code=400,
                detail="NGO name is required."
            )

        result = (
            supabase.table("donations")
            .update({
                "status": "Accepted",
                "accepted_by": details.ngoName,
                "accepted_at": datetime.now(timezone.utc).isoformat(),
                "human_review_acknowledged": True
            })
            .eq("id", donation_id)
            .eq("status", "Pending")
            .execute()
        )

        if not result.data:
            raise HTTPException(
                status_code=404,
                detail="Donation not found or no longer pending."
            )

        return {
            "message": "Donation accepted successfully!",
            "donation": format_donation(result.data[0])
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Could not accept donation: {str(error)}"
        )


@app.patch("/donations/{donation_id}/tracking")
def update_tracking(
    donation_id: int,
    details: TrackingUpdate
):
    try:
        allowed_transitions = {
            "Accepted": "Collected",
            "Collected": "Completed"
        }

        new_status = details.status.strip().title()

        if new_status not in ["Collected", "Completed"]:
            raise HTTPException(
                status_code=400,
                detail="Only Collected or Completed updates are allowed."
            )

        current_result = (
            supabase.table("donations")
            .select("*")
            .eq("id", donation_id)
            .execute()
        )

        if not current_result.data:
            raise HTTPException(
                status_code=404,
                detail="Donation not found."
            )

        current = current_result.data[0]
        current_status = current["status"]

        if allowed_transitions.get(current_status) != new_status:
            raise HTTPException(
                status_code=400,
                detail=f"Cannot change status from {current_status} to {new_status}."
            )

        update_data = {"status": new_status}
        now = datetime.now(timezone.utc).isoformat()

        if new_status == "Collected":
            update_data["collected_at"] = now
        elif new_status == "Completed":
            update_data["completed_at"] = now

        result = (
            supabase.table("donations")
            .update(update_data)
            .eq("id", donation_id)
            .eq("status", current_status)
            .execute()
        )

        if not result.data:
            raise HTTPException(
                status_code=409,
                detail="Donation status changed. Refresh and try again."
            )

        return {
            "message": f"Donation status updated to {new_status}!",
            "donation": format_donation(result.data[0])
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Could not update tracking status: {str(error)}"
        )
