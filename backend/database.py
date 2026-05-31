import os
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv

load_dotenv()

MONGODB_URI = os.getenv("MONGODB_URI")
DATABASE_NAME = os.getenv("DATABASE_NAME", "georgios")

client = AsyncIOMotorClient(MONGODB_URI)
db = client[DATABASE_NAME]

async def check_db_connection():
    try:
        await client.admin.command('ping')
        print("Successfully connected to MongoDB!")
    except Exception as e:
        print(f"Failed to connect to MongoDB: {e}")

# Collections
users_collection = db.get_collection("users")
products_collection = db.get_collection("products")
orders_collection = db.get_collection("orders")
logs_collection = db.get_collection("logs")
transport_requests_collection = db.get_collection("transport_requests")
labour_collection = db.get_collection("labour")
