# SulitSpot PH — "How to Get There" Transportation Guide

## Overview
Every published Cebu listing page includes a **How to Get There** section (`components/HowToGetThereSection.tsx`) that helps both local commuters and first-time visitors navigate from major Cebu hubs (SM City Cebu, Cebu IT Park, Ayala Center Cebu, South/North Bus Terminals, Mactan-Cebu Airport, etc.) using public, local, or private transportation.

## Key Features
- **Starting Point Selector:** Switch between Cebu starting hubs to view relevant routes.
- **Transportation Options:** Supports Traditional Jeepney, Modern Jeepney, Public Bus, Ceres Bus, V-Hire, Ferry, Taxi, Grab, Habal-habal, Tricycle, Motorcycle, and Private Vehicles.
- **Google Maps Links:** Automatically generates mobile-and-desktop-compatible destination, driving, transit, and walking URLs without exposing private API keys.
- **Admin Route Manager (`/admin` → Curated Listings → Routes):** Auto-generate starter hub routes or add/delete verified routes with fares, durations, boarding/drop-off points, and walking directions.
