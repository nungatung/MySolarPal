from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
try:
    from .utils.solar_utils import calculate_solar_design, calculate_battery_sizing, select_inverter_type
    from .utils.solar_utils import get_emission_factor, calculate_yearly_co2_reduction, calculate_lifetime_co2_reduction
    from .geocoding import (
        geocode_address,
        get_monthly_solar_production,
        get_sunlight_hours,
        suggest_addresses,
    )
except ImportError:
    from utils.solar_utils import calculate_solar_design, calculate_battery_sizing, select_inverter_type
    from utils.solar_utils import get_emission_factor, calculate_yearly_co2_reduction, calculate_lifetime_co2_reduction
    from geocoding import (
        geocode_address,
        get_monthly_solar_production,
        get_sunlight_hours,
        suggest_addresses,
    )
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class GeocodeInput(BaseModel):
    address: str


class AddressSuggestionsInput(BaseModel):
    query: str


@app.post("/api/geocode/suggestions")
def address_suggestions_endpoint(data: AddressSuggestionsInput):
    query = data.query.strip()
    if len(query) < 3:
        return {"suggestions": []}

    result = suggest_addresses(query)
    if not result["success"]:
        raise HTTPException(status_code=502, detail=result["error"])
    return {"suggestions": result["suggestions"]}


@app.post("/api/geocode")
def geocode_endpoint(data: GeocodeInput):
    location = geocode_address(data.address)
    if not location["success"]:
        raise HTTPException(status_code=404, detail=location["error"])
    latitude = location.get("lat")
    longitude = location.get("lon")
    region = location.get("region")
    if (
        not isinstance(latitude, (str, int, float))
        or isinstance(latitude, bool)
        or not isinstance(longitude, (str, int, float))
        or isinstance(longitude, bool)
        or not isinstance(region, str)
    ):
        raise HTTPException(status_code=502, detail="Geocoding returned invalid location data")

    location["sunlight_hours"] = get_sunlight_hours(
        float(latitude),
        float(longitude),
        region,
    )
    return location


class MonthlySolarProductionInput(BaseModel):
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    system_size_kw: float = Field(gt=0)
    derate_factor: float = Field(default=0.8, gt=0, le=1)


@app.post("/api/solar/monthly-production")
def monthly_solar_production_endpoint(data: MonthlySolarProductionInput):
    result = get_monthly_solar_production(
        lat=data.latitude,
        lon=data.longitude,
        system_size_kw=data.system_size_kw,
        derate_factor=data.derate_factor,
    )
    if not result["success"]:
        raise HTTPException(status_code=502, detail=result["error"])
    return result


class SolarDesignInput(BaseModel):
    daily_load: float
    panel_wattage: float 
    pv_system_size: float 
    inverter_type: str 
    derate_factor: float = 0.8 
    battery_capacity: float 
    sunlight_hours: float
    back_up_days: float = 1 
    depth_of_discharge: float = 0.8 
    efficiency: float = 0.9 
    country: str 
    


@app.post("/utils/calculate_solar_design")
def calculate_solar_design_endpoint(data: SolarDesignInput):
    try:
        result = calculate_solar_design(
            panel_wattage=data.panel_wattage,
            sunlight_hours=data.sunlight_hours,
            inverter_type=data.inverter_type,
            battery_capacity=data.battery_capacity,
            pv_system_size=data.pv_system_size,
            daily_load=data.daily_load,
            derate_factor=data.derate_factor,
            back_up_days=data.back_up_days,
            country=data.country,
            depth_of_discharge=data.depth_of_discharge,
            efficiency=data.efficiency,
            
        )
        return {"result": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Solar design calculation failed: {str(e)}")


class GetEmissionFactorInput(BaseModel):
    country: str

@app.post("/utils/get_emission_factor")
def get_emission_factor_endpoint(data: GetEmissionFactorInput):
    try:
        result = get_emission_factor(
            country=data.country
        )
        return {"result": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get emission factor: {str(e)}")
    

class CalculateYearlyCO2ReductionInput(BaseModel):
    country: str
    annual_energy_production: float 
    emission_factor: float

@app.post("/utils/calculate_yearly_co2_reduction")
def calculate_yearly_co2_reduction_endpoint(data: CalculateYearlyCO2ReductionInput):
    try:
        result = calculate_yearly_co2_reduction(
            country=data.country,
            annual_energy_production=data.annual_energy_production,
            emission_factor=data.emission_factor
        )
        return {"result": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Yearly CO2 reduction calculation failed: {str(e)}")


class CalculateLifetimeCO2ReductionInput(BaseModel):
    country: str
    annual_energy_production: float
    emission_factor: float
    lifetime_years: int = 25 
    

@app.post("/utils/calculate_lifetime_co2_reduction")
def calculate_lifetime_co2_reduction_endpoint(data: CalculateLifetimeCO2ReductionInput):
    try:
        result = calculate_lifetime_co2_reduction(
            country=data.country,
            annual_energy_production=data.annual_energy_production,
            emission_factor=data.emission_factor,
            lifetime_years=data.lifetime_years,
        )
        return {"result": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lifetime CO2 reduction calculation failed: {str(e)}")
    




class CalculateBatterySizingInput(BaseModel):
    daily_load: float 
    back_up_days: float  
    efficiency: float  
    depth_of_discharge: float = 0.8  

@app.post("/utils/calculate_battery_sizing")
def calculate_battery_sizing_endpoint(data: CalculateBatterySizingInput):
    try:
        result = calculate_battery_sizing(
            daily_load=data.daily_load,
            back_up_days=data.back_up_days,
            depth_of_discharge=data.depth_of_discharge,
            efficiency=data.efficiency,
        )
        return {"result": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Battery sizing calculation failed: {str(e)}")    
        




class SelectInverterTypeInput(BaseModel):
    inverter_type: str  # "grid_tied", "hybrid"

@app.post("/utils/select_inverter_type")
def select_inverter_type_endpoint(data: SelectInverterTypeInput):
    try:
        result = select_inverter_type(
            inverter_type=data.inverter_type
        )
        return {"result": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Inverter type selection failed: {str(e)}")           