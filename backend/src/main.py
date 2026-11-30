

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from mangum import Mangum
import time
import os
import boto3

dynamodb = boto3.resource("dynamodb")
table = dynamodb.Table(os.environ["AIRCRAFT_TABLE"])


app = FastAPI(title="Flight Tracker API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



@app.get("/")
def home():
    return {"message": "Flight Tracker API is running"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}



@app.get("/aircraft")
def get_aircraft():
    try:
        response = table.scan()
        aircraft = response.get("Items", [])

        # Retrieve additional pages from DynamoDB
        while "LastEvaluatedKey" in response:
            response = table.scan(
                ExclusiveStartKey=response["LastEvaluatedKey"]
            )
            aircraft.extend(response.get("Items", []))

        # Remove aircraft not seen in the last 120 seconds
        current_time = int(time.time())

        aircraft = [
            plane for plane in aircraft
            if current_time - int(plane.get("last_seen", 0)) <= 120
        ]

        return {
            "total_aircraft": len(aircraft),
            "aircraft": aircraft,
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


handler = Mangum(app)