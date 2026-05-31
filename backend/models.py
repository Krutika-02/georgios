from pydantic import BaseModel, Field
from typing import List, Optional, Literal
from datetime import datetime

class UserLocation(BaseModel):
    lat: float
    lng: float
    address: str

class VehicleInfo(BaseModel):
    type: str # Bike | Auto | Truck
    name: str
    number: str

class UserBase(BaseModel):
    id: str
    name: str
    email: str
    phone: Optional[str] = None
    role: str # FARMER | CONSUMER | DELIVERY | ADMIN
    gender: Optional[str] = None
    village: Optional[str] = None
    location: Optional[UserLocation] = None
    rating: Optional[float] = 5.0
    walletBalance: Optional[float] = 0.0
    vehicle: Optional[VehicleInfo] = None

class ProductBase(BaseModel):
    id: str
    farmerId: str
    farmerName: str
    farmerVillage: str
    name: str
    image: str # Base64
    pricePerKg: float
    quantityAvailable: float
    category: str
    description: str
    dateListed: str

class OrderItem(BaseModel):
    productId: str
    name: str
    quantity: float
    price: float

class OrderBase(BaseModel):
    id: str
    consumerId: str
    consumerName: str
    consumerPhone: Optional[str] = None
    consumerLocation: Optional[dict] = None
    farmerId: str
    farmerName: str
    farmerPhone: Optional[str] = None
    farmerVillage: Optional[str] = None
    farmerLocation: Optional[dict] = None
    items: List[OrderItem]
    totalAmount: float
    deliveryCost: float
    distanceKm: float
    status: str # PENDING | ACCEPTED | DRIVER_ASSIGNED | PICKED_UP | DELIVERED | REJECTED
    paymentMethod: str # UPI | CASH
    paymentStatus: str # PENDING | PAID
    deliveryBoyId: Optional[str] = None
    deliveryBoyName: Optional[str] = None
    deliveryBoyPhone: Optional[str] = None
    deliveryVehicle: Optional[str] = None
    date: str
    address: str
    rating: Optional[float] = None
    feedback: Optional[str] = None

class AdminLog(BaseModel):
    message: str
    timestamp: datetime = Field(default_factory=datetime.now)

class TransportRequestBase(BaseModel):
    id: str
    farmerId: str
    farmerName: str
    pickupLocation: str
    deliveryLocation: str
    cropQuantity: str
    cropName: Optional[str] = None
    vehicleType: str
    transportDate: str
    contactNumber: str
    status: str # PENDING | ASSIGNED | COMPLETED
    assignedDriverId: Optional[str] = None
    assignedDriverName: Optional[str] = None
    assignedDriverPhone: Optional[str] = None
    estimatedFee: Optional[float] = 0.0
    distanceKm: Optional[float] = 0.0
    createdAt: Optional[str] = None

class LabourRequestBase(BaseModel):
    id: str
    farmerId: str
    farmerName: str
    title: str
    description: str
    dailyWage: float
    workersNeeded: int
    location: str
    date: str
    contactNumber: str
    status: str # OPEN | CLOSED
    createdAt: Optional[str] = None
