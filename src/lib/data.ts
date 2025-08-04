export type Farmer = {
  id: string;
  name: string;
  location: string;
  locationCoords: { lat: number, lon: number };
  story: string;
  imageUrl: string;
  crops: string[];
  farmingPractices: string;
  needs: string[];
};

export type Crop = {
  id:string;
  name: string;
  type: 'Vegetable' | 'Fruit' | 'Grain';
  region: string;
  farmerId: string;
  imageUrl: string;
  description: string;
  isOrganic: boolean;
  adoptionGoal: number; // Represents price for sorting
  adoptionRaised: number;
  estimatedHarvestDate: string;
};

export const farmers: Farmer[] = [
  {
    id: '1',
    name: 'Lakshmi Patel',
    location: 'Gujarat, India',
    locationCoords: { lat: 22.309425, lon: 72.136230 },
    story: "Lakshmi has been farming cotton for over 20 years, a skill passed down through her family. She aims to transition to fully organic farming to improve soil health and fetch better prices, but needs support to acquire certified organic seeds and bio-fertilizers.",
    imageUrl: 'https://placehold.co/400x400.png',
    crops: ['101', '102'],
    farmingPractices: 'Organic, Sustainable, No-till farming',
    needs: ['Organic seeds', 'Bio-fertilizers', 'Drip irrigation system']
  },
  {
    id: '2',
    name: 'Ravi Kumar',
    location: 'Punjab, India',
    locationCoords: { lat: 30.7333, lon: 76.7794 },
    story: "Ravi is a young farmer passionate about technology. He wants to introduce precision farming for his wheat crop using sensors to monitor soil moisture and nutrient levels, but the initial investment for the equipment is high. Support would help him increase yield and conserve water.",
    imageUrl: 'https://placehold.co/400x400.png',
    crops: ['201'],
    farmingPractices: 'Crop rotation, Integrated Pest Management',
    needs: ['Soil moisture sensors', 'Automated irrigation controller', 'Training in data analysis']
  },
  {
    id: '3',
    name: 'Ananya Sharma',
    location: 'Himachal Pradesh, India',
    locationCoords: { lat: 31.1048, lon: 77.1734 },
    story: "Ananya leads a small cooperative of women farmers who cultivate high-altitude apples. They aim to build a cold storage facility to reduce post-harvest losses and sell their produce when market rates are favorable. They need funding for the facility and packaging equipment.",
    imageUrl: 'https://placehold.co/400x400.png',
    crops: ['301'],
    farmingPractices: 'Cooperative farming, Water conservation',
    needs: ['Cold storage unit', 'Grading and sorting machine', 'Organic pest control']
  },
];

export const crops: Crop[] = [
  {
    id: '101',
    name: 'Organic Cotton',
    type: 'Grain',
    region: 'Asia',
    farmerId: '1',
    imageUrl: 'https://placehold.co/600x400.png',
    description: 'High-quality, long-staple cotton grown without synthetic pesticides or fertilizers. Perfect for sustainable textiles.',
    isOrganic: true,
    adoptionGoal: 40000,
    adoptionRaised: 15000,
    estimatedHarvestDate: '2024-10-20',
  },
  {
    id: '102',
    name: 'Turmeric',
    type: 'Vegetable',
    region: 'Asia',
    farmerId: '1',
    imageUrl: 'https://placehold.co/600x400.png',
    description: 'Fragrant and vibrant turmeric, a staple in Indian cuisine and medicine. Grown organically for maximum potency.',
    isOrganic: true,
    adoptionGoal: 25000,
    adoptionRaised: 25000,
    estimatedHarvestDate: '2025-01-15',
  },
  {
    id: '201',
    name: 'Basmati Rice',
    type: 'Grain',
    region: 'Asia',
    farmerId: '2',
    imageUrl: 'https://placehold.co/600x400.png',
    description: 'Aromatic long-grain Basmati rice from the fertile plains of Punjab. A premium crop with high demand.',
    isOrganic: false,
    adoptionGoal: 90000,
    adoptionRaised: 60000,
    estimatedHarvestDate: '2024-11-30',
  },
  {
    id: '301',
    name: 'Himalayan Apples',
    type: 'Fruit',
    region: 'Asia',
    farmerId: '3',
    imageUrl: 'https://placehold.co/600x400.png',
    description: 'Crisp, juicy apples grown in the pristine environment of the Himalayas. A seasonal delicacy.',
    isOrganic: true,
    adoptionGoal: 150000,
    adoptionRaised: 75000,
    estimatedHarvestDate: '2024-09-05',
  },
];

export const getFarmerById = (id: string) => farmers.find(f => f.id === id);
export const getCropsByFarmer = (farmerId: string) => crops.filter(c => c.farmerId === farmerId);
export const getCropById = (id: string) => crops.find(c => c.id === id);
