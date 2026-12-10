import requests
from datetime import date
import calendar
import os
from pathlib import Path
from urllib.parse import quote


def _mapbox_token() -> str:
    token = os.getenv("PUBLIC_MAP_BOX_TOKEN") or os.getenv("MAPBOX_TOKEN")
    if token:
        return token

    env_path = Path(__file__).resolve().parent.parent / ".env"
    if env_path.exists():
        for line in env_path.read_text(encoding="utf-8").splitlines():
            if "=" in line and not line.startswith("#"):
                key, value = line.split("=", 1)
                if key.strip() in ("PUBLIC_MAP_BOX_TOKEN", "MAPBOX_TOKEN"):
                    token = value.strip().strip('"').strip("'")
                    if token:
                        return token
    return ""


def geocode_address(address: str) -> dict[str, str | float | bool]:
    """Geocode a New Zealand address with Mapbox."""
    token = _mapbox_token()
    if not token:
        return {"success": False, "error": "Mapbox token is not configured"}

    try:
        response = requests.get(
            f"https://api.mapbox.com/geocoding/v5/mapbox.places/{quote(address, safe='')}.json",
            params={
                "access_token": token,
                "country": "nz",
                "language": "en",
                "limit": 1,
                "types": "address,place,locality,region,postcode",
            },
            timeout=10,
        )
        response.raise_for_status()
        features = response.json().get("features", [])
        if not features:
            return {"success": False, "error": "Address not found"}

        feature = features[0]
        longitude, latitude = feature["geometry"]["coordinates"]
        context = {
            item["id"].split(".")[0]: item["text"]
            for item in feature.get("context", [])
        }
        region = context.get("region", "")
        place = context.get("place", "")
        locality = context.get("locality", "")
        city = place or locality or feature.get("text", "")
        postcode = context.get("postcode", "")

        return {
            "success": True,
            "lat": float(latitude),
            "lon": float(longitude),
            "country": "New Zealand",
            "state": region,
            "region": region,
            "city": city,
            "display_name": feature["place_name"],
            "postcode": postcode,
        }
    except requests.exceptions.Timeout:
        return {"success": False, "error": "Request timed out"}
    except requests.exceptions.HTTPError as error:
        return {"success": False, "error": f"Mapbox request failed: {error.response.status_code}"}
    except (KeyError, ValueError, requests.exceptions.RequestException) as error:
        return {"success": False, "error": f"Address lookup failed: {error}"}


def suggest_addresses(query: str) -> dict[str, list[dict[str, str]] | str | bool]:
    """Return New Zealand address suggestions from Mapbox."""
    token = _mapbox_token()
    if not token:
        return {"success": False, "error": "Mapbox token is not configured"}

    try:
        response = requests.get(
            f"https://api.mapbox.com/geocoding/v5/mapbox.places/{quote(query, safe='')}.json",
            params={
                "access_token": token,
                "country": "nz",
                "language": "en",
                "limit": 5,
                "autocomplete": "true",
                "types": "address,place,locality,region,postcode",
            },
            timeout=10,
        )
        response.raise_for_status()
        suggestions = [
            {"id": feature["id"], "place_name": feature["place_name"]}
            for feature in response.json().get("features", [])
            if feature.get("id") and feature.get("place_name")
        ]
        return {"success": True, "suggestions": suggestions}
    except requests.exceptions.Timeout:
        return {"success": False, "error": "Address suggestions timed out"}
    except requests.exceptions.HTTPError as error:
        return {
            "success": False,
            "error": f"Mapbox request failed: {error.response.status_code}",
        }
    except (KeyError, ValueError, requests.exceptions.RequestException) as error:
        return {"success": False, "error": f"Address suggestions failed: {error}"}


def get_sunlight_hours(lat: float, lon: float, region: str = ''):
    """Return average daily peak-sun hours from the latest complete calendar year."""
    try:
        year = date.today().year - 1
        start_date = date(year, 1, 1)
        end_date = date(year, 12, 31)
        response = requests.get(
            'https://archive-api.open-meteo.com/v1/archive',
            params={
                'latitude': lat,
                'longitude': lon,
                'start_date': start_date.isoformat(),
                'end_date': end_date.isoformat(),
                'daily': 'shortwave_radiation_sum',
                'timezone': 'Pacific/Auckland',
            },
            timeout=10,
        )
        response.raise_for_status()
        values = response.json().get('daily', {}).get('shortwave_radiation_sum', [])
        values = [value for value in values if value is not None]
        if not values:
            return 4.0
        radiation_mj_per_m2 = sum(values) / len(values)
        return round(radiation_mj_per_m2 / 3.6, 2)
    except (requests.exceptions.RequestException, ValueError):
        return 4.0


def get_monthly_solar_production(
    lat: float,
    lon: float,
    system_size_kw: float,
    derate_factor: float = 0.8,
) -> dict:
    """Estimate monthly PV output from daily historical irradiance."""
    year = date.today().year - 1
    start_date = date(year, 1, 1)
    end_date = date(year, 12, 31)

    try:
        response = requests.get(
            'https://archive-api.open-meteo.com/v1/archive',
            params={
                'latitude': lat,
                'longitude': lon,
                'start_date': start_date.isoformat(),
                'end_date': end_date.isoformat(),
                'daily': 'shortwave_radiation_sum',
                'timezone': 'Pacific/Auckland',
            },
            timeout=10,
        )
        response.raise_for_status()
        daily = response.json().get('daily', {})
        dates = daily.get('time', [])
        radiation_values = daily.get('shortwave_radiation_sum', [])

        monthly_radiation = {month: [] for month in range(1, 13)}
        for day, radiation in zip(dates, radiation_values):
            if radiation is not None:
                monthly_radiation[int(day[5:7])].append(float(radiation) / 3.6)

        months = []
        for month in range(1, 13):
            values = monthly_radiation[month]
            if not values:
                raise ValueError(f"No irradiance data available for month {month}")
            average_daily_irradiance = sum(values) / len(values)
            days_in_month = calendar.monthrange(year, month)[1]
            months.append({
                'month': calendar.month_abbr[month],
                'average_daily_irradiance_kwh_m2': round(average_daily_irradiance, 2),
                'production_kwh': round(
                    average_daily_irradiance * system_size_kw * derate_factor * days_in_month,
                    1,
                ),
            })

        return {
            'success': True,
            'source': 'Open-Meteo Historical Weather API',
            'period_start': start_date.isoformat(),
            'period_end': end_date.isoformat(),
            'months': months,
        }
    except requests.exceptions.Timeout:
        return {'success': False, 'error': 'Open-Meteo request timed out'}
    except requests.exceptions.HTTPError as error:
        return {
            'success': False,
            'error': f"Open-Meteo request failed: {error.response.status_code}",
        }
    except (KeyError, TypeError, ValueError, requests.exceptions.RequestException) as error:
        return {'success': False, 'error': f"Monthly production estimate failed: {error}"}