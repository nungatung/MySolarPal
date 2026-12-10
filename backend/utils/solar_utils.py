NZ_EMISSION_FACTOR = 0.01201
NZ_EMISSION_FACTOR_YEAR = 2024
NZ_EMISSION_FACTOR_SOURCE = (
    "Ember; Energy Institute - Statistical Review of World Energy (2025), "
    "processed by Our World in Data"
)



def get_emission_factor(country: str):
    """Return emission factor for the country's power grid in kg CO2/kWh"""
    if country.strip().lower() in ("nz", "new zealand"):
        return NZ_EMISSION_FACTOR
    raise ValueError("Only New Zealand is supported")

# annual CO2 reduction form each system
def calculate_yearly_co2_reduction(
        country: str,
        annual_energy_production: float, # in kWh
        emission_factor: float,
):
    """Calculate the yearly CO2 reduction from a solar system"""
    emission_factor = get_emission_factor(country)
    return annual_energy_production * emission_factor  # in kg CO2


# lifetime CO2 reduction from a solar system (25 years is typical)
def calculate_lifetime_co2_reduction(
        country: str,
        annual_energy_production: float, # in kWh
        emission_factor: float,
        lifetime_years: int = 25
):
    """Calculate the lifetime CO2 reduction from a solar system"""
    yearly_reduction = calculate_yearly_co2_reduction(country, annual_energy_production, emission_factor)
    return yearly_reduction * lifetime_years  # in kg CO2



# Function input: Solar panel wattage, sunlight hours, roof space, mode, inverter type, battery capacity and derate factor
def calculate_solar_design (
        panel_wattage: float, sunlight_hours: float, inverter_type: str, battery_capacity: float, pv_system_size: float,
        daily_load: float, back_up_days: float, country: str, derate_factor: float = 0.8, depth_of_discharge: float = 0.8, efficiency: float = 0.9,
        
):
    """Calculate solar design based on input parameters"""

    panel_wattage = panel_wattage  
    sunlight_hours = sunlight_hours  
    inverter_type = inverter_type  
    battery_capacity = battery_capacity  
    derate_factor = derate_factor  
    daily_load = daily_load  
    pv_system_size = pv_system_size 
    back_up_days = back_up_days  
    depth_of_discharge = depth_of_discharge  
    efficiency = efficiency  


   
    pv_system_size = daily_load / (sunlight_hours * derate_factor) 


    battery_size = calculate_battery_sizing(daily_load, back_up_days, depth_of_discharge=0.8, efficiency=0.9)

    annual_energy_production = pv_system_size * sunlight_hours * 365 * derate_factor 

    emission_factor = get_emission_factor(country)
    

    yearly_co2 = calculate_yearly_co2_reduction(country, annual_energy_production=annual_energy_production, emission_factor=emission_factor)
    lifetime_co2 = calculate_lifetime_co2_reduction(country, annual_energy_production=annual_energy_production, emission_factor=emission_factor)

    return {
        "pv_system_size": pv_system_size,
        "battery_size": battery_size,
        "annual_energy_production": annual_energy_production,
        "yearly_co2_reduction": yearly_co2,
        "lifetime_co2_reduction": lifetime_co2,
        "emission_factor_kg_co2e_per_kwh": emission_factor,
        "emission_factor_year": NZ_EMISSION_FACTOR_YEAR,
        "emission_factor_source": NZ_EMISSION_FACTOR_SOURCE,
    }
    

    
# Battery Sizing
def calculate_battery_sizing(
        daily_load: float, back_up_days: float, depth_of_discharge: float = 0.8, efficiency: float = 0.9
):
    """Calculate battery sizing based on daily load, backup days, depth of discharge, and efficiency"""

    daily_load = daily_load  
    back_up_days = back_up_days  
    depth_of_discharge = depth_of_discharge 
    efficiency = efficiency 
    
    
    battery_size = (daily_load * back_up_days) / (depth_of_discharge * efficiency) 
    return battery_size  



# Inverter Type Selection
def select_inverter_type(
        inverter_type: str
        ):
    
    """Select inverter type """
    inverter_type = inverter_type 

    if inverter_type ==  "grid_tied":
        inverter_type = "grid_tied"
    elif inverter_type == "hybrid":
        inverter_type = "hybrid"
    else:
        inverter_type = "unknown"
    return inverter_type 









    
    
    
    
  

     
    

    
    
    
    
