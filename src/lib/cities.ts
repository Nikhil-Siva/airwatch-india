export interface City {
  id: string
  name: string
  state: string
  lat: number
  lon: number
}

/** Order matters: the collector sends coordinates to the API in this order. */
export const CITIES: City[] = [
  { id: 'delhi', name: 'Delhi', state: 'Delhi', lat: 28.61, lon: 77.21 },
  { id: 'mumbai', name: 'Mumbai', state: 'Maharashtra', lat: 19.08, lon: 72.88 },
  { id: 'kolkata', name: 'Kolkata', state: 'West Bengal', lat: 22.57, lon: 88.36 },
  { id: 'chennai', name: 'Chennai', state: 'Tamil Nadu', lat: 13.08, lon: 80.27 },
  { id: 'bengaluru', name: 'Bengaluru', state: 'Karnataka', lat: 12.97, lon: 77.59 },
  { id: 'hyderabad', name: 'Hyderabad', state: 'Telangana', lat: 17.39, lon: 78.49 },
  { id: 'coimbatore', name: 'Coimbatore', state: 'Tamil Nadu', lat: 11.02, lon: 76.96 },
  { id: 'ahmedabad', name: 'Ahmedabad', state: 'Gujarat', lat: 23.02, lon: 72.57 },
  { id: 'lucknow', name: 'Lucknow', state: 'Uttar Pradesh', lat: 26.85, lon: 80.95 },
  { id: 'jaipur', name: 'Jaipur', state: 'Rajasthan', lat: 26.91, lon: 75.79 },
]
