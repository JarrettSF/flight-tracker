
import os
import requests
import boto3
import time

from decimal import Decimal


# Connect to the DynamoDB table
dynamodb = boto3.resource("dynamodb")
table = dynamodb.Table(os.environ["AIRCRAFT_TABLE"])


# Chicago geographic center and search radius
CHICAGO_LAT = 41.7
CHICAGO_LON = -87.7
SEARCH_RADIUS = 45


def lambda_handler(event, context):
    url = (
        f"https://api.adsb.lol/v2/lat/{CHICAGO_LAT}"
        f"/lon/{CHICAGO_LON}/dist/{SEARCH_RADIUS}"
    )

    # Request current aircraft data from ADSB.lol
    response = requests.get(url, timeout=20)
    response.raise_for_status()

    data = response.json()
    states = data.get("ac") or []

    snapshot_time = int(time.time())
    aircraft_count = 0

    # Process each aircraft
    with table.batch_writer() as batch:
        for state in states:
            if state.get("lat") is None or state.get("lon") is None:
                continue

            altitude = state.get("alt_baro")
            if altitude == "ground":
                altitude = None

            aircraft = {
                "icao24": state["hex"],
                "last_seen": snapshot_time,
                "expires_at": snapshot_time + 86400,
                "callsign": (
                    state.get("flight", "").strip() or None
                ),
                "origin_country": None,
                "longitude": Decimal(str(state["lon"])),
                "latitude": Decimal(str(state["lat"])),
                "altitude": (
                    Decimal(str(altitude))
                    if altitude is not None else None
                ),
                "on_ground": state.get("alt_baro") == "ground",
                "velocity": (
                    Decimal(str(state["gs"])) * Decimal("0.514444")
                    if state.get("gs") is not None else None
                ),
                "heading": (
                    Decimal(str(state["track"]))
                    if state.get("track") is not None else None
                ),
                "vertical_rate": (
                    Decimal(str(state["baro_rate"]))
                    if state.get("baro_rate") is not None else None
                ),
            }

            batch.put_item(Item=aircraft)
            aircraft_count += 1

    return {
        "statusCode": 200,
        "message": "Aircraft data updated successfully",
        "aircraft_count": aircraft_count,
    }
