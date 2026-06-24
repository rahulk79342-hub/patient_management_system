from fastapi import FastAPI,HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import Field,computed_field,BaseModel
from fastapi.responses import JSONResponse
from typing import Annotated,Literal,Optional
import json

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Patient(BaseModel):
    id: Annotated[str, Field(..., description='Enter the patient ID', examples=['P001'])]
    name: Annotated[str, Field(..., description="Enter patient Name")]
    city: Annotated[str, Field(..., description="Enter the patient City")]
    age: Annotated[int, Field(gt=0, lt=120, description='Enter the patient Age')]
    gender: Annotated[Literal['male','female','other'], Field(..., description="Enter the patient gender")]
    height: Annotated[float, Field(gt=0, description='Enter the patient height in mts')]
    weight: Annotated[float, Field(gt=0, description='Enter the patient weight in kgs')]
    
    @computed_field
    @property
    def bmi(self)->float:
        feet = int(self.height)
        inches = round((self.height-feet)*10)
        
        #convert total inches to meter
        total_inches = (feet*12)+inches
        height_in_meters = total_inches * 0.0254
        bmi = round((self.weight/(height_in_meters)),2)
        return bmi
    
    @computed_field
    @property
    def verdict(self)->str:
        if self.bmi < 18.5:
            return "Underweight"
        elif self.bmi < 24.9:
            return "healthy Weight"
        elif self.bmi< 29.9:
            return "Over Weight"
        else:
            return "Obese"
        
class UpdatePatient(BaseModel):
    name: Annotated[Optional[str], Field(default=None)]
    city: Annotated[Optional[str], Field(default=None)]
    age: Annotated[Optional[int], Field(gt=0,default=None)]
    gender: Annotated[Optional[Literal['male','female','other']], Field(default=None)]
    height: Annotated[Optional[float], Field(gt=0,default=None)]
    weight: Annotated[Optional[float], Field(gt=0,default=None)]

def load_data():
    with open('patients.json','r') as f:
        data = json.load(f)
        
    return data

def save_data(data):
    with open('patients.json','w') as f:
        json.dump(data, f)

@app.get('/view')
def get_patient():
    data1 = load_data()
    return data1

@app.post('/create')
def create_patient(patient: Patient):
    
    data2 = load_data()
    
    if patient.id in data2:
        raise HTTPException(status_code=400, detail='Patient already existed !')
    
    data2[patient.id]= patient.model_dump(exclude=['id'])
    
    save_data(data2)
    
    return JSONResponse(status_code=201, content='Patient created successfully')

@app.put('/edit/{patient_id}')
def update_patient(patient_id: str, update_patient: UpdatePatient):
    
    #load data
    data = load_data()
    
    #check patient Id in data
    if patient_id not in data:
        raise HTTPException(status_code=404, detail='data not found')
    
    existing_data_info=data[patient_id]
    
    updated_patient_data = update_patient.model_dump(exclude_unset=True)
    
    
    for key, value in updated_patient_data.items():
        existing_data_info[key]=value
        
    existing_data_info['id']= patient_id
    patient_pydantic_object = Patient(**existing_data_info)
    existing_data_info = patient_pydantic_object.model_dump(exclude='id')
    
    data[patient_id] = existing_data_info
    save_data(data)
    
    return JSONResponse(status_code=200, content={'message':'patient updated successfully'})


@app.delete('/delete/{patient_id}')
def delete_patient(patient_id: str):
    
    data = load_data()
    
    if patient_id not in data:
        raise HTTPException(status_code=404, detail='data not found')
    
    del data[patient_id]
    
    save_data(data)
    
    return JSONResponse(status_code=200,content={'message':'patient deleted successfully!'})