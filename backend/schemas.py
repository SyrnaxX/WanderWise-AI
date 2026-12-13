from pydantic import BaseModel,Field
from typing import Annotated,Literal

# -----Module 6 Itinerary Identity-------
class itineraryRequest(BaseModel):
    primary_theme: Annotated[Literal['Nature',"Adventure",'Heritage'],Field(...,
                                       examples=['Adventure'],
                                       description="Main them of the trip.")]
    trip_duration_days : Annotated[int,Field(...,ge=1,le=10,
                                             examples=[3],description='Total Days for the trip')]
    max_places_per_day : Annotated[int,Field(...,ge=1,le=5,examples=[3],
                                             description='Max activities per day')]
    start_location : Annotated[str,Field(...,description='Staring city/town',
                                         examples=['Dehradun'])]

# ------ Module 5 Budget identity ------
class  BudgetRequest(BaseModel):
    destination : Annotated[str,Field(...,description='Target destination.',examples=['Nainital'])]
    travel_style : Annotated[Literal['Budget','Mid-Range','Luxury'],
                             Field(...,examples=['Mid-Range'])]
    season:  Annotated[Literal['Summer Peak','Winter Peak','Monsoon'],Field(...,
                                                                            examples=['Summer Peak'],
                                                                            description='Time of Year')]
    duration_days : Annotated[int,Field(...,ge=1,le=10,examples=[3],description='Number of days')]
    group_size : Annotated[int , Field(...,ge = 1, le = 10 ,examples=[2],description='Number of travelers')]  

