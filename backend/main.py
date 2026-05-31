from fastapi import FastAPI, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional
from datetime import datetime
import uuid

from database import users_collection, products_collection, orders_collection, logs_collection, transport_requests_collection, check_db_connection, labour_collection
from models import UserBase, ProductBase, OrderBase, AdminLog, TransportRequestBase, LabourRequestBase

app = FastAPI(title="BACK BONE Backend")

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001",
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_db_client():
    print("Checking database connection...")
    await check_db_connection()
    print("Startup complete.")

# --- Auth & Users ---

@app.post("/auth/login")
async def login(user_data: dict = Body(...)):
    email = user_data.get("email")
    role = user_data.get("role")
    
    # Check if user exists by email only (prevent duplicate accounts)
    user = await users_collection.find_one({"email": email})
    if not user:
        # If not found, this is a new registration - role is required
        if not role:
            raise HTTPException(status_code=400, detail="Role is required for new registration")
        
        # Create new user with provided role
        new_user = {
            "id": str(uuid.uuid4()),
            "email": email,
            "role": role,
            "name": user_data.get("name", email.split('@')[0]),
            "phone": user_data.get("phone", "9988776655"),
            "village": user_data.get("village", "Tumkur Hub"),
            "rating": 5.0,
            "walletBalance": 1000.0,
        }
        await users_collection.insert_one(new_user)
        user = new_user
    
    # Remove MongoDB _id for JSON serializability
    if "_id" in user:
        del user["_id"]
    return user

@app.get("/users", response_model=List[UserBase])
async def get_all_users():
    users = []
    async for user in users_collection.find():
        if "_id" in user: del user["_id"]
        users.append(user)
    return users

# --- Products ---

@app.get("/products", response_model=List[ProductBase])
async def get_products():
    products = []
    async for prod in products_collection.find():
        if "_id" in prod: del prod["_id"]
        products.append(prod)
    return products

@app.post("/products")
async def add_product(product: ProductBase):
    product_dict = product.dict()
    await products_collection.insert_one(product_dict)
    return {"status": "success", "id": product.id}

# --- Orders ---

@app.get("/orders", response_model=List[OrderBase])
async def get_orders():
    orders = []
    async for order in orders_collection.find().sort("date", -1):
        if "_id" in order: del order["_id"]
        orders.append(order)
    return orders

@app.post("/orders")
async def create_order(order: OrderBase):
    order_dict = order.dict()
    await orders_collection.insert_one(order_dict)
    return {"status": "success", "id": order.id}

@app.patch("/orders/{order_id}")
async def update_order(order_id: str, updates: dict = Body(...)):
    result = await orders_collection.update_one(
        {"id": order_id},
        {"$set": updates}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Order not found")
    return {"status": "success"}

# --- Transport Requests ---

@app.get("/transport-requests", response_model=List[TransportRequestBase])
async def get_transport_requests():
    requests = []
    async for request in transport_requests_collection.find().sort("createdAt", -1):
        if "_id" in request: del request["_id"]
        
        # Backwards compatibility migration
        if "estimatedFee" not in request or request["estimatedFee"] is None:
            request["estimatedFee"] = request.get("estimatedPrice") or 0.0
        if "distanceKm" not in request or request["distanceKm"] is None:
            request["distanceKm"] = 50.0
        if "createdAt" not in request or request["createdAt"] is None:
            request["createdAt"] = request.get("transportDate") or datetime.now().isoformat()
            
        requests.append(request)
    return requests

@app.post("/transport-requests")
async def create_transport_request(request: TransportRequestBase):
    request_dict = request.dict()
    await transport_requests_collection.insert_one(request_dict)
    return {"status": "success", "id": request.id}

@app.patch("/transport-requests/{request_id}")
async def update_transport_request(request_id: str, updates: dict = Body(...)):
    result = await transport_requests_collection.update_one(
        {"id": request_id},
        {"$set": updates}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Transport request not found")
    return {"status": "success"}

# --- Admin Logs ---

@app.get("/logs")
async def get_logs():
    logs = []
    async for log in logs_collection.find().sort("timestamp", -1).limit(50):
        logs.append(log["message"])
    return logs

@app.post("/logs")
async def add_log(log_data: dict = Body(...)):
    message = log_data.get("message")
    await logs_collection.insert_one({
        "message": message,
        "timestamp": datetime.now()
    })
    return {"status": "success"}

# --- Labour Requests ---

@app.get("/labour", response_model=List[LabourRequestBase])
async def get_labour_requests():
    requests = []
    async for req in labour_collection.find().sort("createdAt", -1):
        if "_id" in req: del req["_id"]
        requests.append(req)
    return requests

@app.post("/labour")
async def create_labour_request(request: LabourRequestBase):
    request_dict = request.dict()
    await labour_collection.insert_one(request_dict)
    return {"status": "success", "id": request.id}

@app.patch("/labour/{labour_id}")
async def update_labour_request(labour_id: str, updates: dict = Body(...)):
    result = await labour_collection.update_one(
        {"id": labour_id},
        {"$set": updates}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Labour request not found")
    return {"status": "success"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
