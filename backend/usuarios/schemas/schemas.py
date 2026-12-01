"""Schemas: validan lo que entra y lo que sale de la API."""
from datetime import date
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field

Categoria = Literal["Buzos", "Chaquetas"]
Estado = Literal["Activo", "Inactivo"]
EstadoPedido = Literal["Realizado", "En proceso", "Entrega"]


class RegistroIn(BaseModel):
    nombre: str = Field(min_length=2, max_length=60)
    apellido: str = Field(min_length=2, max_length=60)
    correo: EmailStr
    password: str = Field(min_length=10, max_length=45)


class PersonalIn(BaseModel):
    nombre: str = Field(min_length=2, max_length=60)
    apellido: str = Field(min_length=2, max_length=60)
    correo: EmailStr
    password: str = Field(min_length=10, max_length=45)
    rol: Literal["Administrador", "Empleado"]


class LoginIn(BaseModel):
    correo: EmailStr
    password: str = Field(min_length=6)


class UsuarioOut(BaseModel):
    id: int
    nombre: str
    apellido: str
    correo: str
    rol: str
    estado: str
    model_config = ConfigDict(from_attributes=True)


class ProductoIn(BaseModel):
    nombre: str = Field(min_length=2, max_length=100)
    categoria: Categoria
    descripcion: str = ""
    precio: int = Field(gt=0)
    imagen: str = ""


class ProductoOut(ProductoIn):
    id: int
    estado: str
    model_config = ConfigDict(from_attributes=True)


class EstadoIn(BaseModel):
    estado: Estado


class EstadoPedidoIn(BaseModel):
    estado: EstadoPedido


class ItemIn(BaseModel):
    producto_id: int
    cantidad: int = Field(gt=0)


class PedidoIn(BaseModel):
    items: list[ItemIn] = Field(min_length=1)


class ItemOut(BaseModel):
    nombre: str
    precio: int
    cantidad: int
    model_config = ConfigDict(from_attributes=True)


class PedidoOut(BaseModel):
    id: int
    cliente_id: int | None = None
    fecha: date
    estado: str
    items: list[ItemOut]
    model_config = ConfigDict(from_attributes=True)


class MensajeIn(BaseModel):
    nombre: str = Field(min_length=2, max_length=60)
    correo: EmailStr
    mensaje: str = Field(min_length=5)