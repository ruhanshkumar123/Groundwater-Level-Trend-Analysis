# 🌍 Groundwater Trend Analysis Web App

## 📌 Overview
This project is an interactive web application that visualizes groundwater level trends across major cities in India. It helps users understand groundwater depletion patterns over time using maps and graphs.

---

## 🎯 Objective
- Analyze groundwater levels over multiple years  
- Identify depletion trends  
- Provide an interactive and user-friendly visualization  

---

## 🧰 Technologies Used
- HTML
- CSS
- JavaScript
- Leaflet.js (for map)
- Chart.js (for graphs)

---

## 🌐 Features

### 🗺️ Interactive Map
- Displays cities across India using markers  
- Marker colors represent groundwater levels:
  - 🟢 Green → Safe  
  - 🟠 Orange → Moderate depletion  
  - 🔴 Red → Critical depletion  

---

### 📍 Marker Interaction
- Click on a marker:
  - Map zooms into that location  
  - Marker gets highlighted  
  - Graph appears showing groundwater trend  

---

### 📊 Trend Graph
- Displays groundwater levels over years  
- Helps identify increasing or decreasing trends  

---

### ⚠️ Status Indicator
- Automatically shows:
  - Critical Depletion  
  - Moderate Depletion  
  - Stable  
  - Improving  

---

### 🔍 Search Function

#### City Selection
- Dropdown menu to select a city  
- Map automatically zooms to that location  

#### Year Selection
- Enter a year to get groundwater level for that specific year  
- Displays result in an animated card  

---

### 🔄 Reset Button
- Clears all selections  
- Resets map zoom to default  
- Removes highlighted marker  
- Clears graph and results  

---

## 📁 Data Structure
The dataset is stored in `data.json` and includes:

```json
{
  "city": "Delhi",
  "lat": 28.7041,
  "lng": 77.1025,
  "year": 2020,
  "level": 14
}
