from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
import mysql.connector
from pydantic import BaseModel
import tensorflow as tf
import numpy as np
from PIL import Image
import io
import os
from fastapi.middleware.cors import CORSMiddleware


app = FastAPI()

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins, you can restrict it to specific origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods (GET, POST, OPTIONS, etc.)
    allow_headers=["*"],  # Allows all headers
)

MODEL_DIR = "/home/nay/Desktop/NeuroPredictApp/saved_models"
model_versions = [int(i) for i in os.listdir(MODEL_DIR) if i.isdigit()]
MODEL_VERSION = max(model_versions) + 1 if model_versions else 1

MODEL_PATH = f"{MODEL_DIR}/{MODEL_VERSION}.h5"
model = tf.keras.models.load_model(MODEL_PATH)

CLASS_NAMES = ["No", "Yes"]



#------------------------------------------------------------------------
# Route to homepage
@app.get("/")
def home():
    index_file_path = os.path.join(os.path.dirname(__file__), "../frontend/html/index.html")
    return FileResponse(index_file_path)
#-----------------------------------------------------------------------


# MySQL Database Connection
#def get_db_connection():
#    return mysql.connector.connect(
#        host="localhost",
#        user="root",
#        password="",
#        database="Hospital"
#    )

#this is changed to avoid creating new connection everytime slow down apiresponse and excetion handling
from mysql.connector import pooling

db_pool = pooling.MySQLConnectionPool(
    pool_name="mypool",
    pool_size=5,
    host="localhost",
    user="root",
    password="",
    database="Hospital"
)

def get_db_connection():
    try:
        return db_pool.get_connection()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database connection error: {str(e)}")



# Pydantic model for login request
class LoginRequest(BaseModel):
    username: str
    password: str


#--------------------------------------------------------------------------------------
# on wednesday just incase you want to hash insted of plaintext
#from passlib.context import CryptContext

#pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
#
# Hashing Function
#def hash_password(password: str):
#    return pwd_context.hash(password)
#
# Verify Password
#def verify_password(plain_password, hashed_password):
#    return pwd_context.verify(plain_password, hashed_password)
#
# Modify login route
#@app.post("/auth/login")
#async def login(request: LoginRequest):
#    username = request.username
#    password = request.password
#
#    conn = get_db_connection()
#    cursor = conn.cursor(dictionary=True)
#    
#    cursor.execute("SELECT userid, username, email, role, password FROM healthcare_professionals WHERE username = %s", (username,))
#    user = cursor.fetchone()
#    conn.close()
#
#    if user and verify_password(password, user["password"]):  
#        return {
#            "success": True,
#            "message": "Login successful",
#            "userid": user["userid"],
#            "username": user["username"],
#            "email": user["email"],
#            "role": user["role"]
#        }
#    else:
#        raise HTTPException(status_code=401, detail="Invalid username or password")

# Login route
@app.post("/auth/login")
async def login(request: LoginRequest):
    username = request.username
    password = request.password

    # Connect to the MySQL database
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    # Execute the query to check if the username exists
    cursor.execute("SELECT userid, username, email, role, password FROM healthcare_professionals WHERE username = %s", (username,))
    user = cursor.fetchone()

    # Close the connection
    conn.close()

    # Check if user exists and password matches
    if user and user["password"] == password:  # Assuming plain-text password check for simplicity
        return {
            "success": True,
            "message": "Login successful",
            "userid": user["userid"],
            "username": user["username"],
            "email": user["email"],
            "role": user["role"]
        }
    else:
        raise HTTPException(status_code=401, detail="Invalid username or password")
    

#----------------------------------------------------------------------------------------



#---------------------------------------------------
@app.get("/api/dashboard")
async def get_dashboard_data():
    # Example data
    data = {
        "totalPredictions": 120,
        "totalPatients": 80,
        "totalCancerPredictions": 50,
        "patients": [
            {"patientId": 1, "name": "John Doe", "email": "john.doe@example.com", "age": 45, "prediction": "Brain Cancer", "confidence": 95},
            {"patientId": 2, "name": "Jane Smith", "email": "jane.smith@example.com", "age": 60, "prediction": "No Cancer", "confidence": 98},
            # Add more patient records here
        ]
    }
    return data
#---------------------------------------------------


# Prediction route
@app.post("/prediction/")
async def predict(file: UploadFile = File(...)):
    try:
        contents = await file.read()
        image = Image.open(io.BytesIO(contents)).convert("L")

        image = image.resize((256, 256))
        image_array = np.array(image) / 255.0
        image_array = np.expand_dims(image_array, axis=-1)
        image_array = np.expand_dims(image_array, axis=0)

        prediction = model.predict(image_array)
        predicted_class = CLASS_NAMES[int(prediction[0] > 0.5)]
        confidence = float(prediction[0]) * 100 if prediction[0] > 0.5 else (1 - float(prediction[0])) * 100

        return JSONResponse({
            "predicted_class": predicted_class,
            "confidence": f"{confidence:.2f}%",
        })

    except Exception as e:
        return JSONResponse({"error": str(e)}, status_code=500)



#-------------------------------------------------------------------
# Serve static files like index.html and assets
#app.mount("/", StaticFiles(directory="frontend", html=True), name="static")
# Mount static files
#app.mount("/static", StaticFiles(directory="frontend/assets"), name="static")
#app.mount("/css", StaticFiles(directory="frontend/css"), name="css")
#app.mount("/js", StaticFiles(directory="frontend/js"), name="js")
#app.mount("/pages", StaticFiles(directory="frontend/pages"), name="pages")

# simple mount instead of above
app.mount("/", StaticFiles(directory="frontend", html=True), name="static")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
